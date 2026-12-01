export const PROFILE = {
  name: 'Nitin Jeremiah Vedanand',
  shortName: 'Nitin Vedanand',
  role: 'Engineering Management • Product, Operations & Leadership',
  credentialsBadge: 'CSPO® • MEM Student @ NC State (3.9 GPA)',
  tagline: 'I unite engineering rigor, business strategy, and people-first leadership.',
  bio: 'Former Software Engineer at Amdocs and current Master of Engineering Management (MEM) student at NC State (3.9 GPA), certified as a Scrum Product Owner (CSPO®). Grounded in values rooted in my Christian faith, I partner with engineering, design, and business teams to build practical products that make lives better.',
  location: 'Raleigh, NC',
  phone: '984-382-9995',
  emailPrimary: 'nitinjvedanand@gmail.com',
  emailAcademic: 'njvedana@ncsu.edu',
  linkedin: 'https://www.linkedin.com/in/nitinjv/',
  resumePdfPath: `${import.meta.env.BASE_URL}Nitin_Resume.pdf`,
  kaggleUrl: 'https://www.kaggle.com/code/nitinvedanand/eeg-confusion-prediction-full-eda-ml/edit',
  aiSimUrl: 'https://ncsu-camp.onrender.com/'
};

export const ABOUT_NARRATIVE = [
  {
    id: 'turning-point',
    eyebrow: '01 · Turning Point',
    title: 'From Writing Code to Leading the Whole Business',
    body: 'After two years building enterprise software and leading Agile delivery at Amdocs, I wanted to understand how an entire business succeeds. As a Master of Engineering Management (MEM) student at NC State, I connect engineering execution with customer discovery, strategy, and operations.'
  },
  {
    id: 'culture-builder',
    eyebrow: '02 · Leadership & Culture',
    title: 'Building High-Trust Teams From Scratch',
    body: 'An international leadership forum in Malaysia showed me how intentional culture and shared trust unlock collaboration across diverse people. I carried those lessons directly into coordinating community events at Zealous, graduating from NC State\'s Shelton Leadership Center, and serving in Raleigh.'
  },
  {
    id: 'global-impact',
    eyebrow: '03 · Values & Purpose',
    title: 'Grounded in Faith, Driven by Global Impact',
    body: 'My leadership is shaped by my Christian faith: empathy, forgiveness, integrity, and going the extra mile for people. What excites me most is building practical products and healthy teams that genuinely improve lives.'
  }
];

export const JOURNEY_TIMELINE = [
  {
    id: 'vit-edu',
    start: '2019-08',
    end: '2023-08',
    isCurrent: false,
    laneRow: 0,
    period: 'Aug 2019 – Aug 2023',
    duration: '4 yrs',
    shortTitle: 'VIT B.Tech CS & Business',
    track: 'education',
    trackLabel: 'Education',
    chapter: 'Academic Foundation',
    title: 'B.Tech in Computer Science & Business Systems',
    org: 'Vellore Institute of Technology (VIT) • Vellore, India',
    story:
      'Established a strong technical and commercial foundation across software engineering, machine learning, database systems, and business operations. Graduated with a 3.4 GPA while organizing department hackathons and quantitative competitions.',
    highlights: ['3.4 / 4.0 GPA', 'CS + Business Systems', 'Hackathon Lead']
  },
  {
    id: 'anokha-lead',
    start: '2019-12',
    end: '2023-08',
    isCurrent: false,
    laneRow: 0,
    period: 'Dec 2019 – Aug 2023',
    duration: '3 yrs 8 mos',
    shortTitle: 'ANOKHA-NGO Lead',
    track: 'leadership',
    trackLabel: 'Leadership',
    chapter: 'Community Service',
    title: 'Centre Lead, PR & Design at ANOKHA-NGO',
    org: 'ANOKHA-NGO • Vellore, India',
    story:
      'Directed a team of 15+ volunteers delivering weekly educational programs for underserved students. Managed operational logistics and presented measurable impact reports to retain ongoing sponsor support.',
    highlights: ['15+ Volunteers Led', 'Sponsor Reporting', 'Weekly Education Ops']
  },
  {
    id: 'dreams-exp',
    start: '2022-04',
    end: '2022-05',
    isCurrent: false,
    laneRow: 0,
    period: 'Apr 2022 – May 2022',
    duration: '2 mos',
    shortTitle: 'Dreams Clues',
    track: 'experience',
    trackLabel: 'Experience',
    chapter: 'Product Analytics',
    title: 'Data Analysis Intern',
    org: 'Dreams Clues • Delhi, India',
    story:
      'Analyzed customer behavior and competitive market trends using Python, SQL, and Power BI. Accelerated roadmap decisions by 15% and informed product iterations that increased customer satisfaction (CSAT) by 20% over two quarters.',
    highlights: ['+20% CSAT', '+15% Faster Decisions', 'Python / SQL / Power BI']
  },
  {
    id: 'ecbee-exp',
    start: '2022-11',
    end: '2023-05',
    isCurrent: false,
    laneRow: 0,
    period: 'Nov 2022 – May 2023',
    duration: '7 mos',
    shortTitle: 'ECBEE Intern',
    track: 'experience',
    trackLabel: 'Experience',
    chapter: '0-to-1 Feature Ownership',
    title: 'Software Developer Intern',
    org: 'ECBEE Innovations Pvt Ltd • Chennai, India',
    story:
      'Owned core web product features from concept wireframes through production launch, contributing to $480K in projected revenue. Implemented cross-platform Android and iOS CI/CD release pipelines via Capacitor, shortening release cycles by 25%.',
    highlights: ['$480K Projected Revenue', '-25% Release Cycles', 'Mobile CI/CD']
  },
  {
    id: 'amdocs-exp',
    start: '2023-08',
    end: '2025-07',
    isCurrent: false,
    laneRow: 0,
    period: 'Aug 2023 – Jul 2025',
    duration: '2 yrs',
    shortTitle: 'Amdocs SWE Associate',
    track: 'experience',
    trackLabel: 'Experience',
    chapter: 'The Turning Point',
    accent: true,
    title: 'Software Engineering Associate: Expanding Beyond Engineering',
    org: 'Amdocs • Pune, India',
    story:
      'Aligned cross-functional roadmaps, OKRs, and Agile workflows in Azure DevOps and JIRA. Boosted sprint velocity by 25% by matching user stories to engineers based on their individual skills rather than ad-hoc self-picking, while sustaining a 90%+ Sprint Success KPI. After two years in enterprise engineering, I chose to broaden my impact across business strategy, product leadership, and team operations.',
    highlights: ['+25% Sprint Velocity', '90%+ Sprint KPI', 'Skill-Based Allocation']
  },
  {
    id: 'malaysia-forum',
    start: '2024-08',
    end: '2024-08',
    isCurrent: false,
    laneRow: 1,
    isMilestone: true,
    period: 'August 2024 (3-Day Event)',
    duration: '3-Day Event',
    shortTitle: 'Malaysia Forum',
    track: 'leadership',
    trackLabel: 'Leadership',
    chapter: 'Defining Moment',
    accent: true,
    title: 'International Forum in Malaysia: Culture & Team Building',
    org: 'International Community & Mentorship Forum • Malaysia',
    story:
      'Participated in a formative 3-day global forum in August 2024 with peers from across the world, gaining practical insight into establishing healthy organizational culture and building a high-trust team from the ground up.',
    highlights: ['3-Day Global Forum', 'Aug 2024 • Malaysia', 'Culture From Scratch']
  },
  {
    id: 'zealous-lead',
    start: '2024-09',
    end: '2025-07',
    isCurrent: false,
    laneRow: 0,
    period: 'Sep 2024 – Jul 2025',
    duration: '11 mos',
    shortTitle: 'Zealous Community',
    track: 'leadership',
    trackLabel: 'Leadership',
    chapter: 'Community & Worship Leadership',
    accent: true,
    title: 'Worship Team & Community Events Coordinator at Zealous',
    org: 'Zealous Community',
    story:
      'Applied the culture-building principles from Malaysia directly in practice. Served on the worship team and coordinated community programs and discussion groups for 60+ participants, leading with empathy, forgiveness, integrity, and reliability.',
    highlights: ['Worship Team', 'Community Events Coordinator', '60+ Participants']
  },
  {
    id: 'ncsu-edu',
    start: '2025-08',
    end: '2027-05',
    isCurrent: true,
    laneRow: 0,
    period: 'Aug 2025 – May 2027',
    duration: 'In Progress',
    shortTitle: 'NC State MEM (3.9)',
    track: 'education',
    trackLabel: 'Education',
    chapter: 'Current Degree',
    accent: true,
    title: 'Master of Engineering Management (MEM)',
    org: 'North Carolina State University • Raleigh, NC',
    story:
      'Integrating applied AI, engineering economics, and Product Lifecycle Management while maintaining a 3.9 GPA. Delivered hands-on projects including Ocean View (Product Innovation Lab) and Clinical BERT NLP alongside earning CSPO® certification.',
    highlights: ['3.9 / 4.0 GPA', 'CSPO® Certified', 'Ocean View PIL']
  },
  {
    id: 'ncsu-exp',
    start: '2025-08',
    end: 'present',
    isCurrent: true,
    laneRow: 0,
    period: 'Aug 2025 – Present',
    duration: 'Active Now',
    shortTitle: 'NC State Program Mgr Asst',
    track: 'experience',
    trackLabel: 'Experience',
    chapter: 'Current Role',
    title: 'Program Manager Assistant',
    org: 'NC State Carmichael Facility • Raleigh, NC',
    story:
      'Overseeing end-to-end operations, scheduling, game-day execution, and safety risk compliance across a portfolio of 52+ university sports and recreation clubs.',
    highlights: ['52+ Clubs Managed', 'Risk & Safety Compliance', 'Cross-Functional Ops']
  },
  {
    id: 'ministry-lead',
    start: '2025-08',
    end: 'present',
    isCurrent: true,
    laneRow: 0,
    period: 'Aug 2025 – Present',
    duration: 'Active Now',
    shortTitle: 'Ignite & CityMovement',
    track: 'leadership',
    trackLabel: 'Leadership',
    chapter: 'Faith & Community',
    accent: true,
    title: 'Student & Young Adult Ministry Leadership',
    org: 'Ignite Campus Ministry & CityMovement Church • Raleigh, NC',
    story:
      'Practicing servant leadership rooted in Christian faith values (empathy, forgiveness, integrity, and going the extra mile) as a student leader at Ignite Campus Ministry and a young adult leader and worship team member at CityMovement Church Raleigh.',
    highlights: ['Ignite Campus Ministry', 'CityMovement Raleigh', 'Servant Leadership']
  },
  {
    id: 'shelton-lead',
    start: '2026-01',
    end: '2026-03',
    isCurrent: false,
    laneRow: 1,
    isMilestone: true,
    period: 'Completed March 2026',
    duration: '4-Module Series',
    shortTitle: 'Shelton Center',
    track: 'leadership',
    trackLabel: 'Leadership',
    chapter: 'Values-Based Leadership',
    accent: true,
    title: 'Graduated: Thriving in Interdisciplinary Teams Workshop Series',
    org: 'Shelton Leadership Center, NC State University • Raleigh, NC',
    story:
      'Completed a 4-module values-based leadership program focused on making cross-functional teams excel: aligning technical strengths with team roles, cultivating psychological safety, upholding ethical standards, and translating complex technical concepts into shared stakeholder language.',
    highlights: ['4-Module Certificate', 'Psychological Safety', 'Stakeholder Translation']
  }
];

