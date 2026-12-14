export const BASE_RATE = 12750;

export const DEFAULT_PRICING = { rate: BASE_RATE, wholesale: 9, retail: 18 };

export const VAT_RATE = 0.12; // QQS (Uzbekistan VAT) 12%

export const SAFETY_DAYS = 6;

export const REPO_URL = 'https://github.com/MuhammadjonTolaganov/ombor-ai';

export const CATEGORIES = {
  construction: { label: 'Construction Materials', short: 'Construction', color: '#06B6D4' },
  plumbing: { label: 'Plumbing & Electrical', short: 'Plumbing & Elec.', color: '#7C3AED' },
  household: { label: 'Household Essentials', short: 'Household', color: '#10B981' },
};

export const UNIT_UZ = { bag: 'qop', t: 'tonna', sheet: 'varaq', pcs: 'dona', 'm²': 'm²', m: 'metr', bucket: 'chelak' };

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const BASE_FLOW = {
  inflow: [412, 455, 690, 880, 1020, 1105, 1060, 1010, 940, 820, 610, 286],
  outflow: [380, 430, 640, 905, 1080, 1160, 1120, 1050, 965, 790, 585, 244],
};
