import type { SceneId } from './scenes';

/** Which drawing goes with which article or project. */
export const writingScenes: Record<string, SceneId> = {
  'how-airtag-works': 'airtag',
  'major-minor-augmented-diminished-chords': 'triads',
  'music-theory-chords': 'sevenths',
  'why-switzerland-uses-ch-and-chf': 'swiss',
};

export const projectScenes: Record<string, SceneId> = {
  'mimir.': 'book',
  'Momentum Terminal': 'clock',
  'Music Chord Finder': 'keys',
  CarDatabase: 'car',
  SmartCalendar: 'calendar',
};
