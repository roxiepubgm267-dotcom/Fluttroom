import { useEffect, useState } from 'react';
import type { TranslationDict } from '../lib/i18n';
import { BrandLogo } from './Icons';

interface SplashScreenProps {
  skip?: boolean;
  t: TranslationDict;
}

export function SplashScreen({ skip = false, t }: SplashScreenProps) {
  const [fading, setFading] = useState(skip);
  const [gone, setGone] = useState(skip);

  useEffect(() => {
    if (skip) return;
    const t1 = window.setTimeout(() => setFading(true), 1750);
    const t2 = window.setTimeout(() => setGone(true), 2600);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [skip]);

  if (gone) return null;

  return (
    <div className={`kar-splash${fading ? ' out' : ''}`} aria-hidden={fading}>
      <BrandLogo className="kar-splash-logo" />
      <h1 className="serif">{t.appName}</h1>
      <p>{t.splashTagline}</p>
      <small>{t.splashYear}</small>
      <div className="kar-bar">
        <i />
      </div>
    </div>
  );
}
