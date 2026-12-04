import type { SideQuestOpportunity } from '@shared/types';

export const SAMPLE_OPPORTUNITIES: SideQuestOpportunity[] = [
  {
    id: 'opp-sih-junior',
    title: 'Smart India Hackathon — Junior Innovation Track (Sample)',
    category: 'Hackathon',
    worldId: 'tech_city',
    eligibility: 'Indian students in Classes 9–12 & early UG teams',
    skills: ['Problem Decomposition', 'Rapid Prototyping', 'Team Pitching'],
    deadline: 'Sample Cycle: Annual (Check official portal for active dates)',
    sourceUrl: 'https://www.sih.gov.in/',
    relevanceReason:
      'Matches hands-on systems debugging and structured problem-solving tested in Technology City.',
    isSample: true,
  },
  {
    id: 'opp-inspire-manak',
    title: 'INSPIRE Awards – MANAK Science & Research Showcase (Sample)',
    category: 'Challenge',
    worldId: 'medical_kingdom',
    eligibility: 'Indian school students (Classes 6–10 & emerging innovators)',
    skills: ['Experimental Design', 'Observation', 'Scientific Writing'],
    deadline: 'Sample Cycle: Annual School Nominations',
    sourceUrl: 'https://www.inspireawards-dst.gov.in/',
    relevanceReason:
      'Directly extends hypothesis testing and controlled variable design from Medical Kingdom.',
    isSample: true,
  },
  {
    id: 'opp-nid-atelier',
    title: 'Design Thinking & Visual Storytelling Workshop (Sample)',
    category: 'Workshop',
    worldId: 'creative_realm',
    eligibility: 'Students aged 15–20 curious about UI, branding, and film',
    skills: ['Audience Empathy', 'Visual Direction', 'Storyboarding'],
    deadline: 'Sample Rolling Cohort (Verify host schedule)',
    sourceUrl: 'https://www.nid.edu/',
    relevanceReason:
      'Builds on Creative Realm campaign strategy and experiential spatial design.',
    isSample: true,
  },
  {
    id: 'opp-youth-venture',
    title: 'Young Founders Startup Sprint & Micro-Grant (Sample)',
    category: 'Challenge',
    worldId: 'business_empire',
    eligibility: 'High school & first-year college builders across India',
    skills: ['Budget Allocation', 'Customer Discovery', 'Product Triage'],
    deadline: 'Sample Term: Quarterly Demo Day',
    sourceUrl: 'https://www.startupindia.gov.in/',
    relevanceReason:
      'Puts your ₹10,000 resource trade-offs and user-feedback triage from Startup Crisis into practice.',
    isSample: true,
  },
  {
    id: 'opp-atal-tinkering',
    title: 'ATL Marathon Student Builder Challenge (Sample)',
    category: 'Hackathon',
    worldId: 'tech_city',
    eligibility: 'Indian students in Classes 6–12 (ATL & non-ATL teams)',
    skills: ['IoT Logic', 'Data Reasoning', 'Community Impact'],
    deadline: 'Sample Cycle: Seasonal Submission Window',
    sourceUrl: 'https://aim.gov.in/',
    relevanceReason:
      'Connects real-world civic tech challenges like traffic flow and flood telemetry to student prototypes.',
    isSample: true,
  },
  {
    id: 'opp-biology-olympiad',
    title: 'National Science & Bio-Inquiry Foundation Camp (Sample)',
    category: 'Scholarship',
    worldId: 'medical_kingdom',
    eligibility: 'Class 10–12 students interested in life sciences & research',
    skills: ['Data Interpretation', 'Lab Ethics', 'Analytical Reasoning'],
    deadline: 'Sample Cycle: Check HBCSE official calendar',
    sourceUrl: 'https://olympiads.hbcse.tifr.res.in/',
    relevanceReason:
      'Supports students showing strong research observation and experimental rigor.',
    isSample: true,
  },
];
