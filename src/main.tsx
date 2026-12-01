import {useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/pixelify-sans/latin-400.css';
import '@fontsource/pixelify-sans/latin-600.css';
import {appIds, appNames, Icon, type AppId} from './components/desktop/icons';
import {Wallpaper} from './components/desktop/Wallpaper';
import {AppWindow, type WindowState, type WindowId} from './components/windows/Window';
import {About, Code, Figma, GitHub, Notion, Preview, Mail} from './components/applications/Apps';
import {Settings} from './components/applications/Settings';
import {usePreferences} from './hooks/usePreferences';
import {Finder, Film, ProjectDetails} from './components/applications/ProjectApps';
import {projects} from './data/projects';
import {portfolioName} from './data/profile';
import './styles/main.css';

const initialWindow = (): WindowState => ({minimized: false, maximized: false});
const shortcuts = [
  {id: 'about', icon: 'document', text: 'About Me.txt'},
  {id: 'finder', icon: 'folder', text: 'My Projects'},
  {id: 'preview', icon: 'document', text: 'Resume.pdf'},
  {id: 'mail', icon: 'mail', text: 'Contact'},
] as const;
function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <time dateTime={now.toISOString()}><span>{now.toLocaleDateString(undefined, {weekday: 'short', month: 'short', day: 'numeric'})}</span><span>{now.toLocaleTimeString(undefined, {hour: 'numeric', minute: '2-digit'})}</span></time>;
}

function Desktop() {
  const [prefs, setPrefs] = usePreferences();
  const [windows, setWindows] = useState<Partial<Record<WindowId, WindowState>>>({about: initialWindow()});
  const [stack, setStack] = useState<WindowId[]>(['about']);
  const [closing, setClosing] = useState<WindowId[]>([]);
  const timers = useRef<Partial<Record<WindowId, number>>>({});
  const [menu, setMenu] = useState(false);
  const [selected, select] = useState<AppId>();
  const areaRef = useRef<HTMLDivElement>(null);
  const [area, setArea] = useState({width: 0, height: 0});
  useEffect(() => {
    const element = areaRef.current!;
    const observer = new ResizeObserver(() => setArea({width: element.clientWidth, height: element.clientHeight}));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const mobile = area.width <= 700 || area.height <= 300;
  const active = stack.findLast(id => windows[id] && !windows[id]?.minimized && !closing.includes(id));
  const focus = (id: WindowId) => setStack(current => current.at(-1) === id ? current : [...current.filter(item => item !== id), id]);
  const open = (id: WindowId) => {
    window.clearTimeout(timers.current[id]);
    delete timers.current[id];
    setClosing(current => current.filter(item => item !== id));
    setWindows(current => ({...current, [id]: {...(current[id] ?? initialWindow()), minimized: false}}));
    focus(id);
    setMenu(false);
  };
  const update = (id: WindowId, patch: Partial<WindowState>) => setWindows(current => current[id] ? {...current, [id]: {...current[id], ...patch}} : current);
  const close = (id: WindowId) => {
    window.clearTimeout(timers.current[id]);
    setClosing(current => [...current, id]);
    timers.current[id] = window.setTimeout(() => {
      setWindows(current => {const next = {...current}; delete next[id]; return next;});
      setStack(current => current.filter(item => item !== id));
      setClosing(current => current.filter(item => item !== id));
      delete timers.current[id];
    }, prefs.reduced ? 0 : 175);
  };
  const reset = () => {
    Object.values(timers.current).forEach(timer => window.clearTimeout(timer));
    timers.current = {};
    setClosing([]);
    setWindows({about: initialWindow()});
    setStack(['about']);
    select(undefined);
    setMenu(false);
  };
  const [projectId, setProjectId] = useState(projects[0].id);
  const [demoId, setDemoId] = useState(projects.find(project => project.video)?.id ?? '');
  const project = projects.find(item => item.id === projectId) ?? projects[0];
  const details = (id: string) => {setProjectId(id); open('project');};
  const watch = (id: string) => {setDemoId(id); open('film');};
  const visible = (id: WindowId) => Boolean(windows[id] && !windows[id]?.minimized && !closing.includes(id) && (!mobile || active === id));
  const content = {
    about: <About open={open}/>, finder: <Finder details={details} watch={watch} reduced={prefs.reduced} visible={visible('finder')}/>, project: <ProjectDetails key={projectId} project={project} watch={watch} reduced={prefs.reduced} visible={visible('project')}/>, code: <Code/>, figma: <Figma/>,
    github: <GitHub/>, notion: <Notion details={details}/>, film: <Film id={demoId} select={setDemoId} visible={visible('film')}/>, preview: <Preview/>, mail: <Mail/>,
    settings: <Settings preferences={prefs} update={setPrefs} reset={reset}/>,
  };
  return <div className={'desktop ' + (prefs.dark ? 'dark ' : '') + (prefs.reduced ? 'reduce' : '')} onKeyDown={event => {if (event.key === 'Escape') setMenu(false);}}>
    <Wallpaper kind={prefs.wallpaper} clouds={prefs.clouds && !prefs.reduced}/>
    <header className="menubar">
      <button className="brand" aria-expanded={menu} aria-controls="os-menu" onClick={() => setMenu(!menu)}><Icon name="home"/>{portfolioName}</button>
      <nav aria-label="Desktop menu"><button onClick={() => open('finder')}>File</button><button onClick={() => open('settings')}>View</button></nav>
      <Clock/>
      {menu && <div className="dropdown" id="os-menu"><button onClick={() => open('about')}>About Me</button><button onClick={() => open('settings')}>System Settings</button><button onClick={reset}>Reset desktop layout</button></div>}
    </header>
    <div className="desktop-shortcuts" aria-label="Desktop shortcuts">{shortcuts.map(shortcut => <button key={shortcut.id} className={selected === shortcut.id ? 'selected' : ''} onClick={() => {select(shortcut.id); open(shortcut.id);}}><Icon name={shortcut.icon}/><span>{shortcut.text}</span></button>)}</div>
    <div className="window-area" ref={areaRef}>{area.width > 0 && area.height > 0 && ([...appIds, 'project'] as const).map(id => {
      const state = windows[id];
      if (!state) return null;
      return <AppWindow key={id} id={id} title={id === 'project' ? project.name : undefined} state={state} area={area} mobile={mobile} active={id === active} reduced={prefs.reduced}
        order={stack.indexOf(id) + 1} closing={closing.includes(id)} focus={() => focus(id)} close={() => close(id)}
        minimize={() => update(id, {minimized: true})} maximize={() => update(id, {maximized: !state.maximized})}
        change={rect => update(id, {rect})}>{content[id]}</AppWindow>;
    })}</div>
    <nav className="dock" aria-label="Applications">{appIds.map(id => <button key={id} className={windows[id]?.minimized ? 'minimized' : windows[id] ? 'running' : ''}
      aria-label={appNames[id] + (windows[id]?.minimized ? ' (minimized)' : '')} aria-current={id === active ? 'true' : undefined} onClick={() => open(id)}>
      <Icon name={id}/><span className="dock-tooltip" aria-hidden="true">{appNames[id]}</span><i aria-hidden="true"/>
    </button>)}
      {windows.project?.minimized && <button className="minimized" aria-label={project.name + ' (minimized)'} onClick={() => open('project')}><Icon name="document"/><span className="dock-tooltip" aria-hidden="true">{project.name}</span><i aria-hidden="true"/></button>}
    </nav>
  </div>;
}

createRoot(document.getElementById('root')!).render(<Desktop/>);
