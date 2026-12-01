import { lazy, Suspense, useState } from 'react';
import type { ImgHTMLAttributes } from 'react';
import { profile, resume } from '../../data/profile';
import { projects } from '../../data/projects';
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
  const [explorerOpen, setExplorerOpen] = useState(true);
  return <div className="editor">
    <div className="editor-explorer-toggle"><button aria-expanded={explorerOpen} aria-controls="skills-explorer" onClick={() => setExplorerOpen(!explorerOpen)}>Explorer</button></div>
    <div className="workspace editor-workspace" data-explorer-open={explorerOpen}>
      <aside className="sidebar" id="skills-explorer" aria-label="Explorer">
        <h3>Explorer</h3>
        {(Object.keys(skillFiles) as SkillFile[]).map(name => <button key={name} aria-pressed={file === name} onClick={() => setFile(name)}>{name}</button>)}
      </aside>
      <main className="pane" key={file}>
      <div className="source">{skillFiles[file].split('\n').map((line, index) => <div className="code-line" key={index}><span aria-hidden="true">{index + 1}</span><code>{line.split(/("[^"]*"|\bconst\b|^# .*)/g).map((token, i) => <b className={i % 2 ? (token.startsWith('"') ? 'string' : 'keyword') : ''} key={i}>{token}</b>)}</code></div>)}</div>
    </main>
    </div><div className="editor-status"><span>{file}</span><span>{file.split('.').at(-1) === 'md' ? 'Markdown' : file.endsWith('.ts') ? 'TypeScript' : 'JSON'} · UTF-8</span></div></div>;
}
export function Figma() {
  return <div className="design-canvas">
    <Empty icon="figma" title="Something creative is in the works.">My design collection is coming soon. Stay tuned!</Empty>
  </div>;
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
