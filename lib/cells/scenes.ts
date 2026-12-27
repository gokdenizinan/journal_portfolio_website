import { wordWidth, write } from './letters';
import type { CellParams } from './params';
import { rankFor } from './rank';
import { parseRange, stripLayout, weekCount, weekIndex } from './weeks';

export type RGB = [number, number, number];

/** A picture made of squares. Positions are in cell units, on a cols × rows board. */
export type Frame = {
  cols: number;
  rows: number;
  n: number;
  x: Float32Array;
  y: Float32Array;
  /** Side of the square, as a share of one cell. */
  s: Float32Array;
  rgb: Float32Array;
  /** Colours shown under the pointer (the portrait's real ones). */
  under?: Float32Array;
  /** Frames of one family share a board, so squares change in place instead of travelling. */
  family: string;
  /** Where the board sits in a stage with room to spare: 0 is left or top, 1 right or bottom. */
  pinX?: number;
  pinY?: number;
};

export type SceneEnv = {
  /** How many squares exist. */
  count: number;
  /** Stage size in CSS pixels. */
  width: number;
  height: number;
  narrow: boolean;
  /** Extra detail from the page, e.g. the weeks a CV entry covers. */
  arg: string;
  params: Readonly<CellParams>;
  font: string;
  images: { portrait: ImageData | null; quest: ImageData | null };
};

export const colour = {
  ink: [17, 19, 26],
  blue: [33, 54, 217],
  sky: [120, 160, 255],
  ember: [240, 129, 58],
  gold: [233, 185, 73],
  cream: [250, 243, 226],
  yellow: [255, 203, 69],
  epaper: [160, 164, 154],
  stone: [168, 173, 164],
  red: [214, 40, 40],
} satisfies Record<string, RGB>;

class Builder {
  private xs: number[] = [];
  private ys: number[] = [];
  private ss: number[] = [];
  private cs: number[] = [];
  private us: number[] = [];

  add(x: number, y: number, size: number, rgb: RGB, under?: RGB) {
    this.xs.push(x);
    this.ys.push(y);
    this.ss.push(size);
    this.cs.push(rgb[0], rgb[1], rgb[2]);
    if (under) this.us.push(under[0], under[1], under[2]);
  }

  done(cols: number, rows: number, family: string): Frame {
    return {
      cols,
      rows,
      family,
      n: this.xs.length,
      x: Float32Array.from(this.xs),
      y: Float32Array.from(this.ys),
      s: Float32Array.from(this.ss),
      rgb: Float32Array.from(this.cs),
      under: this.us.length ? Float32Array.from(this.us) : undefined,
    };
  }
}

/** The same "random" numbers on every visit. */
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function mix(a: RGB, b: RGB, t: number): RGB {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

const css = (rgb: RGB) => `rgb(${rgb[0]} ${rgb[1]} ${rgb[2]})`;

/** Draw on a tiny canvas; every pixel becomes a square, and its opacity the square's size. */
function drawn(cols: number, rows: number, family: string, paint: (ctx: CanvasRenderingContext2D) => void): Frame {
  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const builder = new Builder();
  if (ctx) {
    paint(ctx);
    const { data } = ctx.getImageData(0, 0, cols, rows);
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        const at = (y * cols + x) * 4;
        const alpha = data[at + 3] / 255;
        if (alpha > 0.12) builder.add(x, y, alpha * 0.86, [data[at], data[at + 1], data[at + 2]]);
      }
    }
  }
  return builder.done(cols, rows, family);
}

/** Largest board with the stage's proportions that needs at most `count` squares. */
function board(env: SceneEnv, count = env.count) {
  const cell = Math.sqrt((env.width * env.height) / count);
  let cols = Math.max(1, Math.round(env.width / cell));
  let rows = Math.max(1, Math.floor(env.height / (env.width / cols)));
  while (cols * rows > count) {
    cols -= 1;
    rows = Math.max(1, Math.floor(env.height / (env.width / cols)));
  }
  return { cols, rows };
}

