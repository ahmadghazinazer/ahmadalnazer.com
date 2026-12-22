import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { leadershipData } from '../data/knowledgeBase';
export default function TEDJourney() {
    const journey = leadershipData.tedJourneyData;
    return <section id="ted-journey" className="journey-section"><div className="site-container"><details className="journey-disclosure"><summary><span><span className="eyebrow">The wider journey</span><span className="journey-title">From Amman to a global community.</span></span><ChevronDown size={24} aria-hidden="true" /></summary><p>{journey.subtitle}</p><ol className="journey-grid">{journey.milestones.map(e=><li key={e.title}><span className="eyebrow">{e.year}</span><h3>{e.title}</h3><p>{e.location}</p><p className="journey-role">{e.role}</p>{e.details&&<ul>{e.details.map(d=><li key={d}>{d.replace('TEDxPSUT Live: April 2024','TEDxPSUT Live: 2024')}</li>)}</ul>}</li>)}</ol><a href={journey.sourceLink} target="_blank" rel="noopener noreferrer" className="text-link">TEDxAmman team & journey <ArrowUpRight size={16} aria-hidden="true" /></a></details></div></section>;
}
