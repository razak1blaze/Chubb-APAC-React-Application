// Generates 220 realistic APAC policy records and writes them to db.json
import { writeFileSync } from 'fs';
import { randomUUID } from 'crypto';

const LINES_OF_BUSINESS = ['Property', 'Casualty', 'A&H', 'Marine'];
const STATUSES = ['Active', 'Expired', 'Pending', 'Cancelled'];
const REGIONS = [
  'Singapore', 'Hong Kong', 'Australia', 'Japan',
  'Thailand', 'Indonesia', 'Malaysia', 'Philippines',
];

const REGION_CURRENCY = {
  Singapore:   'SGD',
  'Hong Kong': 'HKD',
  Australia:   'AUD',
  Japan:       'JPY',
  Thailand:    'THB',
  Indonesia:   'USD',
  Malaysia:    'USD',
  Philippines: 'USD',
};

const NAMES_BY_REGION = {
  Singapore: [
    'Tan Wei Ming', 'Lim Mei Ling', 'Ng Boon Kiat', 'Lee Siew Hua', 'Wong Jia Hui',
    'Chen Xiao Long', 'Goh Pei Shan', 'Chua Beng Huat', 'Yeo Shu Yi', 'Ong Kah Wee',
    'Ho Wai Kit', 'Toh Siew Lian', 'Koh Mun Tat', 'Lau Chin Huat', 'Tan Ah Lian',
    'Seah Poh Cheng', 'Quah Siew Moi', 'Low Bak Cheng', 'Sim Kim Huat', 'Chong Soo Keng',
  ],
  'Hong Kong': [
    'Chan Siu Ming', 'Wong Wai Keung', 'Lee Ho Fung', 'Cheung Mei Yee', 'Lam Ka Wai',
    'Ng Wing Kin', 'Liu Tsz Kwan', 'Kwong Man Tat', 'Chow Siu Kuen', 'Yip Kin Fong',
    'Mak Pui Shan', 'Hui Kam Fai', 'Tsang Wai Lun', 'Fung Ling Ling', 'To Chi Ho',
    'Yuen Siu Wai', 'Leung Oi Yan', 'Tam Hei Man', 'Poon Wai Hing', 'Cheng Hok Lai',
  ],
  Australia: [
    'James Mitchell', 'Sarah Thompson', 'Michael Anderson', 'Emma Williams', 'David Wilson',
    'Jessica Brown', 'Andrew Taylor', 'Olivia Johnson', 'Matthew Harris', 'Chloe Martin',
    'Christopher Lee', 'Sophie Davis', 'Daniel White', 'Isabella Clarke', 'Ryan Moore',
    'Natalie Scott', 'Benjamin Evans', 'Samantha Green', 'Joshua Adams', 'Mia Baker',
  ],
  Japan: [
    'Tanaka Hiroshi', 'Yamamoto Keiko', 'Suzuki Takeshi', 'Watanabe Yuki', 'Ito Akira',
    'Kobayashi Haruka', 'Kato Shinji', 'Sato Michiko', 'Nakamura Daisuke', 'Fujita Eri',
    'Hayashi Makoto', 'Abe Naoko', 'Matsumoto Ryota', 'Ogawa Yumiko', 'Ikeda Kazuo',
    'Nishimura Tomoko', 'Kimura Shota', 'Shimizu Ayaka', 'Inoue Kohei', 'Saito Minami',
  ],
  Thailand: [
    'Somchai Wongkumaran', 'Nattapong Thitisak', 'Apinya Srisuk', 'Weerawat Phanomvan', 'Siriporn Kaewsai',
    'Priya Thongchai', 'Kittipong Lertpanya', 'Sunisa Mahakan', 'Anuwat Promchote', 'Chanida Saetang',
    'Thitipong Ruangrat', 'Warunee Sombat', 'Noppadon Khammun', 'Lalita Intaruk', 'Suwit Boonchai',
    'Patcharee Wongsiri', 'Jiraporn Sukjai', 'Supachai Rattana', 'Oranit Phaiboon', 'Prayuth Somboon',
  ],
  Indonesia: [
    'Budi Santoso', 'Dewi Rahayu', 'Eko Prasetyo', 'Fitri Handayani', 'Guntur Wibowo',
    'Hendra Kusuma', 'Indah Permata', 'Joko Susilo', 'Kartika Sari', 'Lestari Ningrum',
    'Muhamad Rizki', 'Novi Anggraini', 'Oka Putra', 'Putri Maharani', 'Reza Fauzan',
    'Sari Wulandari', 'Teguh Nugroho', 'Uswatun Hasanah', 'Vino Pratama', 'Wahyu Kurniawan',
  ],
  Malaysia: [
    'Ahmad Razali bin Ismail', 'Nurul Aisyah binti Aziz', 'Mohd Hafiz bin Hamid',
    'Siti Norzahra binti Rashid', 'Khairul Nizam bin Osman', 'Tan Ah Kow', 'Lee Chee Keong',
    'Lim Boon Hooi', 'Chin Wei Loon', 'Wong Sook Yee', 'Rajendran Pillay', 'Malathi Krishnan',
    'Suresh Kumar Nair', 'Priya Devi', 'Chandran Gopal', 'Faizal bin Rahman',
    'Zarina binti Hassan', 'Hafizuddin bin Zainal', 'Norzaila binti Nordin', 'Azman bin Taib',
  ],
  Philippines: [
    'Jose Santos', 'Maria Cruz', 'Juan dela Cruz', 'Ana Reyes', 'Pedro Garcia',
    'Rosa Flores', 'Eduardo Mendoza', 'Carmen Lopez', 'Francisco Villanueva', 'Lourdes Bautista',
    'Roberto Aquino', 'Teresa Pascual', 'Ernesto Manalo', 'Corazon Tolentino', 'Renato Aguilar',
    'Marisol Dela Rosa', 'Domingo Ocampo', 'Imelda Ramos', 'Alfredo Delos Santos', 'Gloria Castillo',
  ],
};