function fitText(ctx: CanvasRenderingContext2D, text: string, font: string, weight: number, width: number, height: number) {
  let size = height;
  for (; size > 4; size -= 1) {
    ctx.font = `${weight} ${size}px ${font}`;
    const box = ctx.measureText(text);
    if (box.width <= width && box.actualBoundingBoxAscent + box.actualBoundingBoxDescent <= height) break;
  }
  return size;
}

function centredText(ctx: CanvasRenderingContext2D, text: string, cx: number, cy: number) {
  const box = ctx.measureText(text);
  ctx.textAlign = 'center';
  ctx.fillText(text, cx, cy + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2);
}

/* ---------------------------------------------------------------- home */

function portrait(env: SceneEnv): Frame {
  const image = env.images.portrait;
  if (!image) return new Builder().done(1, 1, 'portrait');

  const sample = (cols: number) => {
    const rows = Math.round((cols * image.height) / image.width);
    const random = seeded(5);
    const builder = new Builder();
    for (let y = 0; y < rows; y += 1) {
      for (let x = 0; x < cols; x += 1) {
        const px = Math.min(image.width - 1, Math.floor(((x + 0.5) / cols) * image.width));
        const py = Math.min(image.height - 1, Math.floor(((y + 0.5) / rows) * image.height));
        const at = (py * image.width + px) * 4;
        const real: RGB = [image.data[at], image.data[at + 1], image.data[at + 2]];
        const light = (real[0] * 0.3 + real[1] * 0.59 + real[2] * 0.11) / 255;
        const tone = Math.min(1, Math.max(0, (0.84 - light) / 0.72));
        if (tone < 0.045) continue;
        // The photo ends here; let the squares thin out instead of stopping at a line.
        const edge = Math.min(x, cols - 1 - x) / (cols * 0.13);
        if (edge < 1 && random() > edge * edge * 0.94 + 0.06) continue;
        const size = 0.2 + 0.78 * Math.pow(tone, 0.72);
        builder.add(x, y, size, mix(colour.blue, colour.ink, Math.min(1, tone * 1.15)), real);
      }
    }
    return { ...builder.done(cols, rows, 'portrait'), pinX: 0.5, pinY: 1 };
  };

  // The background costs nothing, so look for the finest board that fits.
  let cols = Math.round(Math.sqrt(env.count * 1.5));
  let frame = sample(cols);
  while (frame.n > env.count) {
    cols -= 2;
    frame = sample(cols);
  }
  return frame;
}

/** A box outline with its corners taken off. */
function outline(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  ctx.fillRect(x + 1, y, w - 2, 1);
  ctx.fillRect(x + 1, y + h - 1, w - 2, 1);
  ctx.fillRect(x, y + 1, 1, h - 2);
  ctx.fillRect(x + w - 1, y + 1, 1, h - 2);
}

/** A filled box with round corners of whole pixels; `clear` cuts it out instead. */
function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, clear = false) {
  for (let row = 0; row < h; row += 1) {
    const fromEdge = Math.min(row, h - 1 - row);
    const dy = r - fromEdge - 0.5;
    const inset = dy > 0 ? Math.round(r - Math.sqrt(r * r - dy * dy)) : 0;
    if (clear) ctx.clearRect(x + inset, y + row, w - inset * 2, 1);
    else ctx.fillRect(x + inset, y + row, w - inset * 2, 1);
  }
}

/** A disc of whole pixels, without the soft rim a canvas arc would leave. */
function disc(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  for (let dy = -Math.floor(r); dy <= r; dy += 1) {
    const half = Math.floor(Math.sqrt(r * r + r - dy * dy));
    ctx.fillRect(cx - half, cy + dy, half * 2 + 1, 1);
  }
}

