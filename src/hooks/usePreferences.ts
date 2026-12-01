import {useEffect, useState} from 'react';
import type {WallpaperKind} from '../components/desktop/Wallpaper';

export interface Preferences {
  wallpaper: WallpaperKind;
  clouds: boolean;
  reduced: boolean;
  dark: boolean;
}
const defaults: Preferences = {wallpaper: 'coast', clouds: true, reduced: false, dark: false};
export function usePreferences() {
  const [preferences, setPreferences] = useState<Preferences>(() => {
    try { return {...defaults, ...JSON.parse(localStorage.getItem('hassnas-portfolio-settings') ?? localStorage.getItem('hassna-os-settings') ?? '{}')}; }
    catch { return defaults; }
  });
  useEffect(() => {
    try {localStorage.setItem('hassnas-portfolio-settings', JSON.stringify(preferences));}
    catch { /* Preferences can still be changed for this session. */ }
  }, [preferences]);
  return [preferences, setPreferences] as const;
}
