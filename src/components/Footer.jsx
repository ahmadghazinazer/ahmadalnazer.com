import { ArrowUp, ArrowUpRight, Download } from 'lucide-react';
import { personalInfo } from '../data/knowledgeBase';
export default function Footer() {
    return <footer className="site-footer"><div className="site-container">
        <div className="footer-top"><a href="#home" className="site-wordmark">Ahmad Al-Nazer<span>.</span></a><p>Thoughtful engineering. Useful AI.</p><a href="#home" className="text-link">Back to top <ArrowUp size={16} aria-hidden="true" /></a></div>
        <div className="footer-bottom"><p>© {new Date().getFullYear()} Ahmad Al-Nazer</p><div><a href={personalInfo.socialLinks.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={14} aria-hidden="true" /></a><a href={personalInfo.socialLinks.github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={14} aria-hidden="true" /></a><a href={personalInfo.cvUrl} download={personalInfo.cvFilename}>Download CV <Download size={14} aria-hidden="true" /></a></div><span>Amman, Jordan</span></div>
    </div></footer>;
}