/** The name, drawn: a face hugging the one model it selected. */
function hug(): Frame {
  return drawn(75, 73, 'hug', (ctx) => {
    ctx.fillStyle = css(colour.ink);
    disc(ctx, 37, 33, 33);
    ctx.fillStyle = css(colour.cream);
    disc(ctx, 37, 33, 30);
    // Happy, closed eyes
    ctx.fillStyle = css(colour.ink);
    for (const left of [18, 44]) {
      ctx.fillRect(left + 3, 22, 6, 3);
      ctx.fillRect(left + 1, 23, 3, 4);
      ctx.fillRect(left + 8, 23, 3, 4);
      ctx.fillRect(left, 25, 2, 4);
      ctx.fillRect(left + 10, 25, 2, 4);
    }
    // Cheeks
    ctx.fillStyle = css(colour.ember);
    ctx.fillRect(11, 32, 7, 4);
    ctx.fillRect(57, 32, 7, 4);
    // Smile
    ctx.fillStyle = css(colour.ink);
    ctx.fillRect(26, 32, 23, 2);
    ctx.fillRect(27, 34, 21, 2);
    ctx.fillRect(29, 36, 17, 2);
    ctx.fillRect(32, 38, 11, 1);
    // The chosen model
    ctx.fillStyle = css(colour.ink);
    ctx.fillRect(22, 43, 31, 30);
    ctx.fillRect(18, 51, 39, 18);
    ctx.fillStyle = css(colour.blue);
    ctx.fillRect(24, 45, 27, 26);
    ctx.fillStyle = css(colour.cream);
    for (let i = 0; i < 5; i += 1) ctx.fillRect(30 + i, 57 + i, 1, 4);
    for (let i = 0; i < 9; i += 1) ctx.fillRect(35 + i, 60 - i, 1, 4);
    // Arms around it
    for (const flip of [false, true]) {
      const box = (x: number, y: number, w: number, h: number) => ctx.fillRect(flip ? 75 - x - w : x, y, w, h);
      ctx.fillStyle = css(colour.ink);
      box(7, 50, 14, 20);
      box(9, 48, 10, 24);
      box(18, 52, 13, 5);
      box(18, 58, 11, 5);
      box(18, 64, 9, 5);
      ctx.fillStyle = css(colour.gold);
      box(9, 50, 10, 20);
      box(18, 53, 11, 3);
      box(18, 59, 9, 3);
      box(18, 65, 7, 3);
    }
  });
}

/**
 * The request form: the task in words, then three wishes. Their colours are the
 * ones the ranking uses next for task fit, licence and community evidence.
 */
function request(): Frame {
  const cols = 116;
  return drawn(cols, 100, 'request', (ctx) => {
    ctx.fillStyle = css(colour.ink);
    outline(ctx, 0, 0, cols, 42);
    write(ctx, 'Find a model that', 6, 6);
    write(ctx, 'writes text, is open', 6, 17);
    write(ctx, 'and well liked', 6, 28);
    ctx.fillStyle = css(colour.blue);
    ctx.fillRect(6 + wordWidth('and well liked') + 3, 27, 2, 9);
    const wishes: [string, string, RGB, RGB][] = [
      ['must', 'writes text', colour.ink, colour.yellow],
      ['should', 'apache-2.0', colour.blue, colour.cream],
      ['could', 'well liked', colour.cream, colour.ink],
    ];
    wishes.forEach(([priority, wish, back, front], index) => {
      const top = 52 + index * 17;
      ctx.fillStyle = css(colour.ink);
      write(ctx, priority, 0, top + 3);
      ctx.fillStyle = css(back);
      ctx.fillRect(40, top, cols - 40, 13);
      ctx.fillStyle = css(front);
      write(ctx, wish, 45, top + 3);
    });
  });
}

function rank(env: SceneEnv): Frame {
  const { cols, rows } = board(env, Math.round(env.count * 1.9));
  const builder = new Builder();
  const lane = rows / 5;
  const thick = Math.floor(lane * 0.56);
  const tones: RGB[] = [colour.ink, colour.blue, colour.cream];
  for (const model of rankFor(env.params.must)) {
    const top = Math.round(model.row * lane + (lane - thick) / 2);
    let x = 0;
    model.parts.forEach((part, index) => {
      const end = x + Math.round(part * cols);
      for (; x < end; x += 1) {
        for (let y = 0; y < thick; y += 1) {
          if (model.dropped && (x % 3 || y % 3)) continue;
          builder.add(x, top + y, model.dropped ? 0.5 : 0.88, model.dropped ? colour.ink : tones[index]);
        }
      }
    });
  }
  return builder.done(cols, rows, 'rank');
}

