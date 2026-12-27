/** Toy data for the ranking demo. The names and numbers are made up on purpose. */
export const rankCriteria = ['Task fit', 'Licence', 'Community evidence'] as const;

export const rankModels = [
  { name: 'A', values: [0.95, 0.2, 0.75] },
  { name: 'B', values: [0.7, 0.95, 0.4] },
  { name: 'C', values: [0.55, 0.8, 0.95] },
  { name: 'D', values: [0.85, 0.6, 0.15] },
  { name: 'E', values: [0.2, 0.7, 0.6] },
] as const;

/** Below this, a model misses a must-have and leaves the list. */
const floor = 0.3;

export type RankedModel = {
  name: string;
  row: number;
  dropped: boolean;
  /** Bar length per criterion; the whole bar is at most 1. */
  parts: number[];
};

export function rankFor(must: number): RankedModel[] {
  const weights = rankCriteria.map((_, index) => (index === must ? 3 : 1));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const scored = rankModels.map((model) => {
    const parts = model.values.map((value, index) => (value * weights[index]) / total);
    return {
      name: model.name,
      dropped: model.values[must] < floor,
      parts,
      score: parts.reduce((sum, part) => sum + part, 0),
    };
  });
  const order = [...scored].sort((a, b) => Number(a.dropped) - Number(b.dropped) || b.score - a.score);
  return scored.map(({ name, dropped, parts }) => ({
    name,
    dropped,
    parts,
    row: order.findIndex((item) => item.name === name),
  }));
}
