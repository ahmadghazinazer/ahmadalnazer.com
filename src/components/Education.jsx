import { GraduationCap } from 'lucide-react';
import { educationData as e } from '../data/knowledgeBase';
export default function Education() { return <section id="education" className="education-section"><div className="site-container"><div className="education-row"><GraduationCap size={28} strokeWidth={1.5} aria-hidden="true" /><div><p className="eyebrow">Education / 06 · {e.year}</p><h2>{e.degree}</h2><p>{e.university} · {e.location}</p></div><span>Artificial intelligence<br />& cloud security</span></div></div></section>; }
