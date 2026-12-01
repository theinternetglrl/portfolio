import type {Preferences} from '../../hooks/usePreferences';
export function Settings({preferences, update, reset}: {preferences: Preferences; update: (preferences: Preferences) => void; reset: () => void}) {
  return <div className="content settings"><h2>Desktop Preferences</h2>
    <label>Wallpaper<select value={preferences.wallpaper} onChange={event => update({...preferences, wallpaper: event.target.value === 'sky' ? 'sky' : 'coast'})}><option value="coast">Jeddah Coast</option><option value="sky">Open Sky</option></select></label>
    <label>Appearance<select value={preferences.dark ? 'dark' : 'light'} onChange={event => update({...preferences, dark: event.target.value === 'dark'})}><option value="light">Light</option><option value="dark">Dark</option></select></label>
    <label>Animate clouds<input type="checkbox" checked={preferences.clouds} onChange={event => update({...preferences, clouds: event.target.checked})}/></label>
    <label>Reduced motion<input type="checkbox" checked={preferences.reduced} onChange={event => update({...preferences, reduced: event.target.checked})}/></label>
    <button onClick={reset}>Reset desktop layout</button>
  </div>;
}
