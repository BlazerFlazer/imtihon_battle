'use client';

import { useEffect, useRef, useState, type ComponentType } from 'react';
import { DEMO_CARD_CLASS, DemoIntro } from './battle-demo-intro';

type Demo = ComponentType<{ autoStart?: boolean }>;

/**
 * The battle demo's game code (and its animation library) loads only when the demo nears the
 * screen, or on the first press of "Sinab koʻrish" — the landing's first paint doesn't wait for it.
 */
export function BattleDemoLazy() {
  const box = useRef<HTMLDivElement>(null);
  const [Demo, setDemo] = useState<Demo | null>(null);
  const [startRequested, setStartRequested] = useState(false);
  const loading = useRef(false);

  const load = () => {
    if (loading.current) return;
    loading.current = true;
    void import('./battle-demo').then((module) => setDemo(() => module.BattleDemo));
  };

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        load();
        observer.disconnect();
      },
      { rootMargin: '400px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  if (Demo) return <Demo autoStart={startRequested} />;
  return (
    <div ref={box} className={DEMO_CARD_CLASS}>
      <DemoIntro
        onStart={() => {
          setStartRequested(true);
          load();
        }}
      />
    </div>
  );
}
