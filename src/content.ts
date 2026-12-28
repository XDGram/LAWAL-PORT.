/** Set to e.g. './goodness.webp' (a transparent cut-out in /public) to show the portrait in the hero. */
export const portrait: string | null = './goodness.webp';

export const contact = {
  phone: '+234 902 628 3946',
  github: 'https://github.com/0xlawal',
  linkedin: 'https://linkedin.com/in/lawal-goodness-60504339a',
};

export type Art = 'gauge' | 'ledger' | 'queue' | 'verify' | 'match' | 'chat';
export const projects: { name: string; blurb: string; tech: string; repo: string; art: Art }[] = [
  { name: 'GenServe OS', blurb: 'Work management for Nigerian generator service companies: assets, maintenance, work orders and technician reports.', tech: 'TypeScript', repo: 'genserve-os', art: 'gauge' },
  { name: 'Receivables Desk', blurb: 'A trade receivables desk for FMCG distributors, covering cash application and collections.', tech: 'JavaScript', repo: 'receivables-desk', art: 'ledger' },
  { name: 'Qless', blurb: 'Digital queues and appointments for service businesses.', tech: 'TypeScript', repo: 'qless', art: 'queue' },
  { name: 'DrugCheck', blurb: 'A verification aid for checking medicines against the NAFDAC registry.', tech: 'TypeScript', repo: 'drug_checkerv1.1', art: 'verify' },
  { name: 'Job Aggregator', blurb: 'Nigerian job listings in one place, with AI-powered matching.', tech: 'Python', repo: 'job-aggregator-nigerian', art: 'match' },
  { name: 'Sannu AI', blurb: 'A tool that helps people communicate across language barriers.', tech: 'Python', repo: 'hausa-ai-v1', art: 'chat' },
];

export const roles = [
  { title: 'Prompt Engineer', org: 'Early Code Institute', points: ['Designed and refined prompts for AI-assisted tasks, focusing on clarity, consistency, and useful outputs.', 'Applied structured prompt-engineering methods to improve the quality and reliability of model responses.'] },
  { title: 'Data Analyst', org: 'Early Code Institute', points: ['Analyzed datasets to identify trends and support data-informed business decisions.', 'Built dashboards for monitoring key metrics and communicating findings to stakeholders.', 'Automated recurring reporting tasks to improve consistency and reduce manual work.'] },
  { title: 'IT Intern', org: 'NNPC, IT Department', points: ['Supported day-to-day IT operations and assisted with data-related tasks.', 'Worked within an enterprise IT environment while building practical technical experience.'] },
  { title: 'Web Developer', org: 'Independent Projects', points: ['Built approximately 6–7 websites from requirements gathering through deployment.', 'Translated project needs into functional web experiences and delivered complete implementations.'] },
];

export const skills = [
  { key: 'Data', title: 'Data & analytics', items: ['Python', 'SQL', 'pandas', 'Tableau', 'Trend analysis', 'Dashboard development', 'Recurring-report automation'] },
  { key: 'AI', title: 'AI & machine learning', items: ['Prompt engineering', 'AI training', 'RAG', 'LangChain', 'Hugging Face', 'PyTorch', 'scikit-learn'] },
  { key: 'Web', title: 'Web development', items: ['Requirements gathering', 'Website development', 'Deployment', 'End-to-end delivery'] },
];
