import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { projectsData } from '../data/knowledgeBase';
import ProjectGallery from './ProjectGallery';
import './projects.css';
const slug = title => 'project-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
function ProjectCard({ project, index }) {
    const story = project.story;
    return <article className="project-card" id={slug(project.title)}>
        <div className="project-card-heading"><div className="project-meta"><span>{project.platform ? 'Enterprise application' : project.category}</span><span>0{index + 1}</span></div>
            <h3><a href={'#' + slug(project.title)}>{project.title}<ArrowUpRight size={19} aria-hidden="true" /></a></h3>
            <p className="project-purpose">{story?.purpose || project.subtitle}</p>
        </div>
        <ProjectGallery title={project.title} screenshots={project.screenshots} />
        <div className="project-card-body">{project.signal && <p className="project-signal">{project.signal}</p>}<p className="project-description">{project.description}</p>
            {story && <p className="project-contribution"><span>My contribution</span>{story.contribution}</p>}
            {!story && <p className="project-contribution"><span>Engineering focus</span>{project.title === 'Neon AI Solutions' ? 'Document extraction, structured AI outputs, interactive analytics, and PDF and spreadsheet processing.' : 'Contextual AI assistance, transactional booking, checkout, and asynchronous communications.'}</p>}
            <ul className="tag-list" aria-label={`${project.title} core technologies`}>{project.technologies.slice(0,4).map(t => <li className="tag" key={t}>{t}</li>)}</ul>
            <details className="project-details"><summary>Explore the engineering <ChevronDown size={16} aria-hidden="true" /></summary><div className="project-details-content">
                <h4>What the system does</h4><ul>{project.highlights.map(h => <li key={h}>{h}</li>)}</ul>
                {project.flow && <ol className="project-flow" aria-label="System workflow">{project.flow.map((s,i)=><li key={s}><span>0{i+1}</span>{s}</li>)}</ol>}
                <h4>Design & architecture</h4><p>{project.detail}</p>{project.architecture && <div className="architecture-layers">{project.architecture.map(layer => <div key={layer.title}><h5>{layer.title}</h5><p>{layer.description}</p></div>)}</div>}<h4>Tradeoffs & limits</h4><p>{project.tradeoff}</p>
                <h4>Full stack</h4><ul className="tag-list">{project.technologies.map(t=><li className="tag" key={t}>{t}</li>)}</ul>
            </div></details>
            <div className="project-bottom">{project.link ? <a href={project.link} target="_blank" rel="noopener noreferrer" className="text-link">Visit {project.title === 'Neon AI Solutions' ? 'Neon AI' : 'TEDxAmman'} <ArrowUpRight size={16} aria-hidden="true" /></a> : <span>Bank al Etihad · Internal application</span>}<a href={'#'+slug(project.title)} className="project-permalink" aria-label={`Direct link to ${project.title}`}>#</a></div>
        </div>
    </article>;
}
export default function Projects() {
    const platform = projectsData.filter(p=>p.platform), other = projectsData.filter(p=>!p.platform);
    return <section id="projects" className="site-section projects-section"><div className="site-container">
        <div className="section-header-row"><div><p className="eyebrow">Recent Projects / 01</p><h2 className="section-heading">Recent Projects</h2></div><p className="section-intro">Enterprise assistants, specialized agents, neural code-security analysis, fraud-risk models, and the technology behind TEDxAmman.</p></div>
        <div className="platform-intro"><div><span className="eyebrow">Bank al Etihad</span><h3>The Etihadi Intelligence Platform</h3><p>Four connected applications spanning Etihadi Atlas (the bank’s private generative AI), nine-subagent orchestration, graph-based code security, and explainable fraud-risk analytics. Built around private inference and traceable evidence.</p></div><a href="#experience" className="text-link">My work at the bank <ArrowUpRight size={17} aria-hidden="true" /></a></div>
        <div className="project-grid">{platform.map((p,i)=><ProjectCard key={p.title} project={p} index={i} />)}</div>
        <article id="project-voice-ai" className="voice-project">
            <div>
                <span className="eyebrow">Bank al Etihad · In development</span>
                <h3>Bilingual voice agents & animated AI avatars</h3>
                <p>I’m building voice agents and animated avatars that listen, reason, and answer aloud in Arabic and English, and appear on video. Speech recognition turns a spoken question into text, an LLM reasons through the response, and speech synthesis gives each character its voice in real time.</p>
            </div>
        </article>
        <div className="project-group-title"><h3>Beyond the enterprise</h3><p>Document intelligence and technology for real-world events.</p></div>
        <div className="project-grid">{other.map((p,i)=><ProjectCard key={p.title} project={p} index={i+platform.length} />)}</div>
        <div className="work-contact"><p>Building something that needs thoughtful AI engineering?</p><a className="text-link" href="#contact">Let’s discuss it <ArrowUpRight size={17} aria-hidden="true" /></a></div>
    </div></section>;
}
