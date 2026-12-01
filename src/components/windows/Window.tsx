import {motion, useReducedMotion} from 'framer-motion';
import {Rnd} from 'react-rnd';
import type {ReactNode} from 'react';
import {Icon, type AppId} from '../desktop/icons';

export interface Size {width: number; height: number}
export interface Rect extends Size {x: number; y: number}
export interface WindowState {rect?: Rect; maximized: boolean; minimized: boolean}
export type WindowId = AppId | 'project';
export const titles: Record<WindowId, string> = {
  about: 'About Me.txt', finder: 'My Projects', project: 'Project Details', code: 'Visual Studio Code', figma: 'Design Studio', github: 'GitHub', notion: 'Beyond the Code', film: 'QuickTime Player', preview: 'Preview', mail: 'Mail', settings: 'System Settings',
};
const defaultSizes: Record<WindowId, [number, number]> = {
  about: [854, 506], finder: [820, 558], project: [735, 545], code: [760, 478], figma: [766, 488], github: [650, 462], notion: [710, 489], film: [650, 458], preview: [665, 510], mail: [570, 450], settings: [510, 420],
};
function defaultRect(id: WindowId, area: Size) {
  const [idealWidth, idealHeight] = defaultSizes[id];
  const width = Math.min(idealWidth, Math.max(1, area.width - 24));
  const height = Math.min(idealHeight, Math.max(1, area.height - 18));
  return {width, height, x: Math.round((area.width - width) / 2) + (id === 'about' ? 0 : 28), y: Math.round((area.height - height) / 2) + (id === 'about' ? 0 : 18)};
}
function within(rect: Rect, area: Size): Rect {
  const width = Math.min(rect.width, area.width);
  const height = Math.min(rect.height, area.height);
  return {width, height, x: Math.max(0, Math.min(area.width - width, rect.x)), y: Math.max(0, Math.min(area.height - height, rect.y))};
}
interface Props {
  id: WindowId; state: WindowState; area: Size; mobile: boolean; reduced: boolean; active: boolean; order: number;
  focus: () => void; close: () => void; minimize: () => void; maximize: () => void;
  change: (rect: Rect) => void; children: ReactNode; closing: boolean; title?: string;
}
export function AppWindow({id, state, area, mobile, reduced, active, order, focus, close, minimize, maximize, change, children, closing, title = titles[id]}: Props) {
  const systemReduced = useReducedMotion();
  const fixed = mobile || state.maximized;
  const rect = fixed ? {x: 0, y: 0, ...area} : within(state.rect ?? defaultRect(id, area), area);
  const hidden = state.minimized || closing;
  return <Rnd
    bounds="parent" position={{x: rect.x, y: rect.y}} size={{width: rect.width, height: rect.height}}
    className="window-position" style={{zIndex: order, pointerEvents: hidden ? 'none' : undefined, visibility: hidden ? undefined : 'visible'}}
    dragHandleClassName="titlebar" cancel=".traffic" disableDragging={fixed}
    enableResizing={!fixed && !hidden} minWidth={Math.min(420, area.width)} minHeight={Math.min(280, area.height)}
    onDragStart={focus} onResizeStart={() => {focus();}}
    onDragStop={(_, point) => change({...rect, x: point.x, y: point.y})}
    onResizeStop={(_, __, element, ___, position) => change(within({...position, width: element.offsetWidth, height: element.offsetHeight}, area))}
  >
    <motion.section
      className={'window ' + (active ? 'focused' : '')} aria-label={title} role="region"
      onPointerDown={focus} onFocus={focus} inert={hidden || (mobile && !active)} aria-hidden={hidden || (mobile && !active)}
      initial={{opacity: 0, scale: 0.97, y: 8}}
      animate={{opacity: hidden ? 0 : 1, scale: hidden ? 0.96 : 1, y: hidden ? 18 : 0}}
      transition={{duration: reduced || systemReduced ? 0 : 0.16}}
    >
      <header className="titlebar" onDoubleClick={mobile ? undefined : maximize}>
        <div className="traffic" onDoubleClick={event => event.stopPropagation()}>
          <button className="close" aria-label="Close window" title="Close" onClick={close}>×</button>
          <button className="minimize" aria-label="Minimize window" title="Minimize" onClick={minimize}>−</button>
          {!mobile && <button className="maximize" aria-label={state.maximized ? 'Restore window size' : 'Maximize window'} title={state.maximized ? 'Restore size' : 'Maximize'} onClick={maximize}>{state.maximized ? '▫' : '+'}</button>}
        </div>
        <div className="window-title"><Icon name={id === 'about' ? 'document' : id === 'finder' || id === 'project' ? 'folder' : id}/>{title}</div>
      </header>
      <div key={title} className={'window-body app-' + id}>{children}</div>
    </motion.section>
  </Rnd>;
}