export const EDUCATION = [
  {
    school: 'North Carolina State University',
    location: 'Raleigh, NC',
    degree: 'Master of Engineering Management (MEM)',
    period: 'Aug 2025 – May 2027',
    gpa: '3.9 / 4.0',
    coursework: [
      'AI for Engineering Managers',
      'Product Lifecycle Management (EM 507)',
      'Applied Economics',
      'Project Management'
    ]
  },
  {
    school: 'Vellore Institute of Technology (VIT)',
    location: 'Vellore, India',
    degree: 'B.Tech in Computer Science Engineering with Business Systems',
    period: 'Aug 2019 – Aug 2023',
    gpa: '3.4 / 4.0',
    coursework: [
      'Software Engineering & Systems Architecture',
      'Data Structures & Machine Learning',
      'Business Systems & Operations',
      'Database Management & SQL'
    ]
  }
];

export const EXPERIENCE = [
  {
    id: 'ncsu-pm',
    role: 'Program Manager Assistant',
    company: 'NC State Carmichael Facility',
    location: 'Raleigh, NC',
    period: 'Aug 2025 – Present',
    type: 'Operations & Risk Governance',
    highlights: [
      'Direct end-to-end operations, scheduling, and safety risk compliance across a portfolio of 52+ university sports and recreation clubs.',
      'Partner directly with professional operations staff to coordinate game-day execution, enforce safety protocols, and align cross-functional teams.'
    ],
    metrics: ['52+ Clubs Managed', 'Risk & Safety Compliance', 'Cross-Functional Ops']
  },
  {
    id: 'amdocs',
    role: 'Software Engineering Associate',
    company: 'Amdocs',
    location: 'Pune, Maharashtra',
    period: 'Aug 2023 – Jul 2025',
    type: 'Agile Product Delivery & Roadmapping',
    highlights: [
      'Aligned engineering and business stakeholders around product roadmaps, user stories, and OKRs in Azure DevOps, increasing sprint velocity by 25% by assigning user stories to engineers based on their technical strengths rather than ad-hoc self-selection.',
      'Drove KPI-focused Agile and Scrum execution in JIRA to improve delivery predictability and sustain a 90%+ Sprint Success KPI across multiple release cycles.'
    ],
    metrics: ['+25% Sprint Velocity', '90%+ Sprint Success KPI', 'Skill-Based Sprint Planning']
  },
  {
    id: 'ecbee',
    role: 'Software Developer Intern',
    company: 'ECBEE Innovations Pvt Ltd',
    location: 'Chennai, Tamil Nadu',
    period: 'Nov 2022 – May 2023',
    type: '0-to-1 Feature Ownership & Mobile CI/CD',
    highlights: [
      'Owned core product features from concept to production launch, translating user requirements into wireframes, interactive prototypes, and responsive web interfaces that elevated UX and contributed to $480K in projected revenue.',
      'Established cross-platform mobile deployment across Android and iOS using Capacitor API integration and automated CI/CD pipelines, reducing release cycle time by 25%.'
    ],
    metrics: ['$480K Projected Revenue', '-25% Release Cycles', 'Android & iOS CI/CD']
  },
  {
    id: 'dreams-clues',
    role: 'Data Analysis Intern',
    company: 'Dreams Clues',
    location: 'Delhi, India',
    period: 'Apr 2022 – May 2022',
    type: 'Product Analytics & User Research',
    highlights: [
      'Evaluated market trends, competitive benchmarks, and customer usage data using Python, Power BI, and SQL, accelerating data-driven roadmap decisions by 15%.',
      'Built continuous user feedback dashboards in Power BI that guided targeted product iterations, lifting Customer Satisfaction (CSAT) by 20% over two quarters.'
    ],
    metrics: ['+20% CSAT in 2 Quarters', '+15% Faster Decisions', 'Python / SQL / Power BI']
  }
];

export const LEADERSHIP = [
  {
    role: 'Student Leader & Worship Team Member',
    org: 'Ignite Campus Ministry & CityMovement Church (Raleigh)',
    period: '2025 – Present',
    detail:
      'Serving as a student leader at Ignite Campus Ministry and as a young adult leader and worship team member at CityMovement Church Raleigh, anchoring leadership in empathy, integrity, and active service.'
  },
  {
    role: 'Worship Team & Community Events Coordinator',
    org: 'Zealous Community',
    period: 'Sep 2024 – Jul 2025',
    detail:
      'Served on the worship team and coordinated community events and discussion groups for 60+ participants, cultivating an inclusive, high-trust environment through empathy, integrity, and dependable execution.'
  },
  {
    role: 'Global Forum Participant & Culture Builder',
    org: 'International Community & Mentorship Forum (Malaysia)',
    period: 'August 2024 (3-Day Event)',
    detail:
      'Collaborated with international peers during a 3-day forum in Malaysia, gaining practical frameworks for establishing intentional organizational culture and building cohesive teams from scratch.'
  },
  {
    role: 'Centre Lead, PR & Design',
    org: 'ANOKHA-NGO (Vellore, Tamil Nadu)',
    period: 'Dec 2019 – Aug 2023',
    detail:
      'Led 15+ volunteers to deliver weekly educational sessions for underserved students while managing logistics and sponsor communications. Presented clear outcome metrics to sustain long-term funding and partnerships.'
  },
  {
    role: 'Class Prefect, Event Head & Hackathon Lead',
    org: "Bishop Cotton Boys' School & VIT",
    period: '2018 – 2023',
    detail:
      "Served as Class Prefect and Event Head at Bishop Cotton Boys' School, directed the nationwide Synchronize 2018 Science & IT Fest, and organized department-level math competitions and hackathons at VIT."
  }
];

