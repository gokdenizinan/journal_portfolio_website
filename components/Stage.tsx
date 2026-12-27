import type { ReactNode } from 'react';
import type { SceneId } from '@/lib/cells/scenes';

type StageProps = {
  scene: SceneId;
  /** What the squares draw, for people who can't see them. */
  label: string;
  className?: string;
  arg?: string;
  /** Line the drawing up with text on the left instead of centring it. */
  pin?: 'left';
  children?: ReactNode;
};

/** An empty box that the site's squares fill in. */
export function Stage({ scene, label, className, arg, pin, children }: StageProps) {
  return (
    <div className={`stage${className ? ` ${className}` : ''}`} data-cells={scene} data-arg={arg} data-pin={pin}>
      <span className="visually-hidden">{label}</span>
      {children}
    </div>
  );
}
