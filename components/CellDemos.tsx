'use client';

import { useEffect, useRef, useState } from 'react';
import { getCellParams, onCellParams, setCellParam } from '@/lib/cells/params';
import { rankCriteria, rankFor } from '@/lib/cells/rank';
import styles from '@/app/home.module.css';

/** Pick the must-have and watch the toy ranking rebuild itself. */
export function RankControls() {
  const [must, setMust] = useState(0);
  const ranked = rankFor(must);
  const order = [...ranked].sort((a, b) => a.row - b.row);
  const kept = order.filter((model) => !model.dropped).map((model) => model.name);
  const dropped = order.filter((model) => model.dropped).map((model) => model.name);

  return (
    <div className={styles.rank}>
      <p className={styles.rankAsk} id="rank-ask">
        My must-have is
      </p>
      <div className={styles.rankButtons} role="group" aria-labelledby="rank-ask">
        {rankCriteria.map((criterion, index) => (
          <button
            key={criterion}
            type="button"
            aria-pressed={must === index}
            className={styles[`tone${index}`]}
            onClick={() => {
              setMust(index);
              setCellParam('must', index);
            }}
          >
            {criterion}
          </button>
        ))}
      </div>
      <p className={styles.rankResult} aria-live="polite">
        Order: {kept.join(', ')}.{dropped.length ? ` ${dropped.join(', ')} misses the must-have and drops out.` : ''}
      </p>
    </div>
  );
}

/** Model letters that ride along with the bars drawn by the squares. */
export function RankLabels() {
  const [must, setMust] = useState(0);

  useEffect(() => onCellParams(() => setMust(getCellParams().must)), []);

  return (
    <div className={styles.rankLabels} aria-hidden="true">
      {rankFor(must).map((model) => (
        <span
          key={model.name}
          data-dropped={model.dropped || undefined}
          style={{ transform: `translateY(${model.row * 100}%)` }}
        >
          {model.name}
        </span>
      ))}
    </div>
  );
}

/** Fill today's square on the phone. */
export function HabitDemo() {
  const [done, setDone] = useState(false);

  return (
    <button
      type="button"
      className={`btn-primary ${styles.habitDemo}`}
      aria-pressed={done}
      onClick={() => {
        setDone(!done);
        setCellParam('done', !done);
      }}
    >
      {done ? 'Undo today' : 'Mark today as done'}
    </button>
  );
}

/** Type on a real keyboard, read it on the e-paper. */
export function TypeDemo() {
  const [text, setText] = useState('Hello, e-paper');

  return (
    <label className={styles.typeDemo}>
      <span>Type here, it lands on the screen</span>
      <input
        value={text}
        maxLength={36}
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => {
          setText(event.target.value);
          setCellParam('text', event.target.value);
        }}
      />
    </label>
  );
}

/** A new six-digit code every few seconds while the pairing step is being read. */
export function PinTicker() {
  const mark = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const element = mark.current;
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer = 0;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting) {
        timer = window.setInterval(() => {
          setCellParam('pin', String(Math.floor(Math.random() * 1e6)).padStart(6, '0'));
        }, 3600);
      }
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  return <span ref={mark} aria-hidden="true" />;
}
