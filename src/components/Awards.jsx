import { ArrowUpRight } from 'lucide-react';
import { certificationsData } from '../data/knowledgeBase';

const credentialDate = new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
});

export default function Awards() {
    return (
        <section id="awards" className="site-section credentials-section">
            <div className="site-container">
                <div className="section-header-row">
                    <div>
                        <p className="eyebrow">Certifications / 05</p>
                        <h2 className="section-heading">Certifications</h2>
                    </div>
                    <p className="section-intro">Professional certifications in generative AI, machine learning, cloud architecture, and information security.</p>
                </div>
                <div className="credentials-grid">
                    {certificationsData.map(certification => (
                        <a
                            href={certification.link}
                            key={certification.title}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`credential${certification.featured ? ' credential-featured' : ''}`}
                        >
                            <img src={certification.badgePic} alt={`${certification.title} badge`} width="80" height="80" loading="lazy" />
                            <div className="credential-content">
                                <p>{certification.issuer}{!certification.issuedOn && ` · ${certification.year}`}{certification.level && ` · ${certification.level}`}</p>
                                <h3>{certification.title.replace(' Certification', '')}</h3>
                                {certification.issuedOn && certification.expiresOn && (
                                    <p>
                                        Issued <time dateTime={certification.issuedOn}>{credentialDate.format(new Date(certification.issuedOn))}</time>
                                        {' · '}
                                        Expires <time dateTime={certification.expiresOn}>{credentialDate.format(new Date(certification.expiresOn))}</time>
                                    </p>
                                )}
                                {certification.featured && (
                                    <>
                                        <p className="credential-description">{certification.description}</p>
                                        <ul className="tag-list" aria-label={`${certification.title} focus areas`}>
                                            {(certification.featuredSkills || certification.skills.slice(0, 3)).map(skill => <li className="tag" key={skill}>{skill}</li>)}
                                        </ul>
                                    </>
                                )}
                                <span>Verify credential <ArrowUpRight size={13} aria-hidden="true" /></span>
                            </div>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}
