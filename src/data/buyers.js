export const PAY = {
  bank: { uz: 'Bank o‘tkazmasi', ru: 'Банковский перевод', en: 'Bank transfer' },
  cash: { uz: 'Naqd', ru: 'Наличные', en: 'Cash' },
  click: 'Click',
  payme: 'Payme',
};

export const BUYERS = [
  { name: 'Sardor Yusupov', role: { uz: 'Pudratchi · Sergeli', ru: 'Подрядчик · Сергели', en: 'Contractor · Sergeli' }, handle: '@sardor_qurilish', phone: '+998 90 ••• 41 27', pay: PAY.bank },
  { name: 'Dilnoza Karimova', role: { uz: 'Ta’mirlash brigadasi · Yunusobod', ru: 'Ремонтная бригада · Юнусабад', en: 'Renovation crew · Yunusabad' }, handle: '@dilnoza_remont', phone: '+998 93 ••• 18 05', pay: PAY.click },
  { name: 'Bekzod Toshmatov', role: { uz: 'Xususiy uy qurilishi · Qibray', ru: 'Частное строительство · Кибрай', en: 'Private house build · Qibray' }, handle: '@bekzod_t', phone: '+998 97 ••• 62 90', pay: PAY.payme },
  { name: 'Jasur Raximov', role: { uz: 'Qurilish do‘koni · Chirchiq', ru: 'Строймагазин · Чирчик', en: 'Hardware store · Chirchiq' }, handle: '@jasur_optom', phone: '+998 99 ••• 73 14', pay: PAY.bank },
  { name: 'Nodira Aliyeva', role: { uz: 'Ta’mir ustasi · Mirzo Ulug‘bek', ru: 'Мастер по ремонту · Мирзо-Улугбек', en: 'Repair specialist · Mirzo Ulugbek' }, handle: '@nodira_usta', phone: '+998 91 ••• 09 38', pay: PAY.cash },
  { name: 'Otabek Nazarov', role: { uz: 'Pudratchi · Angren', ru: 'Подрядчик · Ангрен', en: 'Contractor · Angren' }, handle: '@otabek_build', phone: '+998 95 ••• 55 61', pay: PAY.bank },
];

// the visitor who builds a cart in the bot
export const DEMO_BUYER = {
  name: { uz: 'Siz (demo xaridor)', ru: 'Вы (демо-покупатель)', en: 'You (demo buyer)' },
  role: { uz: 'Portfolio tashrifchisi', ru: 'Посетитель портфолио', en: 'Portfolio visitor' },
  handle: '@you',
  phone: '+998 •• ••• •• ••',
  pay: PAY.click,
};

export const BOT_PRODUCT_IDS = [1, 2, 7, 13, 6, 9];
