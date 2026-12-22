import { ArrowUpRight, Globe2 } from 'lucide-react';
import { leadershipData, personalInfo } from '../data/knowledgeBase';

export default function Leadership() {
    const ted = leadershipData.tedxAmman;
    const search = ted.globalIdeaSearch;
    return (
        <section id="leadership" className="site-section leadership-section">
            <div className="site-container">
                <div className="section-header-row">
                    <div><p className="eyebrow">Leadership / 07</p><h2 className="section-heading">Leadership</h2></div>
                    <p className="section-intro">Co-founder and Managing Director of TEDxAmman, TEDx licensee, and organizer of technology competitions and TED Global Idea Search Amman.</p>
                </div>
                <article className="leadership-feature">
                    <div className="leadership-story">
                        <p className="eyebrow">{ted.role}</p>
                        <h3>TED<span>x</span>Amman</h3>
                        <p className="leadership-distinction">{ted.distinction}</p>
                        <p className="leadership-theme">The Power of Why · 2025</p>
                        <p>{ted.description}</p>
                        <p className="leadership-patronage">Under the Royal Patronage of HRH Princess Sumaya bint El Hassan.</p>
                        <div className="leadership-links">
                            <a className="text-link" href={ted.proofLink} target="_blank" rel="noopener noreferrer">Explore the conference <ArrowUpRight size={16} aria-hidden="true" /></a>
                            <a className="text-link" href={personalInfo.socialLinks.tedProfile} target="_blank" rel="noopener noreferrer">My TED profile <ArrowUpRight size={16} aria-hidden="true" /></a>
                        </div>
                    </div>
                    <div className="leadership-stat">
                        <span>4,000<span>+</span></span>
                        <p>Attendees at the<br />Roman Theatre, Amman</p>
                        <div>4 October 2025</div>
                        <a href={ted.proofLink} target="_blank" rel="noopener noreferrer">Conference archive <ArrowUpRight size={14} aria-hidden="true" /></a>
                    </div>
                </article>
                <div className="regional-leadership">
                    <p className="eyebrow">TEDx licences & event leadership</p>
                    <h3>{ted.regionalLeadership.title}</h3>
                    <p>{ted.regionalLeadership.description}</p>
                    <p>{leadershipData.tedJourneyData.invitationSummary}</p>
                </div>
                <div className="global-search">
                    <Globe2 size={26} strokeWidth={1.5} aria-hidden="true" />
                    <div>
                        <p className="eyebrow">A local stage. A global connection.</p>
                        <h3>{search.title}</h3>
                        <p>{search.description}</p><p>{search.outcome}</p>
                        <a href={search.links[0].url} className="text-link" target="_blank" rel="noopener noreferrer">Explore the TED initiative <ArrowUpRight size={15} aria-hidden="true" /></a>
                    </div>
                    <div className="search-stats"><div><strong>9</strong><span>partner communities</span></div><div><strong>6</strong><span>continents</span></div></div>
                </div>
                <div className="organizing-section">
                    <h3>Technology competitions & community leadership</h3>
                    <div className="organizing-grid">{leadershipData.organizingHighlights.map(item => (
                        <article key={item.title}><p className="eyebrow">{item.role}</p><h4>{item.title}</h4><p>{item.description}</p></article>
                    ))}</div>
                </div>
            </div>
        </section>
    );
}
