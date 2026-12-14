export const BASE_RATE = 12750;

export const DEFAULT_PRICING = { rate: BASE_RATE, wholesale: 9, retail: 18 };

export const VAT_RATE = 0.12; // QQS (Uzbekistan VAT) 12%

export const SAFETY_DAYS = 6;

export const REPO_URL = 'https://github.com/MuhammadjonTolaganov/ombor-hisob';

export const CATEGORIES = {
  construction: {
    label: { uz: 'Qurilish materiallari', ru: 'Стройматериалы', en: 'Construction Materials' },
    short: { uz: 'Qurilish', ru: 'Стройматериалы', en: 'Construction' },
    color: '#06B6D4',
  },
  plumbing: {
    label: { uz: 'Santexnika va elektr', ru: 'Сантехника и электрика', en: 'Plumbing & Electrical' },
    short: { uz: 'Santexnika', ru: 'Сантехника', en: 'Plumbing & Elec.' },
    color: '#7C3AED',
  },
  household: {
    label: { uz: 'Xo‘jalik mollari', ru: 'Хозтовары', en: 'Household Essentials' },
    short: { uz: 'Xo‘jalik', ru: 'Хозтовары', en: 'Household' },
    color: '#10B981',
  },
};

// unit names shown to the user
export const UNITS = {
  bag: { uz: 'qop', ru: 'мешок', en: 'bag' },
  t: { uz: 't', ru: 'т', en: 't' },
  sheet: { uz: 'varaq', ru: 'лист', en: 'sheet' },
  pcs: { uz: 'dona', ru: 'шт', en: 'pcs' },
  'm²': { uz: 'm²', ru: 'м²', en: 'm²' },
  m: { uz: 'm', ru: 'м', en: 'm' },
  bucket: { uz: 'chelak', ru: 'ведро', en: 'bucket' },
};

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const BASE_FLOW = {
  inflow: [412, 455, 690, 880, 1020, 1105, 1060, 1010, 940, 820, 610, 286],
  outflow: [380, 430, 640, 905, 1080, 1160, 1120, 1050, 965, 790, 585, 244],
};
