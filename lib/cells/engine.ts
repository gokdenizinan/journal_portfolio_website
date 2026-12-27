import { getCellParams, getCellVersion, onCellParams } from './params';
import { colour, paramOf, scenes, type Frame, type SceneEnv, type SceneId } from './scenes';

/**
 * One set of squares for the whole site.
 *
 * Any element with `data-cells="scene"` is a stage. The most visible stage gets
 * the squares; each one flies to its place in that scene on its own spring, so a
 * change of mind halfway (scrolling back, another page) just bends the flight.
 * Inside `[data-chapter]`, the `[data-beat]` at the reading line picks the scene.
 *
 * On phones nothing is pinned: every beat has a stage of its own, the one nearest to
 * the reading line gets the squares, and the canvas lies on the page.
 */

const VERTEX = `#version 300 es
layout(location=0) in vec2 at;
layout(location=1) in float side;
layout(location=2) in vec3 rgb;
uniform vec2 view;
out vec3 tone;
void main() {
  float s = floor(side + 0.5);
  // Snap to whole device pixels so that resting squares are sharp.
  vec2 p = floor(at - s * 0.5 + 0.5) + s * 0.5;
  gl_Position = s < 1.0 ? vec4(2.0, 2.0, 0.0, 1.0) : vec4(p / view * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
  gl_PointSize = s;
  tone = rgb / 255.0;
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
in vec3 tone;
out vec4 colour;
void main() { colour = vec4(tone, 1.0); }`;

const STRIDE = 6;
const NARROW = 800;

function program(gl: WebGL2RenderingContext): WebGLProgram | null {
  const built = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(built, shader);
  }
  gl.linkProgram(built);
  return gl.getProgramParameter(built, gl.LINK_STATUS) ? built : null;
}

async function pixels(src: string): Promise<ImageData | null> {
  try {
    const image = new Image();
    image.src = src;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(image, 0, 0);
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  } catch {
    return null;
  }
}

function isScene(id: string | undefined): id is SceneId {
  return Boolean(id && id in scenes);
}