function paper(): Frame {
  return drawn(72, 94, 'paper', (ctx) => {
    ctx.fillStyle = css(colour.cream);
    ctx.fillRect(0, 0, 72, 94);
    ctx.fillStyle = css(colour.ink);
    ctx.fillRect(8, 9, 50, 4);
    ctx.fillRect(8, 15, 38, 4);
    ctx.fillStyle = css(colour.blue);
    ctx.fillRect(8, 23, 13, 2);
    ctx.fillStyle = css(mix(colour.ink, colour.cream, 0.45));
    ctx.fillRect(23, 23, 32, 2);
    const line = (x: number, y: number, w: number) => ctx.fillRect(x, y, w, 1);
    for (let i = 0; i < 8; i += 1) line(8, 31 + i * 3, i === 7 ? 15 : 26);
    for (let i = 0; i < 8; i += 1) line(38, 62 + i * 3, i === 7 ? 11 : 26);
    for (let i = 0; i < 8; i += 1) line(8, 62 + i * 3, 26);
    ctx.fillStyle = css(colour.yellow);
    ctx.fillRect(38, 31, 26, 24);
    ctx.fillStyle = css(colour.ink);
    [18, 14, 11, 6].forEach((w, i) => ctx.fillRect(41, 34 + i * 5, w, 3));
  });
}

/** The app on a phone. Today's square follows the button on the page. */
function habit(env: SceneEnv): Frame {
  const done = env.params.done;
  const random = seeded(17);
  const night: RGB = [62, 50, 42];
  return drawn(74, 134, 'habit', (ctx) => {
    // Phone
    ctx.fillStyle = css(colour.cream);
    rounded(ctx, 0, 0, 74, 134, 13);
    rounded(ctx, 2, 2, 70, 130, 11, true);
    rounded(ctx, 28, 6, 18, 4, 2);
    // Habit and streak
    write(ctx, 'Reading', 10, 19);
    ctx.fillStyle = css(mix(night, colour.cream, 0.6));
    write(ctx, done ? '11 days' : '10 days', 10, 32);
    // Today
    ctx.fillStyle = css(done ? colour.ember : night);
    rounded(ctx, 10, 46, 54, 15, 4);
    ctx.fillStyle = css(done ? colour.ink : colour.cream);
    if (done) {
      for (let i = 0; i < 3; i += 1) ctx.fillRect(20 + i, 53 + i, 1, 2);
      for (let i = 0; i < 5; i += 1) ctx.fillRect(23 + i, 54 - i, 1, 2);
      write(ctx, 'Done', 32, 50);
    } else {
      write(ctx, 'Not yet', 37 - Math.floor(wordWidth('Not yet') / 2), 50);
    }
    // Eleven weeks, one square a day, today in the last column
    for (let week = 0; week < 11; week += 1) {
      for (let day = 0; day < 7; day += 1) {
        const x = 10 + week * 5;
        const y = 71 + day * 5;
        const last = week === 10;
        const kept = random() < 0.6 + week * 0.04;
        if (last && day > 3) {
          ctx.fillStyle = css(night);
          ctx.fillRect(x + 1, y + 1, 2, 2);
        } else if (last && day === 3 && !done) {
          ctx.fillStyle = css(colour.cream);
          ctx.fillRect(x, y, 4, 4);
          ctx.clearRect(x + 1, y + 1, 2, 2);
        } else {
          ctx.fillStyle = css(last && day === 3 ? colour.yellow : kept || last ? colour.ember : night);
          ctx.fillRect(x, y, 4, 4);
        }
      }
    }
    // Tab bar
    ctx.fillStyle = css(colour.ember);
    for (let i = 0; i < 9; i += 1) ctx.fillRect(15 + (i % 3) * 3, 115 + Math.floor(i / 3) * 3, 2, 2);
    ctx.fillStyle = css(mix(night, colour.cream, 0.45));
    ctx.fillRect(36, 115, 2, 8);
    ctx.fillRect(33, 118, 8, 2);
    ctx.fillRect(51, 115, 2, 8);
    ctx.fillRect(54, 116, 2, 7);
    ctx.fillRect(57, 115, 2, 8);
  });
}

