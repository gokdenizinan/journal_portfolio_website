import { momentumTerminalColumns, momentumTerminalFrame } from '@/lib/momentumTerminalFrame';

/** A static frame of the real `momentum` focus timer, drawn as a macOS terminal window. */
export function MomentumTerminalWindow() {
  return (
    <figure className="terminal-figure">
      <div
        className="terminal-window"
        role="img"
        aria-label="The momentum focus timer in a terminal: a running timer for CS 300, Problem set 3, at 31 minutes 14 seconds in large pixel digits, a progress bar with 18 minutes 46 seconds left, today's total of 2 hours 1 minute across 2 sessions, and the keys space to pause, s to save and d to discard."
      >
        <div className="terminal-titlebar" aria-hidden="true">
          <span className="terminal-dots">
            <span />
            <span />
            <span />
          </span>
          <span className="terminal-title">momentum — zsh</span>
        </div>
        <pre
          className="terminal-screen"
          aria-hidden="true"
          style={{ ['--terminal-columns' as string]: momentumTerminalColumns }}
        >
          {momentumTerminalFrame.map((row, rowIndex) => (
            <span className="terminal-row" key={rowIndex}>
              {row.map(([text, style], segmentIndex) => (
                <span className={`t-${style}`} key={segmentIndex}>
                  {text}
                </span>
              ))}
              {'\n'}
            </span>
          ))}
        </pre>
      </div>
      <figcaption>The focus timer in a terminal, rendered from the CLI&apos;s own drawing code.</figcaption>
    </figure>
  );
}
