import { useMemo } from 'react';

interface FloatingHeartsProps {
  count?: number;
  className?: string;
  colorClass?: string;
}

/**
 * Decorative floating hearts background for Valentine's theme.
 * Purely visual, non-interactive.
 */
const FloatingHearts = ({ count = 12, className = '', colorClass = 'text-romantic' }: FloatingHeartsProps) => {
  const hearts = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 6,
        duration: 6 + Math.random() * 6,
        size: 12 + Math.random() * 22,
        opacity: 0.35 + Math.random() * 0.45,
      })),
    [count]
  );

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {hearts.map((h) => (
        <span
          key={h.id}
          className={`absolute bottom-[-40px] ${colorClass} animate-float-heart`}
          style={{
            left: `${h.left}%`,
            animationDelay: `${h.delay}s`,
            animationDuration: `${h.duration}s`,
            fontSize: `${h.size}px`,
            opacity: h.opacity,
          }}
        >
          ❤
        </span>
      ))}
    </div>
  );
};

export default FloatingHearts;
