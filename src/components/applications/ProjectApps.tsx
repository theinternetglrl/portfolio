import {useEffect, useRef, useState} from 'react';
import {useReducedMotion} from 'framer-motion';
import {projects, type Project} from '../../data/projects';
import {Icon} from '../desktop/icons';
import {Empty, External, Image} from './Apps';

export type OpenProject = (id: string) => void;

function ProjectMedia({project, watch, reduced}: {project: Project; watch: OpenProject; reduced: boolean}) {
  const video = useRef<HTMLVideoElement>(null);
  const [hover, setHover] = useState(false);
  const [failedSources, setFailedSources] = useState<string[]>([]);
  const systemReduced = useReducedMotion();
  const source = [project.preview, project.video].find(url => url && !failedSources.includes(url));
  const playing = Boolean(source && hover && !reduced && !systemReduced);
  useEffect(() => {
    const player = video.current;
    if (!player || !playing) return;
    void player.play().catch(() => {});
    return () => player.pause();
  }, [playing, source]);
  if (!source && !project.cover) return null;
  const activate = () => watch(project.id);
  return <div className="project-media" onPointerEnter={event => {if (event.pointerType === 'mouse') setHover(true);}} onPointerLeave={() => setHover(false)}>
    {project.cover && <Image src={project.cover} alt={project.name + ' preview frame'}/>}
    {playing && source && <video key={source} ref={video} muted playsInline preload="none" src={source} poster={project.cover}
      onError={() => setFailedSources(current => [...current, source])} onTimeUpdate={event => {if (event.currentTarget.currentTime >= 7) event.currentTarget.pause();}} aria-hidden="true"/>}
    {project.video && <button className="poster-play" onClick={activate} aria-label={'Play ' + project.name + ' demo'}>▶</button>}
  </div>;
}

function ProjectActions({project, watch}: {project: Project; watch: OpenProject}) {
  return <div className="actions project-actions">
    {project.video && <button onClick={() => watch(project.id)}>Watch Demo</button>}
    {project.website && <External url={project.website}>Visit Website</External>}
    {project.repository && <External url={project.repository}>Repository</External>}
  </div>;
}

const sections = [{id: 'all', title: 'My Projects'}, {id: 'featured', title: 'Featured Projects'}, {id: 'other', title: 'Other Contributions'}] as const;

export function Finder({details, watch, reduced}: {details: OpenProject; watch: OpenProject; reduced: boolean}) {
  const [section, setSection] = useState<typeof sections[number]['id']>('all');
  const [grid, setGrid] = useState(true);
  return <div className="workspace finder-workspace">
    <aside className="sidebar"><h3>Locations</h3>{sections.map(item => <button key={item.id} aria-pressed={item.id === section} onClick={() => setSection(item.id)}><Icon name="folder"/>{item.title}</button>)}</aside>
    <div className="pane">
      <div className="toolbar breadcrumbs"><button onClick={() => setSection('all')}>My Projects</button>{section !== 'all' && <span>/ {sections.find(item => item.id === section)?.title}</span>}
        <div className="toolbar-end"><button aria-pressed={grid} aria-label="Grid view" onClick={() => setGrid(true)}>⊞</button><button aria-pressed={!grid} aria-label="List view" onClick={() => setGrid(false)}>☰</button></div>
      </div>
      {sections.slice(1).filter(item => section === 'all' || item.id === section).map(item => <section className="project-section" key={item.id}><h2>{item.title}</h2>
        <div className={'project-cards ' + (grid && item.id === 'featured' ? 'project-grid' : '')}>{projects.filter(project => project.group === item.id).map(project => <article className={'project-card ' + (!grid ? 'project-row ' : '') + (item.id === 'other' ? 'contribution-card' : '')} key={project.id}>
          <ProjectMedia project={project} watch={watch} reduced={reduced}/>
          <div className="project-card-copy"><h3><button className="project-title-button" onClick={() => details(project.id)}>{project.name}</button></h3>
            <p className="muted">{project.category}</p>{project.status && <span className="status">{project.status}</span>}
            {item.id === 'other' && <p>{project.description}</p>}
            <ProjectActions project={project} watch={watch}/>
          </div>
        </article>)}</div>
      </section>)}
    </div>
  </div>;
}

export function ProjectDetails({project, watch, reduced}: {project: Project; watch: OpenProject; reduced: boolean}) {
  return <div className="content project-detail">
    <h2>{project.title}</h2><p className="muted">{project.category}</p>
    {project.status && <span className="status">{project.status}</span>}
    <p>{project.description}</p>
    <ProjectMedia key={project.id} project={project} watch={watch} reduced={reduced}/>
    <ProjectActions project={project} watch={watch}/>
    {project.availability && <p className="muted">{project.availability}</p>}
    {project.contribution?.length ? <><h3>My Contribution</h3><ul>{project.contribution.map(item => <li key={item}>{item}</li>)}</ul></> : null}
    {project.features?.length ? <><h3>Key Features</h3><ul>{project.features.map(item => <li key={item}>{item}</li>)}</ul></> : null}
    {project.technologies?.length ? <><h3>Technology Stack</h3><div className="project-tech">{project.technologies.map(item => <span key={item} className="status">{item}</span>)}</div></> : null}
    {project.screenshots?.length ? <><h3>Screenshots</h3>{project.screenshots.map((src, index) => <Image className="project-image" src={src} alt={project.name + ' screenshot ' + (index + 1)} key={src}/>)}</> : null}
  </div>;
}

function Walkthrough({project, visible}: {project: Project; visible: boolean}) {
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const player = video.current;
    if (!visible) player?.pause();
    return () => player?.pause();
  }, [visible]);
  return failed ? <Empty icon="film" title={project.name}>The walkthrough could not be loaded.</Empty> :
    <div className="content film"><video ref={video} aria-label={project.name + ' walkthrough'} controls playsInline preload="metadata" poster={project.cover} src={project.video} onError={() => setFailed(true)}/>
      <h2>{project.name}</h2><p>{project.description}</p></div>;
}

export function Film({id, select, visible}: {id: string; select: OpenProject; visible: boolean}) {
  const demos = projects.filter(project => project.video);
  const selected = demos.find(project => project.id === id);
  if (!selected) return <Empty icon="film" title="Project Walkthroughs">Walkthroughs will appear here when available.</Empty>;
  return <><div className="toolbar"><label className="film-select">Project walkthrough <select value={id} onChange={event => select(event.target.value)}>{demos.map(project => <option key={project.id} value={project.id}>{project.name}</option>)}</select></label></div>
    <Walkthrough key={id} project={selected} visible={visible}/></>;
}
