/**
 * Values that interactive bits of the page hand to a scene, e.g. the text typed
 * into the e-paper demo. Changing one redraws the scene that reads it.
 */
export type CellParams = {
  text: string;
  pin: string;
  must: number;
  /** Whether today's habit is marked done. */
  done: boolean;
};

const values: CellParams = { text: 'Hello, e-paper', pin: '204816', must: 0, done: false };
const listeners = new Set<() => void>();
let version = 0;

export function setCellParam<K extends keyof CellParams>(key: K, value: CellParams[K]) {
  if (values[key] === value) return;
  values[key] = value;
  version += 1;
  listeners.forEach((listener) => listener());
}

export function getCellParams(): Readonly<CellParams> {
  return values;
}

export function getCellVersion(): number {
  return version;
}

export function onCellParams(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
