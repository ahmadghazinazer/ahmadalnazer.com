import { ArrowUpRight } from 'lucide-react';
import { aboutData, personalInfo } from '../data/knowledgeBase';
import './profile.css';

export default function About() {
    return (
        <section id="about" className="site-section about-section">
            <div className="site-container">
                <div className="about-grid">
                    <div>
                        <p className="eyebrow">Summary / 02</p>
                        <h2 className="section-heading">Senior Machine<br />Learning Engineer.</h2>
                    </div>
                    <div className="about-narrative">
                        {aboutData.bio.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                        <a href="#leadership" className="text-link">Explore my leadership work <ArrowUpRight size={16} aria-hidden="true" /></a>
                        <div className="profile-languages">
                            <h3>Languages</h3>
                            <ul>{personalInfo.languages.map(language => <li key={language.name}><strong>{language.name}</strong><span>{language.level}</span></li>)}</ul>
                        </div>
                    </div>
                </div>
                <div id="engineering" className="method-grid">{[
                    ['01', 'Orchestrate specialized agents', 'Connect tools and APIs through structured outputs, controlled state, checkpoints, and recoverable execution, with guardrails on agent actions.'],
                    ['02', 'Evaluate models & evidence', 'Use RAGAS and LLM-as-a-Judge for retrieval evaluation, source checks for generated answers, and SHAP/LIME explanations for fraud-risk models.'],
                    ['03', 'Deploy GPU inference', 'Serve Qwen through vLLM and LiteLLM with tensor parallelism, workload scheduling, and authenticated inference across AWS, Oracle OCI, and air-gapped GPU clusters.'],
                ].map(([number, title, description]) => <div key={number}><span>{number} /</span><h3>{title}</h3><p>{description}</p></div>)}</div>
            </div>
        </section>
    );
}
