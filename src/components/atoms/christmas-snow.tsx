'use client';

import { usePathname } from 'next/navigation';

const snowflakes = Array.from({ length: 32 }, (_, index) => ({
  left: `${(index * 37 + 11) % 100}%`,
  size: `${4 + ((index * 13) % 8)}px`,
  duration: `${12 + ((index * 7) % 15)}s`,
  delay: `${-((index * 11) % 26)}s`,
  drift: `${((index * 19) % 100) - 50}px`,
  opacity: 0.35 + ((index * 17) % 60) / 100,
}));

export function ChristmasSnow() {
  const pathname = usePathname();

  if (pathname.startsWith('/admin')) return null;

  return (
    <div className="christmas-snow" aria-hidden="true">
      <div className="christmas-garland" />
      {snowflakes.map((flake, index) => (
        <span
          className="christmas-snowflake"
          key={index}
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
            opacity: flake.opacity,
            '--snow-drift': flake.drift,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
