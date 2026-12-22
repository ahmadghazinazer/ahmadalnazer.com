import { skillsData } from './knowledgeBase';

export const skillFocusGroups = [
    {
        title: 'LLMs & Agents',
        icon: 'agents',
        description: 'Policy-grounded retrieval, specialized agents, connected tools, and evaluation with traceable evidence.',
        skills: ['RAG Pipelines', 'Agentic Workflows', 'Multi-Agent Orchestration', 'Tool & API Integration', 'LLM Evaluation', 'RAGAS', 'LLM-as-a-Judge', 'Vision-Language Models (VLMs)', 'Named Entity Recognition (NER)', 'Structured Outputs', 'Prompt Injection Defense', 'Voice AI', 'Speech Recognition', 'Speech Synthesis'],
        link: '#project-etihadi-ai-agentic',
        linkLabel: 'Explore nine-subagent orchestration',
    },
    {
        title: 'Data & Backend Engineering',
        icon: 'data',
        description: 'Document processing, validated data pipelines, database design, and production APIs for enterprise AI.',
        skills: ['FastAPI', 'Vector Databases', 'PostgreSQL', 'Schema Design', 'Unstructured Pipelines', 'OCR', 'Time-Series Modeling', 'Web Scraping', 'REST APIs', 'NoSQL'],
        link: '#project-etihadi-assist',
        linkLabel: 'Explore banking knowledge & document workflows',
    },
    {
        title: 'AI Systems & Inference',
        icon: 'inference',
        description: 'vLLM and LiteLLM serving, private GPU clusters, token and cost optimization, and optimized inference across AWS and Oracle OCI.',
        skills: ['vLLM', 'LiteLLM', 'CUDA', 'Bare-Metal GPU Setup', 'Private LLM Hosting', 'Token & Cost Optimization', 'ONNX', 'Quantization (INT8 / FP16)', 'Edge Deployment', 'NVIDIA Jetson'],
        link: '#experience-bank-al-etihad',
        linkLabel: 'See private & cloud LLM infrastructure',
    },
    {
        title: 'MLOps & Infrastructure',
        icon: 'infrastructure',
        description: 'Containerized services, cloud infrastructure, and repeatable delivery for production AI and durable agent execution.',
        skills: ['Docker', 'Kubernetes', 'GitHub Actions', 'Argo CD', 'GitOps', 'Prometheus', 'Grafana', 'AWS', 'Oracle Cloud Infrastructure (OCI)', 'CI/CD', 'Git', 'Linux', 'Multi-Node Clusters'],
        link: '#experience-bank-al-etihad',
        linkLabel: 'See deployment & engineering work',
    },
    {
        title: 'Core Engineering',
        icon: 'engineering',
        description: 'Programming foundations, machine learning, and computer vision, with model-based investigation and AI code-security analysis.',
        skillSets: [
            { title: 'Programming & problem solving', skills: ['Python', 'C++', 'SQL', 'Data Structures & Algorithms'] },
            { title: 'Machine learning & computer vision', skills: ['YOLO', 'MediaPipe', 'PyTorch', 'OpenCV', 'Scikit-Learn', 'Deep Learning', 'Anomaly Detection', 'Graph Neural Networks (GNNs)'] },
        ],
        link: '#project-etihadi-sentinel',
        linkLabel: 'Explore machine learning & fraud-risk analytics',
    },
];

const normalizeSkill = name => name.toLowerCase().replace(/\s+/g, ' ').trim();
const focusNames = new Set(skillFocusGroups.flatMap(group => group.skills ?? group.skillSets.flatMap(set => set.skills)).map(normalizeSkill));
focusNames.add('git / github');

export const additionalSkillGroups = skillsData.categories
    .map(category => ({
        ...category,
        skills: category.skills.filter(skill => !focusNames.has(normalizeSkill(skill.name))),
    }))
    .filter(category => category.skills.length > 0);
