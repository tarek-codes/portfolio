import {useEffect, useState} from 'react';
import Snowfall from 'react-snowfall';

/**
 * Freeze theme overlay: realistic multi-depth snowfall via react-snowfall
 * paired with a soft frosted-window vignette around the viewport edges.
 */
export default function SnowFall({mode}: {mode: 'light' | 'dark'}) {
  const [reduce, setReduce] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReduce(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const dark = mode === 'dark';

  return (
    <>
      <div className="freeze-frost" aria-hidden="true" />
      {!reduce && (
        <div className="snow-fall-wrap" aria-hidden="true">
          <Snowfall
            snowflakeCount={85}
            color={dark ? 'rgba(224, 245, 255, 0.6)' : 'rgba(186, 224, 248, 0.72)'}
            radius={[0.8, 3.0]}
            speed={[0.35, 1.15]}
            wind={[-0.25, 0.75]}
            style={{
              position: 'fixed',
              width: '100vw',
              height: '100vh',
              inset: 0,
              pointerEvents: 'none',
            }}
          />
        </div>
      )}
    </>
  );
}