export const SKILL_GROUPS = [
  {
    title: 'Product Management & Strategy',
    items: [
      'GTM Strategy & Roadmapping',
      'Pricing & P&L Financial Modeling',
      'User Journey Mapping',
      'A/B Testing & CSAT Analytics',
      'Market Segmentation',
      'Business Case Development',
      'Aha! Roadmaps & Backlog Ownership'
    ]
  },
  {
    title: 'Project, Program & Engineering Management',
    items: [
      'Agile / Scrum Delivery (CSPO®)',
      'Scope, Schedule & Milestone Planning',
      'OKRs & Sprint Success KPIs',
      'Cross-Functional Stakeholder Alignment',
      'Risk & Compliance Governance',
      'Product Lifecycle Management (PLM)',
      'Team Coaching & Conflict Resolution'
    ]
  },
  {
    title: 'Technical, Data & AI Architecture',
    items: [
      'Python & JavaScript / React',
      'Go (Golang)',
      'SQL & Power BI',
      'Azure DevOps, JIRA & Salesforce',
      'BERT NLP & MLOps Pipelines',
      'TensorFlow & Scikit-Learn',
      'Rapid Prototyping & Capacitor CI/CD'
    ]
  }
];

export const CASE_STUDIES = [
  {
    id: 'medical-nlp',
    title: 'Clinical NLP: Automated Medical Note De-Identification',
    subtitle: 'BERT-Based Protected Health Information (PHI) Detection & Compliance MLOps Pipeline',
    category: 'Technical & AI Builds',
    date: '2025',
    organization: 'Healthcare AI & Privacy Compliance',
    role: 'AI Product & MLOps Engineer',
    visual: {
      src: `${import.meta.env.BASE_URL}projects/medical-nlp.jpg`,
      alt: 'Clinical NLP automated privacy shield masking unstructured medical document streams',
      caption: 'Automated BERT clinical de-identification pipeline masking sensitive patient identifiers at 99% accuracy'
    },
    heroStats: [
      { label: 'PHI Detection Accuracy', value: '99.0%' },
      { label: 'Compliance Audit Reduction', value: '-60% Manual Effort' },
      { label: 'Model Architecture', value: 'BERT NLP + MLOps' },
      { label: 'Regulatory Domain', value: 'Clinical Data Privacy' }
    ],
    summary:
      'Engineered a BERT-based Natural Language Processing (NLP) model and MLOps pipeline for automated Protected Health Information (PHI) detection, achieving 99% accuracy in clinical note de-identification and reducing manual privacy compliance review effort by 60%.',
    problem: [
      'Unstructured clinical notes contain sensitive patient identifiers that must be redacted before data can support medical research or AI workflows.',
      'Manual privacy compliance audits are labor-intensive, costly, and delay clinical dataset availability.',
      'Rule-based keyword redaction frequently misses context-dependent patient identifiers.'
    ],
    solutionPillars: [
      { name: 'Context-Aware BERT Classification', desc: 'Fine-tuned a bidirectional transformer model to identify contextual PHI entities across clinical notes with 99% accuracy.' },
      { name: 'Automated MLOps Pipeline', desc: 'Built an end-to-end ingestion, inference, redaction, and audit-logging pipeline for repeatable clinical processing.' },
      { name: '60% Audit Workload Reduction', desc: 'Automated high-confidence redactions so compliance reviewers focus exclusively on flagged edge cases.' }
    ],
    gtmStrategy: {
      headline: 'Automated Privacy Governance for Clinical Datasets',
      channels: [
        { channel: 'MLOps Pipeline Standardization', detail: 'Standardized clinical text preprocessing, entity masking, and compliance logging.' },
        { channel: 'Compliance Workflow Efficiency', detail: 'Cut manual audit cycles by 60% while sustaining 99% PHI detection accuracy.' }
      ],
      metrics: 'Achieved 99% accuracy in clinical note de-identification and reduced manual compliance audit time by 60%.'
    },
    financials: {
      headers: ['Metric', 'Manual / Legacy Baseline', 'BERT MLOps Solution', 'Business Impact'],
      rows: [
        ['De-Identification Accuracy', 'Vulnerable to human fatigue & regex gaps', '99.0% Automated Accuracy', 'Consistent clinical privacy compliance'],
        ['Manual Audit Effort', '100% manual review required', '-60% Audit Time Reduction', 'Faster clinical research turnaround'],
        ['Deployment Architecture', 'Ad-hoc scripts', 'Repeatable MLOps Pipeline', 'Scalable across healthcare datasets']
      ],
      note: 'Demonstrates applied NLP product engineering inside a regulated healthcare domain.'
    },
    takeaways: [
      'Applied contextual BERT NLP to resolve a high-friction healthcare data privacy bottleneck.',
      'Reduced manual compliance audit effort by 60% while maintaining 99% detection accuracy.'
    ]
  },
  {
    id: 'eeg-ml',
    title: 'Neurological Biometrics: EEG Cognitive State Classification',
    subtitle: 'End-to-End Machine Learning Pipeline for Decoding Cognitive States From Biometric Signals',
    category: 'Technical & AI Builds',
    date: '2024',
    organization: 'Biomedical Data Science & ML',
    role: 'Machine Learning Engineer',
    liveUrl: 'https://www.kaggle.com/code/nitinvedanand/eeg-confusion-prediction-full-eda-ml/edit',
    visual: {
      src: `${import.meta.env.BASE_URL}projects/eeg-ml.jpg`,
      alt: 'Multi-channel neurological EEG waveforms flowing through a neural network prism',
      caption: 'Multi-channel EEG signal processing and deep neural network classification achieving 98% accuracy'
    },
    heroStats: [
      { label: 'Classification Accuracy', value: '98.0%' },
      { label: 'Tech Stack', value: 'Python / TensorFlow' },
      { label: 'ML Library', value: 'Scikit-Learn + EDA' },
      { label: 'Codebase', value: 'Published on Kaggle' }
    ],
    summary:
      'Built an end-to-end machine learning pipeline in Python, TensorFlow, and Scikit-learn to preprocess raw neurological EEG datasets and classify cognitive confusion states with 98% accuracy.',
    problem: [
      'Raw multi-channel EEG signals are high-dimensional and noisy, making reliable cognitive state detection challenging.',
      'Achieving dependable generalization required thorough exploratory data analysis (EDA), signal normalization, and structured model benchmarking.'
    ],
    solutionPillars: [
      { name: 'Signal Preprocessing & Full EDA', desc: 'Cleaned, normalized, and analyzed multi-channel biometric time-series telemetry in Python.' },
      { name: 'Scikit-Learn & TensorFlow Benchmarking', desc: 'Trained and systematically compared classical machine learning classifiers against deep neural networks.' },
      { name: '98% Classification Accuracy', desc: 'Decoded cognitive confusion states from raw neurological signals with verified 98% accuracy.' }
    ],
    gtmStrategy: {
      headline: 'Reproducible Biometric Machine Learning Engineering',
      channels: [
        { channel: 'Feature Extraction & EDA', detail: 'Published full statistical and spectral signal exploration openly on Kaggle.' },
        { channel: 'Model Validation', detail: 'Cross-validated TensorFlow and Scikit-learn pipelines to confirm 98% classification accuracy.' }
      ],
      metrics: 'Verified 98% classification accuracy in decoding cognitive states from raw EEG biometric telemetry.'
    },
    financials: {
      headers: ['Stage', 'Stack', 'Task', 'Outcome'],
      rows: [
        ['1. Exploratory Data Analysis', 'Python, Pandas, Matplotlib', 'Signal distribution & noise filtering', 'Clean model-ready feature set'],
        ['2. Classical Machine Learning', 'Scikit-Learn', 'Feature scaling & baseline classification', 'Strong validation benchmarks'],
        ['3. Deep Learning', 'TensorFlow / Keras', 'Neural network training & evaluation', '98.0% Classification Accuracy']
      ],
      note: 'Complete reproducible notebook and source code published on Kaggle.'
    },
    takeaways: [
      'Engineered an end-to-end Python, TensorFlow, and Scikit-learn pipeline achieving 98% accuracy on noisy biometric signals.',
      'Translated complex sensor telemetry into structured, actionable cognitive classifications.'
    ]
  },
  {
    id: 'ocean-view-pil',
    title: 'Ocean View: Scan-to-Fit Snorkel Ecosystem (PIL)',
    subtitle: 'B2B2C Face-Scan Fitting App, Modular Mobile Kiosks & Rental Fleet Platform',
    category: 'Product & GTM Strategy',
    date: 'Fall 2026',
    organization: 'NC State Product Innovation Lab (Team Snorkel)',
    role: 'Product Architecture, Technical Specs, Prototyping & Risk/FMEA',
    visual: {
      coverSrc: `${import.meta.env.BASE_URL}projects/ocean-view-cover.jpg`,
      src: `${import.meta.env.BASE_URL}projects/ocean-view-blueprint.jpg`,
      contain: true,
      alt: 'Ocean View 6-step face-scan kiosk journey, anthropometric measurement diagram, and Ocean View Fit Card',
      caption: 'Ocean View 6-step kiosk workflow, 30+ point facial anthropometry diagram, and guest Fit Card (NC State PIL)'
    },
    heroStats: [
      { label: 'First Kiosk Set BOM', value: '$15,611 (-$3.4K)' },
      { label: '3-Kiosk Hardware', value: '$5,858 (-37%)' },
      { label: 'Mask Prototype BOM', value: '$200.61' },
      { label: 'US Snorkel Market', value: '7.7M / yr (SFIA)' }
    ],
    summary:
      'Co-designed Ocean View ("Scan once, fit perfectly, snorkel smarter") in NC State\'s Product Innovation Lab. Used Voice-of-Customer (VOC) evidence to persuade faculty to pivot away from an initial high-end AR and SOS-button snorkel concept to a brand-neutral B2B2C face-scan fitting app and 3-module portable kiosk ecosystem solving the real fit and leaking problem. Owned customer-to-technical specification mapping, iterative prototyping, BOM value engineering (-$3,433 first-set savings), and FMEA risk and biometric privacy governance.',
    problem: [
      'Inconsistent Rental Fit: Vacationers guess mask sizes from shared dockside bins, causing leaks and fogging (3.8/5 pain severity in our 30-person survey) and diminishing excursion quality.',
      'Peak-Day Operational Bottlenecks: Dive shops and resorts lose valuable staff minutes per guest fitting and swapping gear while managing sanitation and inventory loss on peak cruise days (up to 13,000 guests/day).',
      'Market Gap for Operators: Existing face-scan tools (Cressi MaskFit AR, Oceans Optics) serve single-brand retail catalogs only. Rental operators lacked a brand-neutral fitting, check-in, and fleet tracking workflow.'
    ],
    solutionPillars: [
      {
        name: '1. Privacy-First Face-Scan Fitting App',
        desc: 'Performs on-device facial measurement via smartphone depth sensing (no face photos stored, with BIPA-aware consent) to match exact mask sizes and generate a scannable pre-check-in code.'
      },
      {
        name: '2. 3-Module Portable Kiosk Architecture',
        desc: 'Boat-transportable aluminum kiosk system: Kiosk A (Scan & Fit, $3,422), Kiosk B (4-Size Storage & 48-Port Charging, $1,211), and Kiosk C (RFID Return & Automated Wash, $1,225).'
      },
      {
        name: '3. Modular Smart Mask Upgrade Ecosystem',
        desc: 'Prototyped at a $200.61 retail BOM (ESP32-S3 MCU, 12MP Sony IMX708 wide POV camera, bone-conduction audio, LoRa/GPS) to unlock paid guest POV photo and marine species-ID upgrades synced on return.'
      },
      {
        name: '4. Weighted Pugh Selection & Cost Engineering',
        desc: 'Evaluated concepts across Manufacturability (20%), User Satisfaction (30%), Technical Feasibility (25%), and Cost (25%). Advanced ideal fit (3.62), comfort (3.70), and modular storage (4.21) while eliminating low-feasibility AR displays (1.82) and motorized mounts.'
      },
      {
        name: '5. FMEA Risk, Sanitation & Privacy Governance',
        desc: 'Established fallbacks for scan mismatches, saltwater ingress, remote kiosk uptime, hygiene turnaround, and biometric compliance, limiting OEM data monetization strictly to anonymized aggregate sizing trends.'
      }
    ],
    gtmStrategy: {
      headline: '"Scan Once, Fit Perfectly, Snorkel Smarter": Phased B2B2C Rollout',
      channels: [
        {
          channel: 'Year 1: Independent Dive Operator Pilots',
          detail: 'Deploy the fitting app and 1 kiosk set (48 sized masks) across 2–3 dive operators on discounted 3–6 month pilots to validate check-in time savings, first-time fit rate, and swap reduction.'
        },
        {
          channel: 'Year 2: Regional Expansion & Guest Upgrade Revenue',
          detail: 'Scale through PADI dive shop networks and DEMA Show buyers while activating paid guest camera and dive-log upgrades with operator revenue sharing.'
        },
        {
          channel: 'Year 3–4+: Resorts, Cruise Islands & OEM Insights',
          detail: 'Expand into resort water-sports teams and cruise private islands (building on precedents such as Celebration Key), onboard multi-brand mask partners, and launch anonymized sizing analytics for OEMs.'
        }
      ],
      metrics: 'Tracked via first-time fit rate, check-in minutes saved per guest, mask swap and loss reduction, upgrade attach rate, and guest CSAT across 5%–20% cruise and resort snorkel participation.'
    },
    financials: {
      headers: ['Cost / Model Component', 'Prior Estimate', 'Value-Engineered Base', 'Engineering & Business Impact'],
      rows: [
        ['Kiosk A: Scan & Fitting', '$6,850+', '$3,422', 'Replaced $5K display with $672 27" PCAP touchscreen + lockable manual mount'],
        ['Kiosk B: Storage & 48-Port Charge', 'Off-shelf $3,691+', '$1,211', 'In-house 48-port 5V charging ($450) + 4-size drawer assembly'],
        ['Kiosk C: RFID Return & Wash', 'Custom quote', '$1,225', 'Marine 5052 aluminum + UHF RFID ($75) + automated wash assembly ($600)'],
        ['Mask Fleet (48 Units @ $203.20)', '$9,754', '$9,754', 'Silicone ($2) + ultra-clear lens ($1.20) + modular electronics ($200)'],
        ['Total First Kiosk Set (3 Kiosks + 48 Masks)', '$19,044', '$15,611', 'Saved $3,433 (-18%) total; sensitivity modeled $15.4K–$21.3K']
      ],
      note: 'Multi-stream B2B2C revenue model combining operator software subscriptions, kiosk purchase or lease options, guest camera upgrade revenue sharing, and anonymized OEM sizing analytics.'
    },
    takeaways: [
      'Translated Voice-of-Customer research (30-person survey and 4 user interviews) into ranked engineering specifications and weighted Pugh selection matrices.',
      'Value-engineered the 3-kiosk hardware BOM down by $3,433 (-37% on kiosk hardware) across Low, Base, High, and outsourced fabrication sensitivity models.',
      'Executed a strategic product pivot from standalone hardware to a brand-neutral B2B2C fitting and fleet ecosystem built with BIPA-aware privacy by design.'
    ]
  },
  {
    id: 'openai-smb',
    title: 'OpenAI: ChatGPT Business ("The Missing Middle")',
    subtitle: 'Product Architecture, Flat-Rate Pricing & Embedded GTM Strategy for the $47B US SMB Market',
    category: 'Product & GTM Strategy',
    date: 'April 2026',
    organization: 'OpenAI Strategic Growth Initiative',
    role: 'Product Strategy, GTM & 3-Year Financial Modeling',
    visual: {
      src: `${import.meta.env.BASE_URL}projects/openai-smb.jpg`,
      alt: 'Central AI node connecting embedded commerce, accounting, and CRM small business platforms',
      caption: 'Embedded SMB platform strategy connecting ChatGPT Business ($79 flat rate) inside Shopify, QuickBooks, and HubSpot'
    },
    heroStats: [
      { label: 'US SMB TAM', value: '$47B (33.2M SMBs)' },
      { label: 'Flat-Rate Pricing', value: '$79 / month' },
      { label: '3-Year Revenue', value: '$1.21B' },
      { label: '3-Year Op. Profit', value: '$648M (115% ROI)' }
    ],
    summary:
      'While OpenAI leads consumer AI and Fortune 500 enterprise adoption, 33.2 million US small businesses remain underserved in "The Missing Middle." Individual $20 plans lack team controls, while Enterprise plans carry heavy IT overhead and long sales cycles. Designed ChatGPT Business ($79/month flat rate) with embedded partner distribution to target a 5M SAM and capture 587K–650K accounts by Year 3.',
    problem: [
      'Enterprise plans ($60–$100/user) involve 6-month sales cycles, while government procurement stretches 18–36 months.',
      'Individual plans ($20/month) experience high churn and offer no shared workspaces or administrative oversight.',
      'Small business owners wear 6–8 operational hats and face severe bandwidth limits. 78% report willingness to pay for AI that saves at least 5 hours per week.'
    ],
    solutionPillars: [
      { name: 'Business Memory', desc: 'Maintains persistent context across brand voice, operational policies, and recurring projects automatically.' },
      { name: 'SMB Workflow Templates', desc: 'Turnkey workflows for local SEO, payroll summaries, contract reviews, and inventory alerts.' },
      { name: 'Native 1-Click Integrations', desc: 'Direct synchronization with Shopify, Intuit QuickBooks, and HubSpot dashboards.' },
      { name: 'Shared Team Workspace', desc: 'Streamlined departmental collaboration without complex enterprise IT administration.' },
      { name: '5-Minute Guided Onboarding', desc: 'Requires zero prompt engineering and is tailored for busy, non-technical business operators.' }
    ],
    gtmStrategy: {
      headline: '"Do Not Sell to SMBs. Embed in the Platforms They Already Trust."',
      channels: [
        { channel: 'Platform Embed Partnerships (40% of Acquisition)', detail: 'Native distribution inside Shopify, Intuit, and HubSpot at $95 CAC ($8M/year budget plus 15% revenue share for the first 6 months).' },
        { channel: 'Trusted Advisor Network (30% of Acquisition)', detail: 'Partner with 10,000 accountants and small business consultants ($200 MDF per partner; $5M/year budget).' },
        { channel: 'Performance Marketing (30% of Acquisition)', detail: '$4M/year B2B search advertising and $2M/year targeted LinkedIn campaigns focused on measurable weekly time savings.' }
      ],
      metrics: 'Blended 3-year CAC stabilizes at $145/account. Built-in ROI reporting drives 85% annual retention compared to the 72% SMB SaaS benchmark.'
    },
    financials: {
      headers: ['Metric', 'Year 1', 'Year 2', 'Year 3', '3-Yr Consolidated'],
      rows: [
        ['Active Accounts', '75,000', '251,000', '587,000', '13% SAM Penetration'],
        ['Gross Revenue', '$85.5M', '$316.0M', '$810.0M', '$1.21 Billion'],
        ['Operating Profit', '$31.8M', '$161.0M', '$455.0M', '$648.0 Million'],
        ['Operating Margin', '37%', '51%', '56%', '115% Total ROI']
      ],
      note: 'Stress-tested against a 50% slower growth downside case while still delivering $298M in operating profit. Saving 17–25 hours/week at $50/hour delivers $3,400–$5,000/month in operational value against a $79/month subscription.'
    },
    takeaways: [
      'Resolved the SMB CAC:LTV trap by replacing outbound sales with embedded distribution inside Shopify, Intuit, and HubSpot.',
      'Anchored flat $79/month pricing on verified weekly bandwidth recovery (17–25 hours/week).',
      'Built a 3-year P&L projection reaching $1.21B in cumulative revenue and 56% Year 3 operating margins.'
    ]
  },
  {
    id: 'nvidia-rubin',
    title: 'NVIDIA Rubin Platform: "Control Over Scale"',
    subtitle: 'Three-Year Sovereign AI Infrastructure, Allocation & Pricing Strategy',
    category: 'Product & GTM Strategy',
    date: 'Spring 2026',
    organization: 'NVIDIA Strategic Case Study',
    role: 'Platform Strategy, Pricing & Ecosystem Moats',
    visual: {
      src: `${import.meta.env.BASE_URL}projects/nvidia-rubin.jpg`,
      alt: 'Liquid-cooled next-generation sovereign AI supercomputer data center racks with optical interconnects',
      caption: '7-chip NVL72 / NVL144 AI Factory rack architecture powering a 3-year sovereign allocation moat'
    },
    heroStats: [
      { label: 'Architecture', value: '7-Chip AI Factory' },
      { label: 'Yr 1 Sovereign Target', value: '$30B → $50B+' },
      { label: 'Customer ROI', value: '$5B Rev / $100M Spent' },
      { label: 'Efficiency Gain', value: '10x Lower Cost/Token' }
    ],
    summary:
      'Rubin is not a single GPU generation. It is an integrated 7-chip data center architecture (Vera Rubin GPU, Vera CPU, ConnectX-9 SuperNIC, Spectrum-6 Ethernet, NVLink 6 Switch, BlueField-4 DPU, and Groq 3 LPX in NVL72/NVL144 racks). Formulated a "Control Over Scale" strategy prioritizing Sovereign Nations and Frontier AI Labs in Year 1 while excluding cloud hyperscalers from direct hardware ownership to establish a 10-year ecosystem moat.',
    problem: [
      'The Hyperscaler Paradox: AWS (Trainium), Google (TPU v7), and Microsoft (Maia) are NVIDIA\'s largest buyers while simultaneously developing competing custom silicon.',
      'Blackwell Demand Protection: Premature public launch announcements risk stalling near-term enterprise orders for current Blackwell systems.',
      'Compressing Hardware Cycles: Silicon leads reset every 18 months, requiring NVIDIA to transition from a component supplier to long-term national AI infrastructure.'
    ],
    solutionPillars: [
      { name: 'Layer 1: Complete Rack-Only Sales', desc: 'Offer Rubin exclusively as complete $10M–$15M racks (NVL72 / NVL144), bundling InfiniBand, NVLink 6, and ConnectX-9 into every transaction.' },
      { name: 'Layer 2: Negotiated Strategic Pricing', desc: 'Eliminate public list pricing so commercial terms reward multi-year strategic alignment rather than raw order volume.' },
      { name: 'Layer 3: Sovereign AI Diplomacy', desc: 'Allocate priority capacity to allied nations (UK £11B, Japan, UAE, France, India $1.25B, S. Korea 250K+ GPUs) tied to joint AI factory agreements.' },
      { name: 'Layer 4: Mandatory 3-Year Platform Bundle', desc: 'Attach a required 3-year AI Enterprise software subscription, InfiniBand support, and CUDA access tier to every rack.' },
      { name: '18-Month Switching Cost Progression', desc: 'Advances customers from hardware deployment (Months 1–3) through CUDA optimization (Months 4–9) and InfiniBand standardization (Months 10–15) to durable platform commitment (Months 16–24+).' }
    ],
    gtmStrategy: {
      headline: '"Reveal, Not Launch": 36-Month Phased Rollout',
      channels: [
        { channel: 'Year 1: Entrench (H2 2026 – H2 2027)', detail: 'Sell directly to 8–10 Sovereign Nations and leading AI labs (OpenAI, Anthropic 1GW commitment, xAI, Mistral), keeping OEM channels focused on Blackwell.' },
        { channel: 'Year 2: Expand (H2 2027 – H2 2028)', detail: 'Provide cloud hyperscalers Rubin access exclusively via DGX Cloud (no direct hardware ownership) while authorizing Dell, HPE, and Lenovo for enterprise racks toward $10B+ AI software ARR.' },
        { channel: 'Year 3: Lock (H2 2028 – H2 2029)', detail: 'Capture Year 1 renewal cycles and operate Sovereign AI Factory joint ventures across 6+ nations as recurring software revenue surpasses hardware revenue.' }
      ],
      metrics: 'Anchored by three compounding advantages: Software Gravity (18 years of CUDA and 6M developers), sovereign political switching costs, and a $50B–$100B replication barrier.'
    },
    financials: {
      headers: ['Strategic Phase', 'Primary Allocation', 'Channel Model', 'Key Financial Milestone'],
      rows: [
        ['Year 1: Entrench', 'Sovereigns & Frontier Labs', '100% Direct + 3-Yr Bundle', 'Sovereign AI Revenue: $30B → $50B+'],
        ['Year 2: Expand', 'DGX Cloud + Enterprise OEMs', 'Direct + Dell/HPE/Lenovo', 'AI Enterprise ARR Surpasses $10B+'],
        ['Year 3: Lock', 'Global Renewals & Sovereign JVs', 'Full Ecosystem Lock-in', 'Software Revenue > Hardware Revenue'],
        ['Unit Economics', 'NVL144 Rack ($10M–$15M)', '10x Lower Cost/Token vs Blackwell', '$5B Token Revenue per $100M Invested']
      ],
      note: 'Trades near-term Year 1 hyperscaler volume to slow rival custom silicon adoption and cement a 10-year sovereign advantage.'
    },
    takeaways: [
      'Reframed competitive analysis from individual GPU speed to full 7-chip data center systems and 24-month switching costs.',
      'Distinguished silicon price competition (such as AMD MI350) from ecosystem gravity backed by 6 million CUDA developers.',
      'Sequenced distribution channels (Direct → DGX Cloud/OEM → Sovereign JVs) to safeguard active Blackwell demand.'
    ]
  },
  {
    id: 'caterpillar-taas',
    title: 'Caterpillar Inc.: Throughput-as-a-Service (TaaS)',
    subtitle: 'Transforming Autonomous Haulage Systems (Cat 793/797) into High-Margin Recurring Revenue',
    category: 'Systems, PLM & Supply Chain',
    date: 'April 2026',
    organization: 'Caterpillar Strategic Blueprint',
    role: 'Service Architecture, IoT/MLOps & Corporate Finance',
    visual: {
      src: `${import.meta.env.BASE_URL}projects/caterpillar-taas.jpg`,
      alt: 'Autonomous mining haul truck transmitting telemetry arcs to a remote digital control hub',
      caption: 'Hub & Spoke autonomous haulage telemetry connecting Cat 793 fleets to Helios AI remote operations'
    },
    heroStats: [
      { label: 'Cost of Mine Downtime', value: '$50K / hr / truck' },
      { label: 'Fleet ARR (50 Trucks)', value: '$80M / year' },
      { label: 'Mine Operator ROI', value: '4x ($150M Recovered)' },
      { label: 'Asset LTV Expansion', value: '$3.5M → $10M+' }
    ],
    summary:
      'In Tier-1 mines running 8,760 hours per year, a 600-ton autonomous Cat 793 truck generates 4TB of daily telemetry and requires sub-20ms network latency. While autonomy lifts utilization by 15–20%, digital faults trigger immediate safety stops where a 5-hour technician dispatch costs $250,000 in lost ore. Architected a "Hub & Spoke" support model and Throughput-as-a-Service (TaaS) pricing that triples asset LTV and aligns dealers around 95%+ uptime.',
    problem: [
      'Zero-Slack Operating Economics: Every idle hour for a Cat 793 costs $50,000 in lost mine output ($2.5M/hour across a 50-truck fleet). Operators require guaranteed haulage uptime, not merely heavy equipment.',
      'Slow Field Dispatch Cycles: Physical technician dispatches take 4–6 hours ($200K–$300K lost before diagnostics begin) for software faults resolvable remotely in 5 minutes.',
      'Misaligned Dealer Incentives: Traditional dealers generate 30% margins on replacement parts and labor, earning the highest revenue when customer machinery breaks down.'
    ],
    solutionPillars: [
      { name: 'The Digital Hub (Cat HQ & Remote NOCs)', desc: 'Powered by Helios AI to resolve 60% of autonomous software fault codes remotely via over-the-air updates within 5 minutes, saving $250K per incident.' },
      { name: 'The Predictive Spoke (Local Dealers)', desc: '$25M joint investment to upskill field mechanics into certified Systems Integrators who execute predictive maintenance during scheduled downtime.' },
      { name: 'Throughput-as-a-Service (TaaS) Pricing', desc: '$600K/year base uptime SLA plus a $0.20/ton performance fee (~5M tons/year = $1M), generating $1.6M ARR per truck ($80M ARR per 50-truck fleet).' },
      { name: 'Balance-Sheet Financing ("Swallowing the Fish")', desc: 'Cat Financial acquires trucks from Cat Manufacturing at $4.5M build cost and leases haulage capacity as OpEx, breaking even in 3.5–4 years and expanding LTV from $3.5M to $10M+.' },
      { name: 'Dealer Uptime Alignment', desc: 'Dealers share the $600K base SLA and $0.20/ton bonus while absorbing unscheduled failure part costs, ensuring profitability depends entirely on uptime.' }
    ],
    gtmStrategy: {
      headline: 'Phased Implementation Roadmap (2026–2030+)',
      channels: [
        { channel: 'Phase 1: Foundation & Upskilling (2026–2027)', detail: 'Deploy Helios AI across active autonomous fleets, launch the $25M Systems Integrator certification, and introduce Uptime Guarantees.' },
        { channel: 'Phase 2: Ring-Fenced TaaS Pilots (2028–2029)', detail: 'Execute zero-upfront-CapEx TaaS pilots at greenfield mining sites and validate the 4-year cash-flow crossover through Cat Financial.' },
        { channel: 'Phase 3: Broad Commercialization (2030+)', detail: 'Establish TaaS as the default contract model for ultra-class fleets, co-finance with mega-dealers (WesTrac, Finning), and expand into auxiliary equipment.' }
      ],
      metrics: 'Raises fleet availability from 85% to 95% (+1,000 operating hours/year and 30% less downtime), recovering $150M in mine revenue across a 50-truck fleet (4x Customer ROI).'
    },
    financials: {
      headers: ['Unit Economics Component (Per Truck / Yr)', 'Traditional Model', 'TaaS Blueprint', 'Strategic Impact'],
      rows: [
        ['Internal Cost to Serve', 'Reactive / Variable', '$570,000 / yr', '$50K HW + $200K Labor + $20K Cloud + $300K Parts'],
        ['Base Subscription (Uptime SLA)', 'Transactional CapEx', '$600,000 / yr', 'Covers Remote NOC, Helios AI & preventive service'],
        ['Performance Premium ($0.20/ton)', '$0', '$1,000,000 / yr', 'Based on 5M tons hauled annually per truck'],
        ['Total Annual Revenue / Truck', '$300K – $700K', '$1.60 Million ARR', '10-Yr Asset LTV expands from $3.5M to $10M+']
      ],
      note: 'Shifts the $6M truck from the mine operator\'s capital budget (CapEx) to operating expense (OpEx) while tripling 10-year lifetime asset value.'
    },
    takeaways: [
      'Identified how cyber-physical autonomy shifts failure modes from mechanical wear to sub-20ms network and software stops.',
      'Realigned incentives across 160+ global dealers so financial upside comes from predictive uptime rather than reactive part failures.',
      'Structured "Swallowing the Fish" financing via Cat Financial to bridge the upfront CapEx-to-OpEx transition.'
    ]
  },
  {
    id: 'tesla-cybertruck',
    title: 'Tesla Cybertruck: Product Lifecycle Management (PLM)',
    subtitle: 'Evaluation of Engineering Tradeoffs, Manufacturing Risk & Market Fit (EM 507)',
    category: 'Systems, PLM & Supply Chain',
    date: 'Spring 2026',
    organization: 'Product Lifecycle Management (EM 507)',
    role: 'PLM Analysis, Engineering Tradeoffs & Roadmapping',
    visual: {
      src: `${import.meta.env.BASE_URL}projects/tesla-cybertruck.jpg`,
      alt: 'Angular stainless-steel pickup industrial wireframe blueprint on dark engineering grid',
      caption: 'PLM structural blueprint analyzing stainless exoskeleton tradeoffs, air-bending ramp risks, and Dual-Roadmap recovery'
    },
    heroStats: [
      { label: '2025 Sales Drop', value: '-48% (20,237 units)' },
      { label: 'Capacity Utilization', value: '~16% of Target' },
      { label: 'Safety Recalls', value: '10 Campaigns' },
      { label: 'Cancelled Contracts', value: '~$3B by 2026' }
    ],
    summary:
      'Announced in 2019 and delivered in late 2023, the Tesla Cybertruck combined sports-car acceleration (<3s 0–60 mph), a 48V electrical bus, and an unpainted cold-rolled stainless steel exoskeleton. This PLM case study evaluates how prioritizing factory innovation storytelling over mainstream utility produced compounding engineering tradeoffs, contributing to a 48% sales decline in 2025, 10 safety recalls, and $20,000+ minor repair costs.',
    problem: [
      'Misaligned Segment Focus: Optimized for early adopters and lifestyle buyers while overlooking commercial fleets and contractors who prioritize practical bed access and affordable serviceability.',
      'Schedule & Price Escalation: Launch slipped 4 years (2019 to late 2023) while starting prices rose from under $40,000 to $60,990+.',
      'Early Adopter Saturation: Sales dropped 48% from 38,965 units in 2024 to 20,237 in 2025 alongside 10 safety recalls, including 46,000 vehicles affected by trim delamination and pedal defects.'
    ],
    solutionPillars: [
      { name: 'Tradeoff 1: Stainless Steel Exoskeleton', desc: 'Eliminated the $400M–$600M paint shop, but enforced flat panel geometry, drove $20,000+ minor collision repairs, and excluded third-party body shops.' },
      { name: 'Tradeoff 2: High-Pressure Air-Bending', desc: 'Novel forming process for shaping ultra-hard steel without cracking, yet introduced production bottlenecks and ~$3B in cancelled supplier contracts.' },
      { name: 'Tradeoff 3: 48V Bus & Steer-by-Wire', desc: 'Meaningful engineering advances that reduced wiring mass and tightened turning radius, while adding software validation risk.' },
      { name: 'Recommendation 1: Dual-Roadmap Architecture', desc: 'Maintain the Stainless Flagship as an innovation halo while introducing a conventional aluminum/steel work variant under $50K for fleets and mainstream truck buyers.' },
      { name: 'Recommendation 2: Design for Serviceability', desc: 'Integrate modular replaceable panels, third-party repair documentation, and insurance cost modeling from Day 1 while staging novel factory processes beside proven fallbacks.' }
    ],
    gtmStrategy: {
      headline: 'Engineering Management & Lifecycle Governance Framework',
      channels: [
        { channel: 'Launch Phase (2023–2024): Production Ramp Risk', detail: 'Maturing air-bending, 48V electronics, and new battery cells simultaneously created compounding ramp delays.' },
        { channel: 'Growth Phase (2024–2025): Mainstream Resistance', detail: 'Broader buyers pushed back on towing range losses, $60,990+ pricing, expiration of the $7,500 tax credit, and elevated insurance premiums.' },
        { channel: 'Maturity Phase (2026+): Ownership Cost Pressure', detail: 'Proprietary repair bottlenecks and actuarial insurance increases forced a $15K Cyberbeast price cut to $99,990.' }
      ],
      metrics: 'Core PLM Principle: Factory cost reductions (such as removing a paint shop) erode market adoption if they shift disproportionate repair and insurance costs onto the customer.'
    },
    financials: {
      headers: ['Design Decision', 'Benefit Realized', 'Lifecycle Cost Incurred', 'Net PLM Assessment'],
      rows: [
        ['Stainless Exoskeleton', 'Eliminated $400–600M paint shop; strong brand halo', '$20K+ minor repairs; 46K trim recall; high insurance', 'Effective for niche fans; negative for mass market'],
        ['Air-Bending Stamping', 'Formed hard 300-series steel without cracking', '4-yr ramp delay; ~$3B cancelled supply contracts', 'High execution risk; poor ROI at low volume'],
        ['Steer-by-Wire System', 'Tighter turning radius; digital responsiveness', 'Software validation complexity; unfamiliar feel', 'Positive for tech buyers; neutral for fleets'],
        ['48V Electrical Bus', 'Lower wiring weight; mobile V2L power export', 'Initial supplier lead-time constraints', 'Durable long-term industry advancement']
      ],
      note: 'Benchmarked against the Ford F-150 Lightning, which retained conventional aluminum body panels to preserve repair accessibility and lower ownership friction.'
    },
    takeaways: [
      'Demonstrated how stacking unbuffered structural and manufacturing innovations simultaneously generates compounding lifecycle risk.',
      'Formulated a Dual-Roadmap turnaround strategy balancing flagship brand equity with sub-$50K commercial fleet demand.',
      'Built a PLM governance checklist integrating serviceability and insurance cost modeling into initial product requirements.'
    ]
  },
  {
    id: 'nexaflow-cascade',
    title: 'NexaFlow Logistics: The Cascade Interceptor',
    subtitle: 'Executive Proposal for Multi-Agent AI Supply Chain Orchestration',
    category: 'Product & GTM Strategy',
    date: '2026',
    organization: 'NexaFlow Logistics Board Proposal',
    role: 'AI Product Architecture & Business Case Lead',
    visual: {
      src: `${import.meta.env.BASE_URL}projects/nexaflow-cascade.jpg`,
      alt: 'Automated logistics fulfillment hub orchestrated by four interconnected AI decision nodes',
      caption: '4-Brain agentic supply chain orchestration integrating SAP, WMS, and 6 Carrier APIs for 8-day payback'
    },
    heroStats: [
      { label: 'Total Investment Ask', value: '$300,000' },
      { label: 'ROI Payback Period', value: '8 Days (192 Hrs)' },
      { label: 'Order Volume Scale', value: '25,000 Orders/Day' },
      { label: 'Return-to-Resale Cycle', value: '11 Days → 2 Days' }
    ],
    summary:
      'At 25,000 daily orders, manual logistics decisions and static rules were steadily eroding NexaFlow\'s margins across forecasting, warehouse output, returns, and carrier selection. Architected and pitched "The Cascade Interceptor," an autonomous 4-Brain multi-agent system integrating across SAP, WMS, and 6 Carrier APIs that recovers its $300K MVP investment in 8 days (192 hours).',
    problem: [
      'Forecasting Leakage: Inventory placement decisions operated at just 60% accuracy.',
      'Warehouse Throughput Deficit: Fulfillment centers ran 30% below board targets due to unpredicted floor congestion.',
      'Restocking Lag & Carrier Waste: An 11-day return-to-resale cycle diminished resale value, while suboptimal carrier routing lost $1.60 per order.'
    ],
    solutionPillars: [
      { name: '1. Carrier Brain (<1s Routing)', desc: 'Selects optimal shipping carriers in under 1 second using historical failure memory, correcting rural routing errors and recovering $1.60 per order.' },
      { name: '2. Warehouse Brain (60-Min Lookahead)', desc: 'Forecasts fulfillment congestion 60 minutes ahead and reallocates labor and order flow to close the 30% throughput deficit.' },
      { name: '3. Returns Brain (11 Days → 2 Days)', desc: 'Compresses return-to-resale turnaround from 11 days to 2 days by reserving shelf capacity early using return-probability models.' },
      { name: '4. Shadow Buyer (Proactive Supply)', desc: 'Secures backup supplier inventory ahead of formal delay notices, closing upstream supply chain visibility gaps.' }
    ],
    gtmStrategy: {
      headline: '"We Did Not Give NexaFlow a Better Dashboard. We Gave It Eyes."',
      channels: [
        { channel: '6-Month System Integration', detail: 'Targeted deployment integrating directly with SAP ERP, Warehouse Management Systems (WMS), and 6 major Carrier APIs.' },
        { channel: 'Proprietary Operational Data Moat', detail: 'Within 12 months, historical failure and routing telemetry compounds into a proprietary operational asset off-the-shelf SaaS cannot replicate.' }
      ],
      metrics: 'A $300K capital investment achieves full payback within 192 hours (8 days) of live operation at 25,000 daily orders.'
    },
    financials: {
      headers: ['Operational Failure Node', 'Legacy Baseline', 'Cascade Interceptor Target', 'Financial & Operational Impact'],
      rows: [
        ['Carrier Misassignment', 'Losing $1.60 / order', '<1s optimal carrier match', 'Stops up to $40,000/day in leakage at 25K orders'],
        ['Warehouse Throughput', '30% below board target', '60-min predictive rerouting', 'Closes fulfillment bottleneck without new CapEx'],
        ['Return-to-Resale Lag', '11-day processing cycle', '2-day automated cycle', 'Unlocks 9 days of working capital & resale velocity'],
        ['MVP Investment Ask', '$300,000 Total CapEx', '192-Hour (8-Day) Payback', 'Full 4-Brain deployment across SAP, WMS & 6 Carriers']
      ],
      note: 'Shifts logistics teams from passive dashboard monitoring to autonomous, real-time execution.'
    },
    takeaways: [
      'Consolidated four recurring operational margin leaks into a unified 4-Brain multi-agent product architecture.',
      'Delivered an executive board proposal grounded in daily recovery economics and an 8-day (192-hour) payback window.'
    ]
  },
  {
    id: 'jwst-csa',
    title: 'James Webb Space Telescope (JWST) & CSA',
    subtitle: 'Mission-Critical Supply Chain Risk, Precision Engineering & Program Governance',
    category: 'Systems, PLM & Supply Chain',
    date: '2026',
    organization: 'Aerospace Systems & Supply Chain Case Study',
    role: 'Program Risk Governance & Systems Architecture',
    visual: {
      src: `${import.meta.env.BASE_URL}projects/jwst-csa.jpg`,
      alt: 'Golden hexagonal infrared space telescope primary mirror with cyan optical precision rays',
      caption: 'Deep-space optical stability governed by the NASA-CSA Structured Liaison Model and 40K cryogenic testing'
    },
    heroStats: [
      { label: 'Pointing Precision', value: '1/1,000,000th Deg' },
      { label: 'Operating Temp', value: '~40K (-240°C)' },
      { label: 'CSA Instruments', value: 'FGS + NIRISS' },
      { label: 'Orbit Reliability', value: 'Zero-Failure Mandate' }
    ],
    summary:
      'A program governance study of the Canadian Space Agency\'s (CSA) contribution to the James Webb Space Telescope, manufactured by COM DEV (Honeywell). While NIRISS enabled exoplanet spectroscopy, the Fine Guidance Sensor (FGS) was mission-essential because it operated inside the real-time pointing control loop required for every observation. Evaluated how NASA and CSA managed single-source supply fragility, a mid-program cryogenic test failure (redesigning TFI into NIRISS), and zero-serviceability constraints.',
    problem: [
      'Single-Source Concentration: Leveraging CSA and COM DEV\'s heritage from the FUSE mission lowered early technical uncertainty, yet left the program reliant on a single supplier with no backup.',
      'Tightly Coupled Single Point of Failure: Because FGS feeds real-time pointing corrections into the spacecraft control loop at millionth-of-a-degree precision, any drift disables the entire observatory.',
      'Extreme Operating Environment & Redesign: Hardware had to perform at ~40 Kelvin (-240°C) with zero possibility of orbital repair. Midway through development, the Tunable Filter Imager (TFI) failed cryogenic qualification and had to be redesigned into NIRISS.'
    ],
    solutionPillars: [
      { name: '1. Structured Liaison Governance Model', desc: 'Embedded dedicated NASA engineers with Canadian teams as technical and cultural bridges to accelerate cross-border issue resolution.' },
      { name: '2. Exhaustive 40K Cryogenic Qualification', desc: 'Rigorous cryogenic testing uncovered the TFI flaw prior to flight, enabling the successful redesign into NIRISS before launch.' },
      { name: '3. Zero-Defect Quality Discipline', desc: 'Enforced rigorous quality governance from step one, treating every optical assembly and HgCdTe detector as irreplaceable.' },
      { name: '4. Full-Spacecraft Loop Validation', desc: 'Validated FGS end-to-end inside the full spacecraft attitude control loop rather than relying strictly on isolated component tests.' },
      { name: '5. Formal Executive Risk Escalation', desc: 'Clear escalation pathways prevented localized technical schedule slips from compounding into mission-level failure.' }
    ],
    gtmStrategy: {
      headline: '5 Transferable Program Governance Lessons for Frontier Engineering',
      channels: [
        { channel: 'Capability Optimization vs. Supply Resilience', detail: 'Selecting a single proven vendor reduces near-term schedule risk but introduces lasting structural fragility.' },
        { channel: 'Mission-Essential vs. Mission-Enhancing Oversight', detail: 'Subsystems embedded inside real-time control loops (FGS) require proportionally stricter governance and test budgets than additive science tools (NIRISS).' },
        { channel: 'Testing Rigor vs. Structural Redundancy', detail: 'Exhaustive testing successfully mitigated single-source risk on JWST, yet surviving risk exposure is not equivalent to structural resilience.' }
      ],
      metrics: 'Launched December 25, 2021, delivering flawless orbital precision across all deep-space observations.'
    },
    financials: {
      headers: ['Program Dimension', 'FGS (Fine Guidance Sensor)', 'NIRISS (Near-IR Imager & Spectrograph)', 'Governance Implication'],
      rows: [
        ['Strategic Role', 'Mission-Essential (Pointing Backbone)', 'Mission-Enhancing (Exoplanet Science)', 'FGS runs inside the active real-time control loop'],
        ['Technical Precision', '1-millionth of a degree pointing', 'High-contrast spectroscopy at ~40K', 'Micron-level optical alignment under cryo contraction'],
        ['Mid-Program Pivot', 'Required full system re-validation', 'Redesigned from failed TFI instrument', 'Cryogenic testing caught the TFI flaw pre-launch'],
        ['Supply Chain Profile', 'Single-source (COM DEV / Honeywell)', 'Low-yield HgCdTe semiconductor detectors', 'Mitigated via NASA-CSA Structured Liaison Model']
      ],
      note: 'Demonstrates how complex international engineering programs balance supplier heritage against single-point architectural exposure.'
    },
    takeaways: [
      'Distinguished mission-essential infrastructure (FGS) from mission-enhancing features (NIRISS) to allocate risk governance proportionally.',
      'Codified the "Structured Liaison Model" as a repeatable governance pattern for cross-organizational engineering programs.'
    ]
  }
];