const UNDERWRITERS = [
  'Alex Chen', 'Sarah Kim', 'Michael Tan', 'Jennifer Wu', 'David Lim',
  'Rachel Lee', 'James Ng', 'Priya Patel', 'Kevin Yamamoto', 'Lisa Wong',
  'Robert Singh', 'Emily Suzuki', 'Thomas Park', 'Diana Ho', 'Mark Andersen',
  'Natasha Ivanova', 'Samuel Osei', 'Fatima Al-Rashid', 'Carlos Mendes', 'Aisha Binte Ahmad',
];

// Picks a random element from an array
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Generates a random decimal between min and max, rounded to 2 decimal places
function randomAmount(min, max) {
  return Math.round((Math.random() * (max - min) + min) * 100) / 100;
}

// Returns a date string between two Date objects
function randomDate(start, end) {
  const ts = start.getTime() + Math.random() * (end.getTime() - start.getTime());
  return new Date(ts).toISOString().split('T')[0];
}

const TOTAL = 220;
const policies = [];

for (let i = 0; i < TOTAL; i++) {
  const region = pick(REGIONS);
  const currency = REGION_CURRENCY[region];
  const policyholderName = pick(NAMES_BY_REGION[region]);

  const effectiveDate = randomDate(new Date('2020-01-01'), new Date('2024-06-01'));
  const expiryDateObj = new Date(effectiveDate);
  expiryDateObj.setFullYear(expiryDateObj.getFullYear() + 1);
  const expiryDate = expiryDateObj.toISOString().split('T')[0];

  // POL-000001 … POL-000220
  const policyNumber = `POL-${String(i + 1).padStart(6, '0')}`;

  policies.push({
    id: randomUUID(),
    policyNumber,
    policyholderName,
    lineOfBusiness: pick(LINES_OF_BUSINESS),
    status: pick(STATUSES),
    premiumAmount: randomAmount(1_000, 5_000_000),
    currency,
    effectiveDate,
    expiryDate,
    region,
    underwriter: pick(UNDERWRITERS),
    flaggedForReview: Math.random() < 0.1,
  });
}

writeFileSync('db.json', JSON.stringify({ policies }, null, 2));
console.log(`✓ Generated ${policies.length} policy records → db.json`);