function year(env: SceneEnv): Frame {
  const block = env.narrow ? 3 : 4;
  const weeksPerBand = 14;
  const bands = 4;
  const pitch = block + 1;
  const cols = weeksPerBand * pitch - 1;
  const bandHeight = 7 * pitch + 4;
  const rows = bands * bandHeight - 5;
  const random = seeded(29);
  const builder = new Builder();
  for (let day = 0; day < 365; day += 1) {
    const week = Math.floor(day / 7);
    const band = Math.floor(week / weeksPerBand);
    const left = (week % weeksPerBand) * pitch;
    const top = band * bandHeight + (day % 7) * pitch;
    const frozen = (day >= 131 && day < 138) || (day >= 236 && day < 246);
    const done = random() < 0.5 + (day / 365) * 0.46;
    const strength = 0.35 + random() * 0.65;
    const tone = frozen ? colour.sky : done ? mix([122, 62, 30], colour.ember, strength) : ([62, 50, 42] as RGB);
    for (let y = 0; y < block; y += 1) {
      for (let x = 0; x < block; x += 1) builder.add(left + x, top + y, 0.96, tone);
    }
  }
  return builder.done(cols, rows, 'year');
}

function quest(env: SceneEnv): Frame {
  const image = env.images.quest;
  if (!image) return habit(env);
  // One square per game pixel. Fewer squares means a tighter crop, never a blur.
  const cols = env.narrow ? 84 : image.width;
  const rows = env.narrow ? 49 : image.height;
  const left = env.narrow ? 13 : 0;
  const top = image.height - rows;
  const builder = new Builder();
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const at = ((top + y) * image.width + left + x) * 4;
      builder.add(x, y, 0.94, [image.data[at], image.data[at + 1], image.data[at + 2]]);
    }
  }
  return builder.done(cols, rows, 'quest');
}

/** Every pixel of the e-reader screen stays visible; only black ones are full size. */
function screen(env: SceneEnv, paint: (ctx: CanvasRenderingContext2D, cols: number, rows: number) => void): Frame {
  const cols = env.narrow ? 78 : 106;
  const rows = env.narrow ? 52 : 71;
  const black = drawn(cols, rows, 'screen', (ctx) => {
    ctx.fillStyle = '#000';
    paint(ctx, cols, rows);
  });
  const ink = new Float32Array(cols * rows);
  for (let i = 0; i < black.n; i += 1) ink[black.y[i] * cols + black.x[i]] = black.s[i] / 0.86;
  const builder = new Builder();
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const level = ink[y * cols + x];
      if (level > 0.4) builder.add(x, y, 0.95, colour.ink);
      else builder.add(x, y, 0.3, colour.epaper);
    }
  }
  return builder.done(cols, rows, 'screen');
}

function pin(env: SceneEnv): Frame {
  return screen(env, (ctx, cols, rows) => {
    const digits = `${env.params.pin.slice(0, 3)} ${env.params.pin.slice(3)}`;
    fitText(ctx, '888 888', env.font, 800, cols * 0.86, rows * 0.5);
    centredText(ctx, digits, cols / 2, rows * 0.5);
    ctx.fillRect(Math.round(cols * 0.07), Math.round(rows * 0.84), Math.round(cols * 0.86), 2);
    ctx.fillRect(Math.round(cols * 0.07), Math.round(rows * 0.14), Math.round(cols * 0.86), 2);
  });
}