export const CERTIFICATIONS = [
  {
    id: 'shelton-interdisciplinary',
    name: 'Thriving in Interdisciplinary Teams Workshop Series',
    provider: 'Shelton Leadership Center, NC State',
    certId: 'NC State Shelton Leadership Center Graduate',
    issued: 'March 2026',
    validUntil: 'No Expiration',
    status: 'Graduated & Verified',
    programUrl: 'https://sheltonleadership.ncsu.edu/thriving-in-interdisciplinary-teams-workshop-series/',
    postUrl: 'https://lnkd.in/p/egMFc8hh',
    summary:
      'Completed a 4-module values-based leadership series focused on psychological safety, ethical collaboration, and translating technical ideas across disciplines.',
    modules: [
      {
        title: 'Defining My Contributions',
        detail: 'Aligned personal values and engineering strengths with team roles while recognizing and elevating diverse peer expertise.'
      },
      {
        title: 'Building Interdisciplinary Team Culture',
        detail: 'Applied practical strategies to cultivate psychological safety, respect, and open participation across disciplines.'
      },
      {
        title: 'Collaborating Ethically',
        detail: 'Practiced upholding clear ethical standards and communicating project purpose with cultural clarity and conviction.'
      },
      {
        title: 'Engaging Communities',
        detail: 'Practiced cultural humility and translating complex technical terminology into clear shared language for diverse stakeholders.'
      }
    ],
    skills: [
      'Values-Based Leadership',
      'Psychological Safety',
      'Ethical Collaboration',
      'Stakeholder Translation'
    ]
  },
  {
    id: 'cspo',
    name: 'Certified Scrum Product Owner® (CSPO®)',
    provider: 'Scrum Alliance',
    certId: '1812492',
    issued: 'February 2, 2026',
    validUntil: 'January 2, 2028',
    status: 'Active & Verified',
    summary:
      'Certified in Agile product ownership, prioritizing high-value backlogs, aligning stakeholders around measurable outcomes, and maximizing sprint delivery.',
    skills: [
      'Product Backlog Ownership',
      'Agile Release Planning',
      'Stakeholder Alignment',
      'Value Maximization'
    ]
  },
  {
    id: 'aha-pm',
    name: 'Aha! Product Management Professional Certificate',
    provider: 'Aha! Academy',
    certId: 'Verified Resume Credential',
    issued: '2025',
    validUntil: 'No Expiration',
    status: 'Verified Credential',
    summary:
      'Trained in structured product strategy, connecting company OKRs to scored feature initiatives and managing cross-functional release roadmaps.',
    skills: [
      'Strategic Roadmapping',
      'OKR Alignment',
      'Prioritization Scoring',
      'Release Governance'
    ]
  },
  {
    id: 'em-dual-cert',
    name: 'Moving from Developer to Engineering Manager',
    provider: 'HRCI® & SHRM® Accredited',
    certIds: [
      { label: 'HRCI®', value: '0932fa6f213f7dd2da936f6613430960c3d8cb3ad1a94d52a80853b33018b429' },
      { label: 'SHRM®', value: '75fa3eb7f992f41007feade198bb25c31fa8e2fb90836cdcc640fe7f3149a319' }
    ],
    issued: 'December 11, 2025',
    validUntil: 'No Expiration',
    status: 'Verified Credential',
    summary:
      'Dual-accredited leadership credential covering the engineer-to-manager transition, team coaching, performance KPIs, and constructive conflict resolution.',
    skills: [
      'Engineering Leadership',
      'Team Coaching & Feedback',
      'Performance & KPIs',
      'Conflict Resolution'
    ]
  }
];