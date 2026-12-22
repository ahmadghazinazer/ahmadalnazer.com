import { ArrowUpRight, BrainCircuit, ChevronDown, Cloud, Code2, Cpu, Database } from 'lucide-react';
import { personalInfo } from '../data/knowledgeBase';
import { additionalSkillGroups, skillFocusGroups } from '../data/skillsFocus';
import './skills.css';

const icons = { agents: BrainCircuit, data: Database, inference: Cpu, infrastructure: Cloud, engineering: Code2 };
const coreSkills = new Set(personalInfo.focusStack);

function SkillTags({ skills }) {
    return <ul className="tag-list skill-focus-tags">{skills.map(skill => (
        <li className={`tag${coreSkills.has(skill) ? ' skill-emphasis' : ''}`} key={skill}>{skill}</li>
    ))}</ul>;
}

export default function Skills() {
    return (
        <section id="skills" className="site-section skills-section">
            <div className="site-container">
                <div className="section-header-row">
                    <div>
                        <p className="eyebrow">Skills / 03</p>
                        <h2 className="section-heading">Skills</h2>
                    </div>
                    <p className="section-intro">LLMs, multi-agent orchestration, evaluated RAG, and vLLM inference across AWS, Oracle OCI, and private GPU infrastructure, supported by production data and backend engineering.</p>
                </div>
                <div className="skill-focus-grid">
                    {skillFocusGroups.map((group, index) => {
                        const Icon = icons[group.icon];
                        return (
                            <article className={`skill-focus-card${group.skillSets ? ' skill-focus-wide' : ''}`} key={group.title}>
                                <div className="skill-focus-heading">
                                    <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
                                    <h3>{group.title}</h3>
                                    <span aria-hidden="true">0{index + 1}</span>
                                </div>
                                <p className="skill-focus-description">{group.description}</p>
                                {group.skillSets ? (
                                    <div className="skill-focus-sets">{group.skillSets.map(set => (
                                        <div key={set.title}>
                                            <h4>{set.title}</h4>
                                            <SkillTags skills={set.skills} />
                                        </div>
                                    ))}</div>
                                ) : <SkillTags skills={group.skills} />}
                                <a href={group.link} className="text-link skill-focus-link">{group.linkLabel}<ArrowUpRight size={15} aria-hidden="true" /></a>
                            </article>
                        );
                    })}
                </div>
                <details className="compact-details extended-skills">
                    <summary>More tools & engineering capabilities <ChevronDown size={16} aria-hidden="true" /></summary>
                    <div className="full-skills-grid">{additionalSkillGroups.map(category => (
                        <div key={category.title}>
                            <h3>{category.title}</h3>
                            <ul className="tag-list">{category.skills.map(skill => <li className="tag" key={skill.name}>{skill.name}</li>)}</ul>
                        </div>
                    ))}</div>
                </details>
            </div>
        </section>
    );
}
