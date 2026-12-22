import { ArrowDown, ArrowUpRight, Download, Github, Linkedin } from 'lucide-react';
import { personalInfo } from '../data/knowledgeBase';

const impactMetrics = [
    { value: '180+', label: 'Employees using the platform', note: 'Etihadi Intelligence Platform', href: '#experience-bank-al-etihad' },
    { value: '$400+', label: 'Saved per hour in LLM costs', note: 'Token optimization & self-hosted inference', href: '#experience-bank-al-etihad' },
    { value: '40+', label: 'Fraud cases & critical vulnerabilities', note: 'Etihadi Sentinel & Codex', href: '#project-etihadi-sentinel' },
    { value: '89%', label: 'Retrieval accuracy', note: 'RAGAS & LLM-as-a-Judge', href: '#project-etihadi-ai-agentic' },
    { value: '4,000+', label: 'TEDxAmman attendees', note: 'Roman Theatre, 2025', href: '#leadership' },
];

export default function Hero() {
    return (
        <section id="home" className="hero-section">
            <div className="site-container hero-grid">
                <div className="hero-copy">
                    <p className="eyebrow"><span className="status-dot" /> {personalInfo.titles[0]} · Amman, Jordan</p>
                    <h1>Ahmad<br /><span>Al-Nazer.</span></h1>
                    <p className="hero-statement">AI systems. Built end to end.</p>
                    <p className="hero-description">{personalInfo.focusSummary}</p>
                    <ul className="tag-list hero-focus" aria-label="Core AI engineering skills">
                        {personalInfo.focusStack.map(skill => <li className="tag" key={skill}>{skill}</li>)}
                    </ul>
                    <div className="hero-actions">
                        <a href="#projects" className="button-primary">Explore my work <ArrowDown size={17} aria-hidden="true" /></a>
                        <a href={personalInfo.cvUrl} download={personalInfo.cvFilename} className="button-secondary">Download CV <Download size={17} aria-hidden="true" /></a>
                    </div>
                    <div className="hero-socials">
                        <a href={personalInfo.socialLinks.linkedin} target="_blank" rel="noopener noreferrer"><Linkedin size={16} aria-hidden="true" /> LinkedIn <ArrowUpRight size={12} aria-hidden="true" /></a>
                        <a href={personalInfo.socialLinks.github} target="_blank" rel="noopener noreferrer"><Github size={16} aria-hidden="true" /> GitHub <ArrowUpRight size={12} aria-hidden="true" /></a>
                        <span className="hero-social-divider" />
                        <span>Build. Evaluate. Deploy.</span>
                    </div>
                </div>
                <div className="hero-portrait">
                    <div className="portrait-label"><span className="portrait-cross" aria-hidden="true">+</span><span>ENGINEERING WITH PURPOSE</span><span aria-hidden="true">01 / AAN</span></div>
                    <div className="portrait-image">
                        <picture><source srcSet="/pictures/ahmadalnazer.webp" type="image/webp" /><img src={personalInfo.profileImage} alt="Ahmad Al-Nazer" width="480" height="480" fetchpriority="high" /></picture>
                        <span className="portrait-caption">Based in Amman.<br />Building beyond borders.</span>
                    </div>
                    <a href="#experience-bank-al-etihad" className="portrait-footer"><span className="status-dot" /><div><span className="eyebrow">Currently building</span><p>Enterprise AI at Bank al Etihad</p></div><ArrowUpRight size={22} aria-hidden="true" /></a>
                </div>
            </div>
            <div className="site-container"><div className="proof-strip">
                <a href="#projects"><span className="proof-index">01</span><div><strong>Enterprise AI</strong><span>Four applications. One Etihadi platform.</span></div><ArrowUpRight size={17} aria-hidden="true" /></a>
                <a href="#awards"><span className="proof-index">02</span><div><strong>Cloud, ML & security</strong><span>Google Cloud · AWS · ISACA</span></div><ArrowUpRight size={17} aria-hidden="true" /></a>
                <a href="#leadership"><span className="proof-index">03</span><div><strong>Co-founder & Managing Director</strong><span>TEDxAmman · MENA’s largest TEDx conference</span></div><ArrowUpRight size={17} aria-hidden="true" /></a>
            </div>
            <ul className="impact-metrics" aria-label="Selected results">
                {impactMetrics.map(metric => (
                    <li key={metric.label}><a href={metric.href}>
                        <strong>{metric.value}</strong>
                        <span>{metric.label}</span>
                        <small>{metric.note}</small>
                    </a></li>
                ))}
            </ul></div>
        </section>
    );
}