export function startCells(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true });
  const linked = context && program(context);
  if (!context || !linked) {
    document.documentElement.dataset.cellsOff = '';
    return () => {};
  }
  const gl: WebGL2RenderingContext = context;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const N = window.innerWidth < NARROW ? 4200 : 7700;

  // Current state: position (stage-local CSS pixels), speed, side, colour.
  const x = new Float32Array(N);
  const y = new Float32Array(N);
  const vx = new Float32Array(N);
  const vy = new Float32Array(N);
  const s = new Float32Array(N);
  const c = new Float32Array(N * 3);
  // Where each square is going.
  const tx = new Float32Array(N);
  const ty = new Float32Array(N);
  const ts = new Float32Array(N);
  const tc = new Float32Array(N * 3);
  const under = new Float32Array(N * 3);
  const wait = new Float32Array(N);
  // Each square's own temperament.
  const stiff = new Float32Array(N);
  const bend = new Float32Array(N);
  for (let i = 0; i < N; i += 1) {
    stiff[i] = 46 + Math.random() * 60;
    bend[i] = (Math.random() - 0.5) * 9;
    c.set(colour.ink, i * 3);
  }

  const vertices = new Float32Array(N * STRIDE);
  const buffer = gl.createBuffer();
  gl.useProgram(linked);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, vertices.byteLength, gl.DYNAMIC_DRAW);
  [
    [0, 2, 0],
    [1, 1, 2],
    [2, 3, 3],
  ].forEach(([slot, size, offset]) => {
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot, size, gl.FLOAT, false, STRIDE * 4, offset * 4);
  });
  const view = gl.getUniformLocation(linked, 'view');

  const images: SceneEnv['images'] = { portrait: null, quest: null };
  let font = 'sans-serif';
  let ready = false;

  let stage: HTMLElement | null = null;
  let stageX = 0;
  let stageY = 0;
  let stageW = 0;
  let stageH = 0;
  let key = '';
  let family = '';
  let cell = 8;
  let hasUnder = false;
  let order = new Uint32Array(N).map((_, i) => i);
  let clock = 0; // seconds since the last scene change
  let hovered: HTMLElement | null = null;
  let chapterBeat: HTMLElement | null = null;

  // On the page: phones scroll without waiting for scripts, so a canvas fixed to the
  // screen would let the drawings trail behind the text. There the canvas is part of the
  // page instead, taller than the screen, and moves along only when the screen nears its edge.
  let flow = false;
  let sheetTop = 0;
  let sheetHeight = 0;
  let haste = 1;

  const pointer = { x: -1e4, y: -1e4, power: 0, inside: false };
  /** True while a drawing is being pressed: the squares there stay blown apart. */
  let pressed = false;
  let frame = 0;
  let last = 0;

  /* ------------------------------------------------------------ choosing */

  function pickStage(): HTMLElement | null {
    if (window.innerWidth < NARROW) return nearestStage();
    let best: HTMLElement | null = null;
    let bestShare = 0;
    for (const element of document.querySelectorAll<HTMLElement>('[data-cells]')) {
      const box = element.getBoundingClientRect();
      if (!box.width || !box.height) continue;
      const seen = Math.min(box.bottom, window.innerHeight) - Math.max(box.top, 0);
      // A little loyalty to the current stage avoids flicker at the halfway point.
      const share = (seen / Math.min(box.height, window.innerHeight)) * (element === stage ? 1.12 : 1);
      if (share > bestShare) {
        best = element;
        bestShare = share;
      }
    }
    return bestShare > 0.04 ? best : null;
  }

  function nearestStage(): HTMLElement | null {
    const line = window.innerHeight * 0.6;
    let best: HTMLElement | null = null;
    let distance = Infinity;
    for (const element of document.querySelectorAll<HTMLElement>('[data-cells]')) {
      const box = element.getBoundingClientRect();
      if (!box.width || !box.height || box.bottom <= 0 || box.top >= window.innerHeight) continue;
      // The same loyalty as above: scrolling back and forth a little changes nothing.
      const away = Math.abs((box.top + box.bottom) / 2 - line) * (element === stage ? 0.9 : 1);
      if (away < distance) {
        best = element;
        distance = away;
      }
    }
    return best;
  }

  /** Whether the stage scrolls with the page, rather than being held in place. */
  function flows(element: HTMLElement): boolean {
    if (window.innerWidth >= NARROW) return false;
    for (let at: HTMLElement | null = element; at && at !== document.body; at = at.parentElement) {
      const { position } = getComputedStyle(at);
      if (position === 'sticky' || position === 'fixed') return false;
    }
    return true;
  }

  function pickBeat(chapter: Element, drawn: HTMLElement): HTMLElement | null {
    const beats = [...chapter.querySelectorAll<HTMLElement>('[data-beat]')];
    if (!beats.length) return null;
    if (window.innerWidth < NARROW) {
      // Here a stage speaks for the beat it stands in, and for nothing else.
      const own = drawn.closest<HTMLElement>('[data-beat]');
      for (const beat of beats) beat.toggleAttribute('data-active', beat === own);
      return own;
    }
    const line = window.innerHeight * Number((chapter as HTMLElement).dataset.line ?? (window.innerWidth < NARROW ? 0.74 : 0.52));
    let best = beats[0];
    let distance = Infinity;
    for (const beat of beats) {
      const box = beat.getBoundingClientRect();
      if (!box.height) continue;
      const away = box.top > line ? box.top - line : box.bottom < line ? line - box.bottom : 0;
      if (away < distance) {
        best = beat;
        distance = away;
      }
    }
    if (best !== chapterBeat) {
      chapterBeat = best;
      hovered = null;
    }
    const chosen = hovered && chapter.contains(hovered) ? hovered : best;
    for (const beat of beats) beat.toggleAttribute('data-active', beat === chosen);
    return chosen;
  }

  function paintGround(drawn: HTMLElement | null) {
    const line = window.innerHeight * 0.5;
    let ground = 'paper';
    for (const element of document.querySelectorAll<HTMLElement>('[data-ground]')) {
      if (element === document.documentElement) continue;
      const box = element.getBoundingClientRect();
      if (box.top <= line && box.bottom > line) ground = element.dataset.ground ?? ground;
    }
    // On phones the drawing arrives before its section reaches the middle: change with the squares,
    // or they would land on the wrong colour.
    if (drawn && window.innerWidth < NARROW) {
      const box = drawn.getBoundingClientRect();
      const middle = (box.top + box.bottom) / 2;
      const own = drawn.closest<HTMLElement>('[data-ground]:not(html)')?.dataset.ground;
      if (own && middle > 0 && middle < window.innerHeight) ground = own;
    }
    if (document.documentElement.dataset.ground !== ground) document.documentElement.dataset.ground = ground;
  }

  /* -------------------------------------------------------------- casting */

  function cast(next: Frame, width: number, height: number, travel: boolean) {
    // Whole device pixels per cell, so that every gap has the same width.
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    cell = Math.min(width / next.cols, height / next.rows);
    if (cell * ratio > 3) cell = Math.floor(cell * ratio + 1e-3) / ratio;
    const left = Math.round((width - next.cols * cell) * (next.pinX ?? 0.5));
    const top = Math.round((height - next.rows * cell) * (next.pinY ?? 0.5));
    const used = Math.min(N, next.n);

    if (travel) {
      // Match squares to places in the same left-to-right order: short, tidy flights.
      const slots = new Uint32Array(N).map((_, i) => i);
      const place = (slot: number) => {
        const at = slot < used ? slot : (slot * 7919) % Math.max(1, used);
        return next.x[at] + next.y[at] * 0.4;
      };
      const places = Float32Array.from(slots, place);
      slots.sort((a, b) => places[a] - places[b]);
      const squares = new Uint32Array(N).map((_, i) => i);
      const spots = Float32Array.from(squares, (i) => x[i] + y[i] * 0.4);
      squares.sort((a, b) => spots[a] - spots[b]);
      order = new Uint32Array(N);
      for (let i = 0; i < N; i += 1) order[slots[i]] = squares[i];
    }

    // A drawing passes by quickly under a thumb; the squares have to be there in time.
    haste = flow ? 2 : 1;
    hasUnder = Boolean(next.under);
    for (let slot = 0; slot < N; slot += 1) {
      const i = order[slot];
      const real = slot < used;
      const at = real ? slot : (slot * 7919) % Math.max(1, used);
      tx[i] = left + ((next.x[at] ?? 0) + 0.5) * cell;
      ty[i] = top + ((next.y[at] ?? 0) + 0.5) * cell;
      ts[i] = real ? next.s[at] * cell : 0;
      for (let k = 0; k < 3; k += 1) {
        tc[i * 3 + k] = next.rgb[at * 3 + k] ?? 0;
        if (next.under) under[i * 3 + k] = next.under[at * 3 + k];
      }
      wait[i] = travel
        ? (((next.x[at] ?? 0) / next.cols) * 0.34 + Math.random() * 0.1) / haste
        : ((next.x[at] ?? 0) / next.cols) * 0.16;
    }
    clock = 0;

    if (reduced.matches && travel) {
      x.set(tx);
      y.set(ty);
      vx.fill(0);
      vy.fill(0);
      s.fill(0);
      c.set(tc);
    }
  }

  function direct() {
    const next = pickStage();
    paintGround(next);
    if (!next) {
      if (stage) delete stage.dataset.scene;
      stage = null;
      return;
    }
    const chapter = next.closest('[data-chapter]');
    const beat = chapter ? pickBeat(chapter, next) : null;
    const wanted = beat?.contains(next) ? next.dataset.cells : beat?.dataset.beat || next.dataset.cells;
    if (!isScene(wanted)) return;

    const box = next.getBoundingClientRect();
    const first = key === '';
    if (next !== stage) {
      // Same squares on the screen, measured from the new stage's corner.
      const dx = stageX - box.left;
      const dy = stageY - box.top;
      if (!first) {
        for (let i = 0; i < N; i += 1) {
          x[i] += dx;
          y[i] += dy;
        }
      }
      if (stage) delete stage.dataset.scene;
      stage = next;
      flow = flows(next);
      canvas.toggleAttribute('data-flow', flow);
    }
    stageX = box.left;
    stageY = box.top;
    stageW = box.width;
    stageH = box.height;

    const width = Math.round(box.width);
    const height = Math.round(box.height);
    const arg = beat?.dataset.arg ?? next.dataset.arg ?? '';
    const version = paramOf[wanted] ? getCellVersion() : 0;
    const nextKey = `${wanted}|${arg}|${version}|${width}x${height}|${ready}`;
    if (next.dataset.scene !== wanted) next.dataset.scene = wanted;
    if (nextKey === key) return;

    const env: SceneEnv = {
      count: N,
      width,
      height,
      narrow: window.innerWidth < NARROW,
      arg,
      params: getCellParams(),
      font,
      images,
    };
    const drawing = scenes[wanted](env);
    if (!drawing.n) return;
    if (first) {
      // Opening: an even sheet of small squares across the whole window.
      const cols = Math.ceil(Math.sqrt((N * window.innerWidth) / window.innerHeight));
      const gap = window.innerWidth / cols;
      for (let i = 0; i < N; i += 1) {
        x[i] = ((i % cols) + 0.5) * gap - box.left;
        y[i] = (Math.floor(i / cols) + 0.5) * gap - box.top;
        s[i] = gap * 0.16;
      }
    }
    if (next.dataset.pin === 'left') drawing.pinX = 0;
    cast(drawing, width, height, drawing.family !== family || first);
    family = drawing.family;
    key = nextKey;
  }

  /* --------------------------------------------------------------- moving */

  function step(dt: number): boolean {
    let moving = false;
    const reach = Math.max(70, cell * 9);
    const px = pointer.x - stageX;
    const py = pointer.y - stageY;
    const touch = pointer.power > 0.01 && !reduced.matches;
    // Neither of these is scroll-driven movement: the lens changes colour in place, and
    // the blast is small, local and asked for. Both stay on with reduced motion.
    const lens = hasUnder && pointer.inside;
    const blast = pressed;
    const blastReach = Math.max(80, Math.min(stageW, stageH) * 0.2);
    const settleSize = 1 - Math.exp(-dt * 9);
    const settleTone = 1 - Math.exp(-dt * 7);

    for (let i = 0; i < N; i += 1) {
      const held = clock < wait[i];
      let size = ts[i];
      let near = 0;
      if (touch || lens) {
        const ox = x[i] - px;
        const oy = y[i] - py;
        const d2 = ox * ox + oy * oy;
        if (d2 < reach * reach) {
          const d = Math.sqrt(d2) || 1;
          near = 1 - d / reach;
          if (lens) {
            size = Math.max(size, Math.min(cell * 0.96, cell * near * 2.4));
          } else {
            const push = near * near * 5200 * pointer.power * dt;
            vx[i] += (ox / d) * push;
            vy[i] += (oy / d) * push;
          }
        }
      }
      if (!held) {
        let goalX = tx[i];
        let goalY = ty[i];
        if (blast) {
          const ox = goalX - px;
          const oy = goalY - py;
          const d = Math.hypot(ox, oy);
          if (d < blastReach) {
            // Everyone gets a different kick, so it breaks into debris instead of opening a neat ring.
            const kick = (stiff[i] - 46) / 60;
            const angle = (d < 1 ? bend[i] : Math.atan2(oy, ox)) + bend[i] * 0.09;
            const away = d + blastReach * (0.3 + kick * kick * 1.5) * Math.sqrt(1 - d / blastReach);
            goalX = px + Math.cos(angle) * away;
            goalY = py + Math.sin(angle) * away;
          }
        }
        const dx = goalX - x[i];
        const dy = goalY - y[i];
        const k = stiff[i] * haste;
        const drag = 1.72 * Math.sqrt(k);
        vx[i] += (k * dx - drag * vx[i] - bend[i] * dy) * dt;
        vy[i] += (k * dy - drag * vy[i] + bend[i] * dx) * dt;
        x[i] += vx[i] * dt;
        y[i] += vy[i] * dt;
        // Land exactly on the spot: a leftover tenth of a pixel would make the gaps uneven.
        if (Math.abs(dx) + Math.abs(dy) < 0.4 && Math.abs(vx[i]) + Math.abs(vy[i]) < 6) {
          x[i] = goalX;
          y[i] = goalY;
          vx[i] = 0;
          vy[i] = 0;
        }
        s[i] += (size - s[i]) * settleSize;
        const seen = lens && near > 0.12;
        for (let k3 = i * 3; k3 < i * 3 + 3; k3 += 1) {
          c[k3] += ((seen ? under[k3] : tc[k3]) - c[k3]) * settleTone;
        }
        if (!moving && (Math.abs(dx) + Math.abs(dy) > 0.12 || Math.abs(size - s[i]) > 0.08 || Math.abs(tc[i * 3] - c[i * 3]) > 1.5)) {
          moving = true;
        }
      } else {
        moving = true;
      }
    }
    pointer.power *= Math.exp(-dt * 7);
    return moving || touch;
  }

  /** Lay the canvas on the page around the screen. Returns where the stage starts on it. */
  function layCanvas(ratio: number): number {
    if (!flow) {
      canvas.style.transform = '';
      return stageY;
    }
    const spare = sheetHeight - window.innerHeight;
    const above = window.scrollY - sheetTop;
    if (above < spare * 0.2 || above > spare * 0.8) sheetTop = Math.max(0, Math.round(window.scrollY - spare / 2));
    canvas.style.transform = `translateY(${sheetTop}px)`;
    // Whole device pixels, or resting squares would shimmer while the page moves.
    return Math.round((stageY + window.scrollY - sheetTop) * ratio) / ratio;
  }

  function draw() {
    const ratio = canvas.width / window.innerWidth;
    const top = layCanvas(ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!stage) return;
    for (let i = 0, o = 0; i < N; i += 1, o += STRIDE) {
      vertices[o] = (x[i] + stageX) * ratio;
      vertices[o + 1] = (y[i] + top) * ratio;
      vertices[o + 2] = s[i] * ratio;
      vertices[o + 3] = c[i * 3];
      vertices[o + 4] = c[i * 3 + 1];
      vertices[o + 5] = c[i * 3 + 2];
    }
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertices);
    gl.uniform2f(view, canvas.width, canvas.height);
    gl.drawArrays(gl.POINTS, 0, N);
  }

  function tick(now: number) {
    frame = 0;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    direct();
    let moving = false;
    if (stage) {
      clock += dt;
      // Two short steps stay stable where one long one would overshoot.
      step(dt / 2);
      moving = step(dt / 2);
    }
    draw();
    if (moving) wake();
    else last = 0;
  }

  function wake() {
    if (!frame) frame = window.requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------- listening */

  function resize() {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(window.innerWidth * ratio);
    // Phones resize the window whenever their bars slide away; the taller sheet has room for that.
    const roomy = window.innerWidth < NARROW;
    if (!roomy || canvas.width !== width || sheetHeight < window.innerHeight * 1.5) {
      sheetHeight = Math.round(window.innerHeight * (roomy ? 1.9 : 1));
      canvas.width = width;
      canvas.height = Math.round(sheetHeight * ratio);
      canvas.style.height = roomy ? `${sheetHeight}px` : '';
    }
    if (stage) {
      flow = flows(stage);
      canvas.toggleAttribute('data-flow', flow);
    }
    wake();
  }

  function movePointer(event: PointerEvent) {
    if (event.pointerType === 'touch') return;
    const speed = Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.inside = true;
    pointer.power = Math.min(1, pointer.power + speed / 260);
    const beat = (event.target as Element | null)?.closest?.<HTMLElement>('[data-hover]') ?? null;
    if (beat && beat !== hovered) hovered = beat;
    wake();
  }

  function pressPointer(event: PointerEvent) {
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    pointer.power = 1.6;
    pointer.inside = event.pointerType !== 'touch';
    const target = event.target as Element | null;
    pressed =
      event.button === 0 &&
      Boolean(stage && target && stage.contains(target)) &&
      stage?.dataset.scene !== 'weeks' &&
      !target?.closest('a, button, input');
    wake();
  }

  function releasePointer() {
    if (!pressed) return;
    pressed = false;
    wake();
  }

  function leavePointer() {
    pointer.inside = false;
    wake();
  }

  function focusBeat(event: FocusEvent) {
    const beat = (event.target as Element | null)?.closest?.<HTMLElement>('[data-hover]') ?? null;
    if (beat) hovered = beat;
    wake();
  }

  resize();
  const observer = new ResizeObserver(wake);
  observer.observe(document.body);
  const offParams = onCellParams(wake);
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', movePointer, { passive: true });
  window.addEventListener('pointerdown', pressPointer, { passive: true });
  window.addEventListener('pointerup', releasePointer);
  window.addEventListener('pointercancel', releasePointer);
  window.addEventListener('blur', releasePointer);
  document.documentElement.addEventListener('pointerleave', leavePointer);
  document.addEventListener('focusin', focusBeat);

  let stopped = false;
  const family0 = getComputedStyle(document.body).fontFamily;
  void Promise.all([
    pixels('/cells/portrait.png'),
    pixels('/cells/quest.png'),
    document.fonts.load(`800 40px ${family0}`).catch(() => []),
  ]).then(([portraitData, questData]) => {
    if (stopped) return;
    images.portrait = portraitData;
    images.quest = questData;
    font = family0;
    ready = true;
    wake();
  });

  return () => {
    stopped = true;
    window.cancelAnimationFrame(frame);
    observer.disconnect();
    offParams();
    window.removeEventListener('scroll', wake);
    window.removeEventListener('resize', resize);
    window.removeEventListener('pointermove', movePointer);
    window.removeEventListener('pointerdown', pressPointer);
    window.removeEventListener('pointerup', releasePointer);
    window.removeEventListener('pointercancel', releasePointer);
    window.removeEventListener('blur', releasePointer);
    document.documentElement.removeEventListener('pointerleave', leavePointer);
    document.removeEventListener('focusin', focusBeat);
  };
}
