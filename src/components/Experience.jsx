import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { experienceData } from '../data/knowledgeBase';

export default function Experience() {
    return (
        <section id="experience" className="site-section">
            <div className="site-container">
                <div className="section-header-row">
                    <div>
                        <p className="eyebrow">Work Experience / 04</p>
                        <h2 className="section-heading">Work Experience</h2>
                    </div>
                    <p className="section-intro">Enterprise AI across multimodal search, multi-agent systems, evaluated retrieval, fraud-risk analytics, and private and cloud inference.</p>
                </div>
                <div className="experience-list">
                    {experienceData.map((experience, index) => (
                        <article className="experience-item" key={experience.company} id={index === 0 ? 'experience-bank-al-etihad' : undefined}>
                            <div className="experience-meta">
                                <div className="experience-brand" style={experience.logoBackground ? { background: experience.logoBackground, borderColor: experience.logoBackground } : undefined}><img src={experience.logo} alt={`${experience.company} logo`} width="200" height="104" loading="lazy" /></div>
                                <div className="experience-date">
                                    <span>{experience.period}</span>
                                    <span>{experience.location}</span>
                                    {index === 0 && <span className="current-label">Current role</span>}
                                </div>
                            </div>
                            <div className="experience-body">
                                <div className="experience-company">
                                    <h3>{experience.company}</h3>
                                </div>
                                <h4>{experience.title}</h4>
                                {experience.previousRole && <p className="previous-role">Previously · {experience.previousRole}</p>}
                                <p>{experience.description}</p>
                                {experience.deliveryHighlights ? (
                                    <ul className="delivery-highlights" aria-label="Selected machine learning engineering contributions">
                                        {experience.deliveryHighlights.map(item => (
                                            <li key={item.title}>
                                                <h5>{item.title}</h5>
                                                {item.projectLink && !item.keepDescription
                                                    ? <a href={item.projectLink} className="text-link">See it in Projects <ArrowUpRight size={15} aria-hidden="true" /></a>
                                                    : <><p>{item.description}</p>{item.projectLink && <a href={item.projectLink} className="text-link">See it in Projects <ArrowUpRight size={15} aria-hidden="true" /></a>}</>}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <ul className="experience-highlights">
                                        {experience.highlights.slice(0, 2).map(highlight => <li key={highlight}>{highlight}</li>)}
                                    </ul>
                                )}
                                <details className="compact-details">
                                    <summary>{experience.deliveryHighlights ? 'More enterprise AI work & technologies' : 'More about this role'} <ChevronDown size={15} aria-hidden="true" /></summary>
                                    <ul className="experience-highlights">
                                        {experience.highlights.slice(experience.deliveryHighlights ? 0 : 2).map(highlight => <li key={highlight}>{highlight}</li>)}
                                    </ul>
                                    <ul className="tag-list" aria-label={`${experience.company} technologies`}>
                                        {experience.technologies.map(technology => <li className="tag" key={technology}>{technology}</li>)}
                                    </ul>
                                </details>
                                {index === 0 && <a href="#projects" className="text-link">Explore the Etihadi applications <ArrowUpRight size={15} aria-hidden="true" /></a>}
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
