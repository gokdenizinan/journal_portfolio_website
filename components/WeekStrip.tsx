'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Stage } from '@/components/Stage';
import { parseRange, stripLayout, weekCount, weekIndex, weekStart } from '@/lib/cells/weeks';
import styles from '@/app/cv/cv.module.css';

type WeekStripProps = {
  entries: { id: string; name: string; weeks: string }[];
};

const rows = ['2023/24', '2024/25', '2025/26', '2026/27', '2027/28'];
const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** The calendar that stays on screen while the CV scrolls, except on phones. Point at a week to read it, click to go there. */
export function WeekStrip({ entries }: WeekStripProps) {
  const board = useRef<HTMLDivElement>(null);
  const [week, setWeek] = useState<number | null>(null);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => setNow(Date.now()), []);

  function find(event: PointerEvent | React.MouseEvent): number | null {
    const box = board.current?.getBoundingClientRect();
    if (!box) return null;
    const { perRow } = stripLayout(window.innerWidth < 800);
    const lines = Math.ceil(weekCount / perRow);
    const column = Math.floor(((event.clientX - box.left) / box.width) * perRow);
    const row = Math.floor(((event.clientY - box.top) / box.height) * lines);
    const index = row * perRow + column;
    return column >= 0 && column < perRow && index >= 0 && index < weekCount ? index : null;
  }

  function during(index: number) {
    if (!now) return [];
    return entries.filter(({ weeks }) => {
      const [from, to] = parseRange(weeks, now);
      return index >= from && index <= to;
    });
  }

  const busy = week === null ? [] : during(week);
  const thisWeek = now ? weekIndex(now) : null;

  return (
    <div className={styles.strip}>
      <div className={styles.stripInner}>
        <div className={styles.years} aria-hidden="true">
          {rows.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        <div
          ref={board}
          className={styles.stripBoard}
          onPointerMove={(event) => setWeek(find(event))}
          onPointerLeave={() => setWeek(null)}
          onClick={(event) => {
            const index = find(event);
            // The shortest entry says the most about a week.
            const target = index === null ? undefined : during(index).sort((a, b) => length(a.weeks) - length(b.weeks))[0];
            if (target) document.getElementById(target.id)?.scrollIntoView({ block: 'center' });
          }}
        >
          <Stage
            scene="weeks"
            className={styles.stripStage}
            label="A calendar with one square per week from September 2023 to June 2028. The weeks of the entry being read are highlighted."
          />
        </div>
      </div>
      <p className={styles.caption} aria-hidden="true">
        {week === null
          ? 'One square is one week. Pick one to see what I was doing.'
          : `${thisWeek === week ? 'This week' : `Week of ${day.format(weekStart(week))}`}: ${
              busy.length ? busy.map((entry) => entry.name).join(', ') : 'still open'
            }`}
      </p>
    </div>
  );
}

function length(range: string): number {
  const [from, to] = parseRange(range, Date.now());
  return to - from;
}