function typed(env: SceneEnv): Frame {
  return screen(env, (ctx, cols, rows) => {
    const words = env.params.text.split(/\s+/).filter(Boolean);
    const wrap = (size: number) => {
      ctx.font = `700 ${size}px ${env.font}`;
      const lines: string[] = [''];
      for (const word of words) {
        const next = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word;
        if (ctx.measureText(next).width <= cols * 0.88 || !lines[lines.length - 1]) lines[lines.length - 1] = next;
        else lines.push(word);
      }
      return lines;
    };
    let size = Math.floor(rows * 0.42);
    let lines = wrap(size);
    while (
      size > 8 &&
      (lines.length * size * 1.02 > rows * 0.86 || lines.some((line) => ctx.measureText(line).width > cols * 0.88))
    ) {
      size -= 1;
      lines = wrap(size);
    }
    ctx.textAlign = 'left';
    const left = Math.round(cols * 0.06);
    const top = Math.round(rows * 0.07);
    lines.forEach((line, index) => ctx.fillText(line, left, top + size * (0.82 + index * 1.02)));
    const last = lines[lines.length - 1];
    const caret = left + ctx.measureText(last).width + (last ? 2 : 0);
    ctx.fillRect(Math.round(caret), Math.round(top + (lines.length - 1) * size * 1.02 + size * 0.1), 2, Math.round(size * 0.78));
  });
}

function wifi(env: SceneEnv): Frame {
  return screen(env, (ctx, cols, rows) => {
    const cx = cols / 2;
    const cy = rows * 0.62;
    ctx.strokeStyle = '#000';
    ctx.lineWidth = rows * 0.075;
    [0.16, 0.3, 0.44].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, rows * r, -Math.PI * 0.76, -Math.PI * 0.24);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.arc(cx, cy, rows * 0.055, 0, Math.PI * 2);
    ctx.fill();
    fitText(ctx, 'eduroam', env.font, 700, cols * 0.6, rows * 0.17);
    centredText(ctx, 'eduroam', cx, rows * 0.84);
  });
}

/* ------------------------------------------------- small project glyphs */

function book(): Frame {
  return drawn(76, 62, 'book', (ctx) => {
    ctx.fillStyle = css(colour.cream);
    ctx.fillRect(3, 6, 34, 48);
    ctx.fillRect(39, 6, 34, 48);
    ctx.fillStyle = css(colour.stone);
    ctx.fillRect(3, 55, 34, 2);
    ctx.fillRect(39, 55, 34, 2);
    ctx.fillStyle = css(mix(colour.ink, colour.cream, 0.25));
    for (let i = 0; i < 9; i += 1) {
      ctx.fillRect(8, 13 + i * 4, i === 8 ? 12 : 24, 1);
      if (i < 5) ctx.fillRect(44, 13 + i * 4, i === 4 ? 10 : 24, 1);
    }
    ctx.fillStyle = css(colour.ember);
    ctx.fillRect(62, 3, 6, 18);
    ctx.clearRect(64, 19, 2, 2);
    // Chapter ruler, as in the reader: read so far, then the rest.
    ctx.fillStyle = css(colour.ember);
    ctx.fillRect(3, 59, 42, 2);
    ctx.fillStyle = css(colour.sky);
    ctx.fillRect(47, 59, 10, 2);
    ctx.fillRect(59, 59, 14, 2);
  });
}

function clock(env: SceneEnv): Frame {
  return drawn(92, 44, 'clock', (ctx) => {
    ctx.fillStyle = css(colour.gold);
    fitText(ctx, '25:00', env.font, 800, 88, 26);
    centredText(ctx, '25:00', 46, 17);
    ctx.fillStyle = css(colour.ember);
    ctx.fillRect(2, 37, 58, 3);
    ctx.fillStyle = css(colour.sky);
    ctx.fillRect(62, 37, 28, 3);
  });
}

function keys(): Frame {
  return drawn(83, 52, 'keys', (ctx) => {
    const white = 11;
    const pressed = new Set([0, 2, 4]); // C, E, G
    for (let i = 0; i < 7; i += 1) {
      ctx.fillStyle = css(pressed.has(i) ? colour.ember : colour.cream);
      ctx.fillRect(i * (white + 1), pressed.has(i) ? 2 : 0, white, 50);
    }
    [0, 1, 3, 4, 5].forEach((i) => {
      const left = (i + 1) * (white + 1) - 5;
      ctx.clearRect(left - 1, 0, 10, 31);
      ctx.fillStyle = css(colour.ink);
      ctx.fillRect(left, 0, 8, 30);
    });
  });
}

