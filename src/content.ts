import type { IconName } from './components/Icon';

export const contact = {
  phone: '+234 902 628 3946',
  email: 'aroleomolawal@gmail.com',
  github: 'https://github.com/0xlawal',
  linkedin: 'https://linkedin.com/in/lawal-goodness-60504339a',
};

export type Demo = 'chat' | 'orders' | 'queue' | 'ledger' | 'verify' | 'match';
export const projects: { name: string; blurb: string; parts: string[]; tech: string; repo: string; demo: Demo }[] = [
  { name: 'Sannu AI', blurb: 'A tool that helps people communicate across language barriers.', parts: ['Hausa and English', 'Language AI'], tech: 'Python', repo: 'hausa-ai-v1', demo: 'chat' },
  { name: 'GenServe OS', blurb: 'Work management for Nigerian generator service companies: assets, maintenance, work orders and technician reports.', parts: ['Assets', 'Maintenance', 'Work orders', 'Technician reports'], tech: 'TypeScript', repo: 'genserve-os', demo: 'orders' },
  { name: 'Qless', blurb: 'Digital queues and appointments for service businesses.', parts: ['Digital queues', 'Appointments'], tech: 'TypeScript', repo: 'qless', demo: 'queue' },
  { name: 'Receivables Desk', blurb: 'A trade receivables desk for FMCG distributors, covering cash application and collections.', parts: ['Cash application', 'Collections'], tech: 'JavaScript', repo: 'receivables-desk', demo: 'ledger' },
  { name: 'DrugCheck', blurb: 'A verification aid for checking medicines against the NAFDAC registry.', parts: ['Medicine checks', 'NAFDAC registry'], tech: 'TypeScript', repo: 'drug_checkerv1.1', demo: 'verify' },
  { name: 'Job Aggregator', blurb: 'Nigerian job listings in one place, with AI-powered matching.', parts: ['Nigerian listings', 'AI-powered matching'], tech: 'Python', repo: 'job-aggregator-nigerian', demo: 'match' },
];

export const roles: { icon: IconName; title: string; org: string; points: string[] }[] = [
  { icon: 'prompt', title: 'Prompt Engineer', org: 'Early Code Institute', points: ['Designed and refined prompts for AI-assisted tasks, focusing on clarity, consistency, and useful outputs.', 'Applied structured prompt-engineering methods to improve the quality and reliability of model responses.'] },
  { icon: 'chart', title: 'Data Analyst', org: 'Early Code Institute', points: ['Analyzed datasets to identify trends and support data-informed business decisions.', 'Built dashboards for monitoring key metrics and communicating findings to stakeholders.', 'Automated recurring reporting tasks to improve consistency and reduce manual work.'] },
  { icon: 'rack', title: 'IT Intern', org: 'NNPC, IT Department', points: ['Supported day-to-day IT operations and assisted with data-related tasks.', 'Worked within an enterprise IT environment while building practical technical experience.'] },
  { icon: 'web', title: 'Web Developer', org: 'Independent Projects', points: ['Built approximately 6–7 websites from requirements gathering through deployment.', 'Translated project needs into functional web experiences and delivered complete implementations.'] },
];

export const skills: { icon: IconName; title: string; items: string[] }[] = [
  { icon: 'chart', title: 'Data & analytics', items: ['Python', 'SQL', 'pandas', 'Tableau', 'Trend analysis', 'Dashboard development', 'Recurring-report automation'] },
  { icon: 'spark', title: 'AI & machine learning', items: ['Prompt engineering', 'AI training', 'Retrieval-augmented generation (RAG)', 'LangChain', 'Hugging Face', 'PyTorch', 'scikit-learn'] },
  { icon: 'code', title: 'Web development', items: ['Requirements gathering', 'Website development', 'Deployment', 'End-to-end delivery'] },
];
