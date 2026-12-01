import { lazy, Suspense, useState } from 'react';
import type { ImgHTMLAttributes } from 'react';
import { profile, resume } from '../../data/profile';
import { personalDesigns, projects } from '../../data/projects';
import { experience } from '../../data/experience';
import { skillFiles } from '../../data/skills';
import { links, repositories } from '../../data/links';
import { Icon, type AppId } from '../desktop/icons';
const PdfViewer = lazy(() => import('./PdfViewer').then(module => ({default: module.PdfViewer})));

export type OpenApp = (id: AppId) => void;
export function Image({src, alt, ...props}: ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState<string>();
  return !src || failed === src ? <span className="media-fallback">{alt} unavailable</span> :
    <img {...props} src={src} alt={alt} onError={() => setFailed(src)} />;
}
export function Empty({ icon, title, children }: {icon: AppId; title: string; children: React.ReactNode}) {
  return <div className="empty"><Icon name={icon}/><h2>{title}</h2><p>{children}</p></div>;
}
export function About({open}: {open: OpenApp}) {
  return <div className="about">
    <aside className="profile"><figure><Image src={profile.photo} alt="Portrait of Hassna"/><figcaption>{profile.location}</figcaption></figure>
      <div className="education"><span className="education-icon"><Icon name="document"/></span><div><strong>{profile.degree}</strong><small>{profile.education}</small><small>{profile.gpa}</small></div></div>
    </aside>
    <article><h1>Hi, I’m Hassna!</h1><p className="profile-name">{profile.name}</p><p className="tagline">{profile.tagline}</p>
      {profile.introduction.map(line => <p key={line}>{line}</p>)}

      <div className="actions"><button className="primary" onClick={() => open('finder')}><Icon name="folder"/>Explore My Work</button><button onClick={() => open('preview')}><Icon name="document"/>View Resume</button><button onClick={() => open('mail')}><Icon name="mail"/>Contact Me</button></div>
    </article>
  </div>;
}
type SkillFile = keyof typeof skillFiles;
export function Code() {
  const [file, setFile] = useState<SkillFile>('README.md');
  const [tabs, setTabs] = useState<SkillFile[]>(['README.md']);
  return <div className="editor"><div className="workspace">
    <aside className="sidebar"><h3>Explorer</h3>{(Object.keys(skillFiles) as SkillFile[]).map(name => <button key={name} aria-pressed={file === name} onClick={() => {setFile(name); setTabs(current => current.includes(name) ? current : [...current, name]);}}>{name}</button>)}</aside>
    <main className="pane"><div className="toolbar tabs">{tabs.map(name => <button key={name} aria-pressed={file === name} onClick={() => setFile(name)}>{name}</button>)}</div>
      <div className="source">{skillFiles[file].split('\n').map((line, index) => <div className="code-line" key={index}><span aria-hidden="true">{index + 1}</span><code>{line.split(/("[^"]*"|\bconst\b|^# .*)/g).map((token, i) => <b className={i % 2 ? (token.startsWith('"') ? 'string' : 'keyword') : ''} key={i}>{token}</b>)}</code></div>)}</div>
    </main>
    </div><div className="editor-status"><span>{file}</span><span>{file.split('.').at(-1) === 'md' ? 'Markdown' : file.endsWith('.ts') ? 'TypeScript' : 'JSON'} · UTF-8</span></div></div>;
}
const designPages = [...projects.filter(item => item.group === 'featured' || item.designs?.length), {name: 'Personal & Creative', designs: personalDesigns, category: 'Personal and creative projects'}];
export function Figma() {
  const [page, setPage] = useState(0);
  const [asset, setAsset] = useState(0);
  const [zoom, setZoom] = useState(100);
  const selected = designPages[page];
  const designs = selected.designs ?? [];
  return <div className="workspace studio"><aside className="sidebar"><h3>Layers</h3>{designPages.map((item, index) => <button key={item.name} aria-pressed={page === index} onClick={() => {setPage(index); setAsset(0); setZoom(100);}}>{item.name}</button>)}
    {designs.map((src, index) => <button className="thumbnail" key={src} aria-label={'Preview design ' + (index + 1)} aria-pressed={asset === index} onClick={() => setAsset(index)}><Image src={src} alt={'Design ' + (index + 1)}/></button>)}</aside>
    <main className="pane"><div className="toolbar"><strong>Design Studio</strong>{designs.length > 0 && <div className="toolbar-end"><Zoom value={zoom} set={setZoom}/></div>}</div>
      <div className="design-canvas">{designs[asset] ? <Image key={designs[asset]} src={designs[asset]} alt={selected.name + ' design'} style={{width: zoom + '%'}} /> : <Empty icon="figma" title={selected.name}>Design previews will appear here when available.</Empty>}</div>
      <div className="design-info"><strong>{selected.name}</strong><span>{selected.category}</span></div>
    </main></div>;
}
export function External({url, children}: {url: string; children: React.ReactNode}) {
  return <a href={url} target="_blank" rel="noreferrer">{children}</a>;
}
export function GitHub() {
  return <div className="content github"><header><Image src={profile.photo} alt="Portrait of Hassna"/><div><h2>{profile.name}</h2><p>{profile.tagline}</p>{links.github && <External url={links.github}>GitHub profile</External>}</div></header>
    <h3>Repositories</h3>{repositories.length ? repositories.map(repo => <article className="repo" key={repo.name}><h4>{repo.url ? <External url={repo.url}>{repo.name}</External> : repo.name}</h4><p>{repo.description}</p>{repo.technologies?.map(tech => <span className="status" key={tech}>{tech}</span>)}</article>) : <p className="muted">Repository links will appear here when available.</p>}
  </div>;
}
export function Notion({details}: {details: (id: string) => void}) {
  const [page, setPage] = useState('overview');
  return <div className="workspace notion-workspace">
    <aside className="sidebar"><h3>Beyond the Code</h3><button aria-pressed={page === 'overview'} onClick={() => setPage('overview')}>Overview</button>
      {experience.map(item => <button key={item.id} aria-pressed={page === item.id} onClick={() => setPage(item.id)}>{item.name}</button>)}</aside>
    <div className="pane content"><h2>Volunteer Experience</h2>
      {experience.filter(item => page === 'overview' || page === item.id).map(item => <section className="organization" key={item.id}>
        <h3>{item.name}</h3><div className="timeline">{item.roles.map(role => <article key={role.title}>
          <strong>{role.title}</strong>{role.dates && <div className="muted">{role.dates}</div>}
          <ul>{role.bullets.map(bullet => <li key={bullet}>{bullet}</li>)}</ul>
        </article>)}</div>
        <div className="actions">{projects.filter(project => project.experience === item.id).map(project => <button key={project.id} onClick={() => details(project.id)}>{project.name}</button>)}
          {item.assets?.map(asset => <External key={asset.url} url={asset.url}>{asset.label}</External>)}</div>
      </section>)}
    </div>
  </div>;
}

export function Zoom({value, set}: {value: number; set: (value: number) => void}) {
  return <><button aria-label="Zoom out" disabled={value <= 50} onClick={() => set(value - 25)}>−</button><span>{value}%</span><button aria-label="Zoom in" disabled={value >= 200} onClick={() => set(value + 25)}>+</button></>;
}
export function Preview() {
  return resume ? <Suspense fallback={<Empty icon="preview" title="Resume.pdf">Loading PDF...</Empty>}><PdfViewer url={resume}/></Suspense> : <Empty icon="preview" title="Resume.pdf">The resume will appear here when it’s available.</Empty>;
}
export {Mail} from './Mail';