function car(): Frame {
  return drawn(84, 44, 'car', (ctx) => {
    ctx.fillStyle = css(colour.cream);
    ctx.beginPath();
    ctx.moveTo(2, 32);
    ctx.lineTo(3, 21);
    ctx.lineTo(18, 18);
    ctx.lineTo(29, 6);
    ctx.lineTo(56, 6);
    ctx.lineTo(67, 18);
    ctx.lineTo(80, 21);
    ctx.lineTo(82, 32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = css(colour.sky);
    ctx.beginPath();
    ctx.moveTo(23, 18);
    ctx.lineTo(31, 9);
    ctx.lineTo(41, 9);
    ctx.lineTo(41, 18);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(44, 9);
    ctx.lineTo(54, 9);
    ctx.lineTo(62, 18);
    ctx.lineTo(44, 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = css(colour.ember);
    ctx.fillRect(3, 22, 5, 4);
    ctx.fillStyle = css(colour.gold);
    ctx.fillRect(76, 22, 5, 4);
    [20, 64].forEach((x) => {
      ctx.fillStyle = css(colour.ink);
      ctx.beginPath();
      ctx.arc(x, 33, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = css(colour.stone);
      ctx.beginPath();
      ctx.arc(x, 33, 3.6, 0, Math.PI * 2);
      ctx.fill();
    });
  });
}

function calendar(): Frame {
  // Five days, several people's busy hours, and the one slot everyone has free.
  return drawn(79, 58, 'calendar', (ctx) => {
    const busy = [
      [0, 3, 5, 6],
      [1, 2, 6],
      [0, 1, 4],
      [2, 3, 5, 6],
      [0, 4, 5],
    ];
    busy.forEach((hours, day) => {
      for (let hour = 0; hour < 7; hour += 1) {
        const free = day === 2 && hour === 2;
        ctx.fillStyle = css(free ? colour.ember : hours.includes(hour) ? colour.cream : [74, 92, 226]);
        ctx.fillRect(day * 16, hour * 8 + 1, 15, 7);
      }
    });
  });
}

/* --------------------------------------------------------- writing glyphs */

function airtag(): Frame {
  return drawn(76, 76, 'airtag', (ctx) => {
    ctx.lineWidth = 3;
    [16, 25, 34].forEach((r, index) => {
      ctx.strokeStyle = `rgb(33 54 217 / ${0.95 - index * 0.27})`;
      ctx.beginPath();
      ctx.arc(38, 38, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.fillStyle = css(colour.ink);
    ctx.beginPath();
    ctx.arc(38, 38, 8, 0, Math.PI * 2);
    ctx.fill();
  });
}

/** Semitones between the notes of each triad: major, minor, augmented, diminished. */
function triads(): Frame {
  return drawn(80, 56, 'triads', (ctx) => {
    [
      [4, 3],
      [3, 4],
      [4, 4],
      [3, 3],
    ].forEach(([low, high], row) => {
      const top = row * 15;
      for (let i = 0; i < low; i += 1) {
        ctx.fillStyle = css(colour.ink);
        ctx.fillRect(i * 10, top, 9, 11);
      }
      for (let i = 0; i < high; i += 1) {
        ctx.fillStyle = css(colour.blue);
        ctx.fillRect((low + i) * 10, top, 9, 11);
      }
    });
  });
}

/** Root, 3rd, 5th, 7th, 9th and 11th, stacked in thirds on a staff. */
function sevenths(): Frame {
  return drawn(80, 72, 'sevenths', (ctx) => {
    ctx.fillStyle = css(colour.stone);
    for (let i = 0; i < 5; i += 1) ctx.fillRect(0, 16 + i * 10, 80, 1);
    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = css(i < 3 ? colour.ink : colour.blue);
      ctx.beginPath();
      ctx.ellipse(9 + i * 12.5, 61.5 - i * 10, 5.4, 4.2, -0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function swiss(): Frame {
  // Each arm of the cross is one sixth longer than it is wide.
  return drawn(64, 64, 'swiss', (ctx) => {
    ctx.fillStyle = css(colour.red);
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = css([255, 255, 255]);
    ctx.fillRect(26, 12, 12, 40);
    ctx.fillRect(12, 26, 40, 12);
  });
}

function wave(env: SceneEnv): Frame {
  const rows = env.narrow ? 44 : 56;
  const cols = Math.min(env.narrow ? 150 : 236, Math.round((env.width / env.height) * rows));
  const random = seeded(77);
  return drawn(cols, rows, 'wave', (ctx) => {
    for (let x = 0; x < cols; x += 4) {
      const t = x / cols;
      const shape = Math.sin(t * Math.PI) * (0.45 + 0.55 * Math.abs(Math.sin(t * 21) * Math.cos(t * 9)));
      const half = Math.max(1, Math.round((rows / 2) * shape * (0.65 + random() * 0.35)));
      ctx.fillStyle = css(t < 0.38 ? colour.blue : colour.ink);
      ctx.fillRect(x, rows / 2 - half, 3, half * 2);
    }
  });
}

function word(text: string, tone: RGB, cols: number, rows: number, family: string) {
  return (env: SceneEnv): Frame => ({
    ...drawn(cols, rows, family, (ctx) => {
      ctx.fillStyle = css(tone);
      fitText(ctx, text, env.font, 800, cols - 1, rows - 1);
      centredText(ctx, text, cols / 2, rows / 2);
    }),
    pinX: 0,
  });
}

/* ------------------------------------------------------------------- CV */

function weekGrid(env: SceneEnv, perRow: number, block: number, family: string): Frame {
  const now = weekIndex(Date.now());
  const rows = Math.ceil(weekCount / perRow);
  // Spread the weeks over the full stage, so that they line up with the labels and the pointer.
  const wide = env.width / perRow;
  const tall = env.height / rows;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const gap = Math.max(1.5, Math.min(wide, tall) * 0.14);
  const cell = Math.max(1, Math.floor(((Math.min(wide, tall) - gap) / block) * ratio)) / ratio;
  const [from, to] = env.arg ? parseRange(env.arg, Date.now()) : [-1, -1];
  const builder = new Builder();
  for (let week = 0; week < weekCount; week += 1) {
    const left = Math.round((week % perRow) * wide * ratio) / ratio / cell;
    const top = Math.round(Math.floor(week / perRow) * tall * ratio) / ratio / cell;
    const lit = week >= from && week <= to;
    const future = week > now;
    const tone: RGB = week === now ? colour.ember : lit ? colour.blue : env.arg ? colour.stone : colour.ink;
    for (let y = 0; y < block; y += 1) {
      for (let x = 0; x < block; x += 1) {
        builder.add(left + x, top + y, future ? (lit ? 0.5 : 0.26) : 0.94, tone);
      }
    }
  }
  return builder.done(env.width / cell, env.height / cell, family);
}

export type SceneId = keyof typeof scenes;

export const scenes = {
  portrait,
  hug,
  request,
  rank,
  paper,
  habit,
  year,
  quest,
  pin,
  type: typed,
  wifi,
  book,
  clock,
  keys,
  car,
  calendar,
  airtag,
  triads,
  sevenths,
  swiss,
  wave,
  summer: word('2027', colour.cream, 146, 58, 'summer'),
  lost: word('404', colour.ink, 112, 56, 'lost'),
  life: (env: SceneEnv) => weekGrid(env, 18, env.narrow ? 3 : 5, 'life'),
  weeks: (env: SceneEnv) => {
    const { perRow, block } = stripLayout(env.narrow);
    return weekGrid(env, perRow, block, 'weeks');
  },
  /** The same calendar at a height of one line, for a single CV entry on a phone. */
  weekline: (env: SceneEnv) => weekGrid(env, 52, 2, 'weeks'),
} satisfies Record<string, (env: SceneEnv) => Frame>;

/** Scenes that read a value the visitor can change. */
export const paramOf: Partial<Record<SceneId, keyof CellParams>> = {
  rank: 'must',
  pin: 'pin',
  type: 'text',
  habit: 'done',
};
