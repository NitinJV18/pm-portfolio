// Grounded portfolio knowledge base & deterministic calculation tools for server-side AI agents.
const fs = require('fs');
const path = require('path');

function loadPersonalStoryMarkdown() {
  try {
    return fs.readFileSync(path.join(__dirname, 'nitin_story.md'), 'utf8').trim();
  } catch {
    return '';
  }
}

function getPersonalStory({ topic } = {}) {
  const fullMarkdown = loadPersonalStoryMarkdown();
  if (!fullMarkdown) {
    return {
      found: false,
      summary: 'Personal story file not loaded.',
      content: ''
    };
  }

  const kw = (topic || '').toLowerCase().trim();
  if (!kw || kw === 'all') {
    return {
      found: true,
      source: 'server/nitin_story.md',
      content: fullMarkdown
    };
  }

  // Split by ## headings to return the most relevant section(s), falling back to full story
  const sections = fullMarkdown.split(/\n(?=##\s+)/);
  const matched = sections.filter((sec) => sec.toLowerCase().includes(kw));

  return {
    found: true,
    source: 'server/nitin_story.md',
    matchedSections: matched.length,
    content: matched.length > 0 ? matched.join('\n\n') : fullMarkdown
  };
}

const PORTFOLIO_KNOWLEDGE = {
  profile: {
    name: 'Nitin Jeremiah Vedanand',
    location: 'Raleigh, NC',
    email: 'nitinjvedanand@gmail.com',
    managementFocus: [
      'Open to any management and leadership role across technology and business',
      'Engineering Management',
      'Product Management',
      'Project & Program Management',
      'Operations & Business Management',
      'Technology Strategy & Management Consulting'
    ],
    education: [
      {
        school: 'North Carolina State University',
        degree: 'Master of Engineering Management (MEM) Student',
        period: 'Aug 2025 – May 2027',
        gpa: '3.9 / 4.0',
        coursework: [
          'AI for Engineering Managers',
          'Product Lifecycle Management (EM 507)',
          'Applied Economics',
          'Project Management',
          'Product Innovation Lab (PIL)'
        ]
      },
      {
        school: 'Vellore Institute of Technology (VIT)',
        degree: 'B.Tech in Computer Science Engineering with Business Systems',
        period: 'Aug 2019 – Aug 2023',
        gpa: '3.4 / 4.0',
        coursework: ['Software Engineering', 'Machine Learning', 'Business Systems', 'SQL & Databases']
      }
    ],
    valuesAndLeadership: [
      'Guided by Christian faith and servant leadership (integrity, empathy, people-first execution)',
      'Student Leader at Ignite Campus Ministry (2025 – Present)',
      'Young Adult Leader & Worship Team Member at CityMovement Church Raleigh (2025 – Present)',
      'International Global Forum in Malaysia (3-day event, Aug 2024): learned cross-cultural organizational culture-setting and building teams from scratch',
      'Zealous Community (Sep 2024 – Jul 2025): Worship Team member and Coordinator for Community Events (60+ participants)',
      'Centre Lead, PR & Design at ANOKHA-NGO managing 15+ volunteers (Dec 2019 – Aug 2023)'
    ],
    workingStyleAndInterests: [
      'Collaborative team player who focuses on working smarter rather than harder (playing to each teammate\'s strengths and using data to cut wasted effort)',
      'Active basketball player and former high school basketball team member',
      'Enjoys reading philosophy',
      'Personal goal of traveling to 1 new country every year'
    ]
  },

  experience: [
    {
      id: 'ncsu-pm',
      role: 'Program Manager Assistant',
      company: 'NC State Carmichael Facility',
      period: 'Aug 2025 – Present',
      tracks: ['program', 'project', 'engineering'],
      metrics: ['52+ clubs managed', 'Risk & safety compliance', 'Cross-functional operations'],
      summary:
        'Manages end-to-end operations, scheduling, game-day execution, and risk compliance for a portfolio of 52+ university sports and recreation clubs.'
    },
    {
      id: 'amdocs',
      role: 'Software Engineering Associate',
      company: 'Amdocs',
      period: 'Aug 2023 – Jul 2025',
      tracks: ['product', 'project', 'program', 'engineering'],
      metrics: ['+25% sprint velocity', '90%+ Sprint Success KPI', 'Skill-based story assignment'],
      summary:
        'Led roadmap, user story, and OKR alignment in Azure DevOps and JIRA using Agile/Scrum. Boosted sprint velocity by 25% by assigning stories to engineers based on individual skills rather than ad-hoc self-picking, while maintaining 90%+ Sprint Success KPI.'
    },
    {
      id: 'ecbee',
      role: 'Software Developer Intern',
      company: 'ECBEE Innovations Pvt Ltd',
      period: 'Nov 2022 – May 2023',
      tracks: ['product', 'project', 'engineering'],
      metrics: ['$480K projected revenue', '-25% release cycles', 'Android & iOS Capacitor CI/CD'],
      summary:
        'Owned 0-to-1 features from wireframes to frontend launch contributing to $480K projected revenue; led cross-platform mobile CI/CD pipelines cutting release cycles by 25%.'
    },
    {
      id: 'dreams-clues',
      role: 'Data Analysis Intern',
      company: 'Dreams Clues',
      period: 'Apr 2022 – May 2022',
      tracks: ['product', 'engineering'],
      metrics: ['+20% CSAT in 2 quarters', '+15% faster decisions', 'Python, SQL & Power BI'],
      summary:
        'Analyzed market trends and continuous user feedback with Python, SQL, and Power BI, speeding up roadmap decisions by 15% and raising customer satisfaction (CSAT) by 20%.'
    }
  ],

  certifications: [
    {
      id: 'shelton-interdisciplinary',
      name: 'Thriving in Interdisciplinary Teams Workshop Series',
      provider: 'Shelton Leadership Center, NC State University',
      issued: 'March 2026',
      certId: 'NC State Shelton Leadership Center Graduate',
      validUntil: 'No Expiration',
      tracks: ['engineering', 'product', 'project', 'program'],
      modules: [
        'Defining My Contributions to an Interdisciplinary Team (aligning personal values & engineering strengths with team roles)',
        'Building an Interdisciplinary Team Culture (psychological safety & counteracting disciplinary assumptions)',
        'Collaborating Ethically in Interdisciplinary Teams (ethical team standards & inspirational, culturally relevant communication)',
        'Engaging Communities with Interdisciplinary Teams (cultural humility & translating technical jargon into shared stakeholder language)'
      ]
    },
    {
      id: 'cspo',
      name: 'Certified Scrum Product Owner (CSPO)',
      provider: 'Scrum Alliance',
      certId: '1812492',
      validUntil: 'January 2, 2028',
      tracks: ['product', 'project', 'program']
    },
    {
      id: 'aha-pm',
      name: 'Aha! Product Management Professional Certificate',
      provider: 'Aha! Academy',
      certId: 'Verified Resume Credential',
      validUntil: 'No Expiration',
      tracks: ['product', 'program']
    },
    {
      id: 'em-dual-cert',
      name: 'Tech Career Skills: Moving from Developer to Engineering Manager',
      provider: 'HRCI & SHRM Dual Accredited',
      certId: 'HRCI & SHRM Verified',
      validUntil: 'No Expiration',
      tracks: ['engineering', 'program', 'project']
    }
  ],

  caseStudies: [
    {
      id: 'medical-nlp',
      title: 'Clinical NLP: Automated Medical Note De-Identification',
      category: 'Technical & AI Builds',
      date: '2025',
      role: 'AI Product & MLOps Engineer',
      tracks: ['engineering', 'product'],
      keywords: ['nlp', 'bert', 'healthcare', 'phi', 'privacy', 'mlops', 'ai', 'compliance', 'clinical'],
      metrics: ['99.0% PHI detection accuracy', '-60% manual compliance audit effort', 'BERT NLP + MLOps'],
      summary:
        'Built a fine-tuned BERT NLP token-classification and MLOps pipeline for automated clinical PHI redaction, hitting 99% accuracy and cutting manual privacy compliance audits by 60%.'
    },
    {
      id: 'eeg-ml',
      title: 'Neurological Biometrics: EEG Cognitive State Classification',
      category: 'Technical & AI Builds',
      date: '2024',
      role: 'Machine Learning Engineer',
      tracks: ['engineering'],
      keywords: ['eeg', 'ml', 'tensorflow', 'scikit-learn', 'python', 'kaggle', 'biometrics', 'ai', 'data'],
      metrics: ['98.0% classification accuracy', 'Python / TensorFlow / Scikit-Learn', 'Published on Kaggle'],
      summary:
        'Engineered an end-to-end Python, TensorFlow, and Scikit-learn pipeline decoding cognitive confusion states from noisy EEG biometric telemetry at 98% accuracy.'
    },
    {
      id: 'ocean-view-pil',
      title: 'Ocean View: Scan-to-Fit Snorkel Ecosystem (PIL)',
      category: 'Product & GTM Strategy',
      date: 'Fall 2026',
      role: 'Product Architecture, Technical Specs, Prototyping & Risk/FMEA',
      tracks: ['product', 'project', 'program', 'engineering'],
      keywords: ['ocean view', 'snorkel', 'pil', 'kiosk', 'bom', 'pugh', 'fmea', 'bipa', 'hardware', 'b2b', 'b2b2c', 'prototype'],
      metrics: ['$15,611 first kiosk set BOM (-$3,433 saved)', '$5,858 3-kiosk hardware (-37%)', '$200.61 smart mask BOM', '7.7M/yr US snorkel market'],
      summary:
        'NC State Product Innovation Lab B2B2C face-scan fitting app + 3-module mobile kiosk set (Scan, Storage/48-port Charge, RFID Return/Wash). Owned customer-to-tech specs, Pugh selection, BOM value engineering (-$3,433), and FMEA/BIPA privacy governance.'
    },
    {
      id: 'openai-smb',
      title: 'OpenAI: ChatGPT Business ("The Missing Middle")',
      category: 'Product & GTM Strategy',
      date: 'April 2026',
      role: 'Product Strategy, GTM & 3-Year Financial Modeling',
      tracks: ['product', 'program'],
      keywords: ['openai', 'chatgpt', 'smb', 'pricing', 'gtm', 'p&l', 'saas', 'shopify', 'quickbooks', 'ai', 'strategy'],
      metrics: ['$47B US SMB TAM (33.2M SMBs)', '$79/mo flat rate', '$1.21B 3-yr revenue', '$648M operating profit (115% ROI)'],
      summary:
        'Designed ChatGPT Business ($79/mo flat rate) with embedded distribution in Shopify, Intuit QuickBooks, and HubSpot ($145 blended CAC, 85% retention), modeling $1.21B 3-year revenue and $648M operating profit.'
    },
    {
      id: 'nvidia-rubin',
      title: 'NVIDIA Rubin Platform: "Control Over Scale"',
      category: 'Product & GTM Strategy',
      date: 'Spring 2026',
      role: 'Platform Strategy, Pricing & Ecosystem Moats',
      tracks: ['product', 'program', 'engineering'],
      keywords: ['nvidia', 'rubin', 'gpu', 'sovereign ai', 'pricing', 'infrastructure', 'cuda', 'hardware', 'strategy'],
      metrics: ['7-chip AI Factory architecture', '$30B to $50B+ Yr 1 sovereign target', '10x lower cost/token', '$5B rev per $100M spent'],
      summary:
        'Formulated a 3-year Sovereign AI infrastructure allocation and rack-only pricing strategy prioritizing Sovereign Nations and Frontier Labs to protect Blackwell demand and build a 10-year ecosystem moat.'
    },
    {
      id: 'caterpillar-taas',
      title: 'Caterpillar Inc.: Throughput-as-a-Service (TaaS)',
      category: 'Systems, PLM & Supply Chain',
      date: 'April 2026',
      role: 'Service Architecture, IoT/MLOps & Corporate Finance',
      tracks: ['product', 'program', 'engineering'],
      keywords: ['caterpillar', 'taas', 'autonomous', 'mining', 'iot', 'mlops', 'arr', 'ltv', 'dealer', 'finance'],
      metrics: ['$50K/hr/truck mine downtime', '$80M/yr ARR per 50-truck fleet', '4x operator ROI ($150M recovered)', 'Asset LTV $3.5M to $10M+'],
      summary:
        'Architected a Hub & Spoke remote NOC (Helios AI) + predictive dealer SLA model and Throughput-as-a-Service pricing ($600K base + $0.20/ton = $1.6M ARR/truck) that boosts availability from 85% to 95% and triples asset LTV.'
    },
    {
      id: 'tesla-cybertruck',
      title: 'Tesla Cybertruck: Product Lifecycle Management (PLM)',
      category: 'Systems, PLM & Supply Chain',
      date: 'Spring 2026',
      role: 'PLM Analysis, Engineering Tradeoffs & Roadmapping',
      tracks: ['program', 'project', 'engineering', 'product'],
      keywords: ['tesla', 'cybertruck', 'plm', 'manufacturing', 'tradeoffs', 'recalls', 'roadmap', 'automotive', 'hardware'],
      metrics: ['-48% 2025 sales drop (20,237 units)', '~16% capacity utilization', '10 safety recalls', '~$3B cancelled contracts'],
      summary:
        'EM 507 PLM analysis diagnosing how optimizing for factory storytelling (stainless exoskeleton, air-bending) over customer TCO caused cascading manufacturing risk, proposing a Dual-Roadmap turnaround and Design-for-Serviceability governance.'
    },
    {
      id: 'nexaflow-cascade',
      title: 'NexaFlow Logistics: The Cascade Interceptor',
      category: 'Product & GTM Strategy',
      date: '2026',
      role: 'AI Product Architecture & Business Case Lead',
      tracks: ['product', 'engineering', 'program'],
      keywords: ['nexaflow', 'cascade', 'agent', 'agentic', 'multi-agent', 'supply chain', 'logistics', 'sap', 'wms', 'roi'],
      metrics: ['$300,000 MVP investment ask', '8-day (192 hr) ROI payback', '25,000 orders/day scale', '11d to 2d return-to-resale'],
      summary:
        'Architected a 4-Brain multi-agent supply chain system (Carrier Brain, Warehouse Brain, Returns Brain, Shadow Buyer) integrating SAP, WMS, and 6 Carrier APIs with 8-day payback at 25,000 daily orders.'
    },
    {
      id: 'jwst-csa',
      title: 'James Webb Space Telescope (JWST) & CSA',
      category: 'Systems, PLM & Supply Chain',
      date: '2026',
      role: 'Program Risk Governance & Systems Architecture',
      tracks: ['program', 'project', 'engineering'],
      keywords: ['jwst', 'webb', 'nasa', 'csa', 'aerospace', 'supply chain', 'risk', 'governance', 'fgs', 'niriss'],
      metrics: ['1/1,000,000th deg pointing precision', '~40K (-240C) operating temp', 'FGS + NIRISS instruments', 'Zero-failure orbit mandate'],
      summary:
        'Aerospace program governance investigation distinguishing mission-enabling (FGS) vs. mission-enhancing (NIRISS) subsystems, single-source supply chain fragility, 40K cryo testing, and the NASA-CSA Structured Liaison Model.'
    }
  ]
};

function searchCaseStudies({ category, keyword } = {}) {
  const catLower = (category || '').toLowerCase().trim();
  const kwLower = (keyword || '').toLowerCase().trim();

  let results = PORTFOLIO_KNOWLEDGE.caseStudies;

  if (catLower && catLower !== 'all') {
    results = results.filter((c) => c.category.toLowerCase().includes(catLower));
  }

  if (kwLower) {
    const terms = kwLower.split(/[\s,]+/).filter(Boolean);
    const scored = results
      .map((c) => {
        const hay = `${c.title} ${c.category} ${c.role} ${c.summary} ${c.keywords.join(' ')} ${c.metrics.join(' ')}`.toLowerCase();
        const hits = terms.reduce((acc, term) => acc + (hay.includes(term) ? 1 : 0), 0);
        return { study: c, hits };
      })
      .filter((entry) => entry.hits > 0)
      .sort((a, b) => b.hits - a.hits);

    results = scored.length > 0 ? scored.map((s) => s.study) : results;
  }

  return results.map((c) => ({
    id: c.id,
    title: c.title,
    category: c.category,
    date: c.date,
    role: c.role,
    metrics: c.metrics,
    summary: c.summary
  }));
}

function getRoleEvidence({ roleTrack } = {}) {
  const raw = (roleTrack || 'all').toLowerCase().trim();
  const track = ['product', 'project', 'program', 'engineering'].find((t) => raw.includes(t)) || 'all';

  const filterByTrack = (arr) =>
    track === 'all' ? arr : arr.filter((item) => item.tracks.includes(track));

  return {
    roleTrack: track,
    education: PORTFOLIO_KNOWLEDGE.profile.education,
    experience: filterByTrack(PORTFOLIO_KNOWLEDGE.experience),
    certifications: filterByTrack(PORTFOLIO_KNOWLEDGE.certifications),
    topCaseStudies: filterByTrack(PORTFOLIO_KNOWLEDGE.caseStudies).map((c) => ({
      id: c.id,
      title: c.title,
      metrics: c.metrics,
      role: c.role
    })),
    valuesAndLeadership: PORTFOLIO_KNOWLEDGE.profile.valuesAndLeadership
  };
}

function clamp(val, min, max, fallback) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

function runFinancialSimulation({ model, params = {} } = {}) {
  const key = (model || '').toLowerCase();

  if (key.includes('openai')) {
    const monthlyPrice = clamp(params.monthlyPrice, 29, 199, 79);
    const yr3Accounts = clamp(params.yr3Accounts, 100000, 1200000, 587000);
    const operatingMarginPct = clamp(params.operatingMarginPct, 25, 75, 53.5);
    const blendedCac = clamp(params.blendedCac, 60, 350, 145);

    const scale = yr3Accounts / 587000;
    const yr1Accts = Math.round(75000 * scale);
    const yr2Accts = Math.round(251000 * scale);
    const priceRatio = monthlyPrice / 79;

    const yr1Rev = +(85.5 * scale * priceRatio).toFixed(1);
    const yr2Rev = +(316.0 * scale * priceRatio).toFixed(1);
    const yr3Rev = +(810.0 * scale * priceRatio).toFixed(1);
    const totalRevM = +(yr1Rev + yr2Rev + yr3Rev).toFixed(1);
    const opProfitM = +(totalRevM * (operatingMarginPct / 100)).toFixed(1);
    const cacPaybackMonths = +(blendedCac / (monthlyPrice * 0.8)).toFixed(1);

    return {
      model: 'openai-smb',
      inputs: { monthlyPrice, yr3Accounts, operatingMarginPct, blendedCac },
      outputs: {
        yearlyAccounts: { year1: yr1Accts, year2: yr2Accts, year3: yr3Accounts },
        yearlyRevenueMillions: { year1: yr1Rev, year2: yr2Rev, year3: yr3Rev },
        threeYearRevenueMillions: totalRevM,
        threeYearOperatingProfitMillions: opProfitM,
        cacPaybackMonths
      }
    };
  }

  if (key.includes('cat')) {
    const fleetSize = clamp(params.fleetSize, 10, 150, 50);
    const baseSlaPerTruck = clamp(params.baseSlaPerTruck, 300000, 1000000, 600000);
    const pricePerTon = clamp(params.pricePerTon, 0.08, 0.45, 0.2);
    const tonsPerTruckYr = clamp(params.tonsPerTruckYr, 2500000, 8000000, 5000000);
    const uptimeGainPct = clamp(params.uptimeGainPct, 4, 15, 10);

    const perfPerTruck = Math.round(pricePerTon * tonsPerTruckYr);
    const arrPerTruck = baseSlaPerTruck + perfPerTruck;
    const fleetArrM = +((arrPerTruck * fleetSize) / 1e6).toFixed(2);
    const costPerTruck = 570000;
    const annualProfitPerTruck = arrPerTruck - costPerTruck;
    const tenYrLtvM = +((annualProfitPerTruck * 10) / 1e6).toFixed(2);
    const recoveredMineRevM = +((fleetSize * uptimeGainPct * 0.3)).toFixed(1);
    const customerRoiX = +(recoveredMineRevM / Math.max(1, fleetArrM * 0.47)).toFixed(1);

    return {
      model: 'caterpillar-taas',
      inputs: { fleetSize, baseSlaPerTruck, pricePerTon, tonsPerTruckYr, uptimeGainPct },
      outputs: {
        arrPerTruckUsd: arrPerTruck,
        fleetArrMillions: fleetArrM,
        grossMarginPct: +(((arrPerTruck - costPerTruck) / arrPerTruck) * 100).toFixed(1),
        tenYearAssetLtvMillions: tenYrLtvM,
        operatorRecoveredRevenueMillions: recoveredMineRevM,
        estimatedCustomerRoiMultiple: customerRoiX
      }
    };
  }

  if (key.includes('ocean')) {
    const kioskSets = clamp(params.kioskSets, 1, 25, 1);
    const masksPerSet = clamp(params.masksPerSet, 24, 96, 48);
    const fabCostPerKiosk = clamp(params.fabCostPerKiosk, 100, 2000, 100);
    const monthlySaaSPerSet = clamp(params.monthlySaaSPerSet, 250, 1500, 650);

    const baseKioskHw = 5557.85 + fabCostPerKiosk * 3;
    const maskFleetCost = masksPerSet * 203.2;
    const firstSetBom = +(baseKioskHw + maskFleetCost).toFixed(2);
    const totalDeploymentCapex = +(firstSetBom * kioskSets).toFixed(2);
    const annualSaaSRev = monthlySaaSPerSet * 12 * kioskSets;
    const upgradeRevPerSetYr = masksPerSet * 220; // conservative camera/species-ID upgrade share
    const totalAnnualRev = annualSaaSRev + upgradeRevPerSetYr * kioskSets;
    const paybackMonths = +((totalDeploymentCapex / Math.max(1, totalAnnualRev / 12))).toFixed(1);

    return {
      model: 'ocean-view-pil',
      inputs: { kioskSets, masksPerSet, fabCostPerKiosk, monthlySaaSPerSet },
      outputs: {
        kioskHardwarePerSetUsd: +baseKioskHw.toFixed(2),
        maskFleetPerSetUsd: +maskFleetCost.toFixed(2),
        totalCostPerSetUsd: firstSetBom,
        totalDeploymentCostUsd: totalDeploymentCapex,
        estimatedAnnualRevenueUsd: totalAnnualRev,
        estimatedPaybackMonths: paybackMonths
      }
    };
  }

  // Default: NexaFlow Cascade Interceptor
  const dailyOrders = clamp(params.dailyOrders, 5000, 100000, 25000);
  const carrierLossPerOrder = clamp(params.carrierLossPerOrder, 0.5, 4.0, 1.6);
  const mvpCapex = clamp(params.mvpCapex, 150000, 1000000, 300000);
  const recoveryEfficiencyPct = clamp(params.recoveryEfficiencyPct, 50, 100, 94);

  const dailyCarrierRecovery = Math.round(dailyOrders * carrierLossPerOrder * (recoveryEfficiencyPct / 100));
  const dailyThroughputRecovery = Math.round(dailyOrders * 0.42);
  const totalDailyRecovery = dailyCarrierRecovery + dailyThroughputRecovery;
  const paybackDays = +(mvpCapex / Math.max(1, totalDailyRecovery)).toFixed(1);
  const paybackHours = Math.round(paybackDays * 24);
  const annualizedSavingsM = +((totalDailyRecovery * 365) / 1e6).toFixed(2);

  return {
    model: 'nexaflow-cascade',
    inputs: { dailyOrders, carrierLossPerOrder, mvpCapex, recoveryEfficiencyPct },
    outputs: {
      dailyCarrierRecoveryUsd: dailyCarrierRecovery,
      dailyThroughputRecoveryUsd: dailyThroughputRecovery,
      totalDailyRecoveryUsd: totalDailyRecovery,
      paybackDays,
      paybackHours,
      annualizedMarginRecoveryMillions: annualizedSavingsM
    }
  };
}

module.exports = {
  PORTFOLIO_KNOWLEDGE,
  searchCaseStudies,
  getRoleEvidence,
  runFinancialSimulation,
  getPersonalStory,
  loadPersonalStoryMarkdown
};
