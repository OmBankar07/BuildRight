import { useState, useEffect } from 'react';
import { Hammer } from 'lucide-react';

/**
 * Brief one-time intro animation shown on first landing in a session.
 * Uses sessionStorage (once per browser tab/session) rather than
 * localStorage (once ever) — a "welcome back" splash literally only
 * playable once in a browser's entire lifetime isn't practically
 * demonstrable or worth much as a first impression on return visits.
 */
export default function SplashIntro() {
  const [visible, setVisible] = useState(() => !sessionStorage.getItem('br_intro_shown'));
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    sessionStorage.setItem('br_intro_shown', 'true');
    const fadeTimer = setTimeout(() => setFading(true), 1100);
    const removeTimer = setTimeout(() => setVisible(false), 1500);
    return () => { clearTimeout(fadeTimer); clearTimeout(removeTimer); };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[999] bg-navy-950 flex items-center justify-center transition-opacity duration-400 ${fading ? 'opacity-0' : 'opacity-100'}`}
      style={{ transitionDuration: '400ms' }}
    >
      <div className="flex flex-col items-center animate-splash-in">
        <div className="w-16 h-16 rounded-2xl bg-accent-500 flex items-center justify-center mb-4">
          <Hammer className="w-8 h-8 text-navy-950" />
        </div>
        <p className="font-display font-bold text-2xl text-white">
          Build<span className="text-accent-500">Right</span>
        </p>
        <p className="text-[11px] tracking-[0.3em] text-navy-400 font-semibold mt-1">BUILDING FUTURES</p>
      </div>
    </div>
  );
}
