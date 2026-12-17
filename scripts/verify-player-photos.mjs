import fs from 'node:fs';
import path from 'node:path';
import { AUCTION_POOL, RETENTION_POOL } from '../server/iplCatalog.js';

const OUT_DIR = path.resolve(process.cwd(), 'public', 'players');
const MAP_PATH = path.resolve(process.cwd(), 'server', 'playerPhotos.json');

fs.mkdirSync(OUT_DIR, { recursive: true });

const WIKI_SLUGS = {
  'KL Rahul': 'K._L._Rahul',
  'MS Dhoni': 'MS_Dhoni',
  'Suryakumar Yadav': 'Suryakumar_Yadav',
  'Yashasvi Jaiswal': 'Yashasvi_Jaiswal',
  'T Natarajan': 'T._Natarajan',
  'Sai Kishore': 'R._Sai_Kishore',
  'Rasikh Salam': 'Rasikh_Salam_Dar',
  'Ashutosh Sharma': 'Ashutosh_Sharma_(cricketer)',
  'Abhishek Sharma': 'Abhishek_Sharma_(cricketer)',
  'Shashank Singh': 'Shashank_Singh_(cricketer)',
  'Mukesh Kumar': 'Mukesh_Kumar_(cricketer)',
  'Shahbaz Ahmed': 'Shahbaz_Ahmed_(Indian_cricketer)',
  'Spencer Johnson': 'Spencer_Johnson_(cricketer)',
  'Harshal Patel': 'Harshal_Patel',
  'Sandeep Sharma': 'Sandeep_Sharma',
  'M Siddharth': 'Manimaran_Siddharth',
  'Anuj Rawat': 'Anuj_Rawat',
  'Sameer Rizvi': 'Sameer_Rizvi',
  'Vaibhav Suryavanshi': 'Vaibhav_Suryavanshi',
  'Priyansh Arya': 'Priyansh_Arya',
  'Abhinav Manohar': 'Abhinav_Manohar',
  'Robin Minz': 'Robin_Minz',
  'Vipraj Nigam': 'Vipraj_Nigam',
  'Ashwani Kumar': 'Ashwani_Kumar_(cricketer)',
  'Swapnil Singh': 'Swapnil_Singh_(cricketer)',
  'Simarjeet Singh': 'Simarjeet_Singh_(cricketer)',
  'Nitish Kumar Reddy': 'Nitish_Kumar_Reddy',
  'Ayush Badoni': 'Ayush_Badoni',
  'Abishek Porel': 'Abishek_Porel',
  'Prabhsimran Singh': 'Prabhsimran_Singh',
  'Sai Sudharsan': 'Sai_Sudharsan',
  'Yash Dayal': 'Yash_Dayal',
  'Harshit Rana': 'Harshit_Rana',
  'Cameron Green': 'Cameron_Green_(cricketer)',
  'Dewald Brevis': 'Dewald_Brevis',
  'Ayush Mhatre': 'Ayush_Mhatre',
  'Digvesh Rathi': 'Digvesh_Rathi',
  'Vignesh Puthur': 'Vignesh_Puthur',
  'Jacob Bethell': 'Jacob_Bethell',
  'Mitchell Owen': 'Mitchell_Owen_(cricketer)',
  'Allah Ghazanfar': 'Allah_Mohammad_Ghazanfar',
  'Urvil Patel': 'Urvil_Patel',
  'Kamindu Mendis': 'Kamindu_Mendis',
  'Shardul Thakur': 'Shardul_Thakur',
  'Mustafizur Rahman': 'Mustafizur_Rahman',
  'David Warner': 'David_Warner_(cricketer)',
  'Steve Smith': 'Steve_Smith_(cricketer)',
  'Jonny Bairstow': 'Jonny_Bairstow',
  'Prithvi Shaw': 'Prithvi_Shaw',
  'Mayank Agarwal': 'Mayank_Agarwal',
  'Sarfaraz Khan': 'Sarfaraz_Khan_(cricketer)',
  'Shahrukh Khan': 'Shahrukh_Khan_(cricketer)',
  'Abdul Samad': 'Abdul_Samad_(cricketer)',
  'Mahipal Lomror': 'Mahipal_Lomror',
  'Mohit Sharma': 'Mohit_Sharma',
  'Ishant Sharma': 'Ishant_Sharma',
  'Mohsin Khan': 'Mohsin_Khan_(cricketer,_born_1998)',
  'Yash Thakur': 'Yash_Thakur_(cricketer)',
  'Vyshak Vijaykumar': 'Vijaykumar_Vyshak',
  'Kuldeep Sen': 'Kuldeep_Sen',
  'Umran Malik': 'Umran_Malik',
  'Navdeep Saini': 'Navdeep_Saini',
  'Shivam Mavi': 'Shivam_Mavi',
  'Umesh Yadav': 'Umesh_Yadav',
  'Chetan Sakariya': 'Chetan_Sakariya',
  'Kartik Tyagi': 'Kartik_Tyagi',
  'Akash Madhwal': 'Akash_Madhwal',
  'Mayank Markande': 'Mayank_Markande',
  'Piyush Chawla': 'Piyush_Chawla',
  'Amit Mishra': 'Amit_Mishra',
  'Anukul Roy': 'Anukul_Roy',
  'Ramandeep Singh': 'Ramandeep_Singh_(cricketer)',
  'Raj Angad Bawa': 'Raj_Bawa',
  'Arshad Khan': 'Arshad_Khan_(Indian_cricketer)',
  'Musheer Khan': 'Musheer_Khan',
  'Nishant Sindhu': 'Nishant_Sindhu',
  'Jayant Yadav': 'Jayant_Yadav',
  'Yash Dhull': 'Yash_Dhull',
  'KS Bharat': 'K._S._Bharat',
  'Narayan Jagadeesan': 'N._Jagadeesan',
  'Jason Holder': 'Jason_Holder',
  'Naveen-ul-Haq': 'Naveen-ul-Haq',
  'Fazalhaq Farooqi': 'Fazalhaq_Farooqi',
  'Dushmantha Chameera': 'Dushmantha_Chameera',
  'Alzarri Joseph': 'Alzarri_Joseph',
  'Gerald Coetzee': 'Gerald_Coetzee',
  'Dilshan Madushanka': 'Dilshan_Madushanka',
  'Matt Henry': 'Matt_Henry_(cricketer)',
  'Adam Milne': 'Adam_Milne',
  'Jhye Richardson': 'Jhye_Richardson',
  'Keshav Maharaj': 'Keshav_Maharaj',
  'Adil Rashid': 'Adil_Rashid',
  'Mujeeb Ur Rahman': 'Mujeeb_Ur_Rahman',
  'Akeal Hosein': 'Akeal_Hosein',
  'Jamie Overton': 'Jamie_Overton',
  'Brydon Carse': 'Brydon_Carse',
  'Aaron Hardie': 'Aaron_Hardie',
  'Kyle Mayers': 'Kyle_Mayers',
  'Sikandar Raza': 'Sikandar_Raza',
  'Daryl Mitchell': 'Daryl_Mitchell_(cricketer)',
  'Michael Bracewell': 'Michael_Bracewell_(cricketer)',
  'Finn Allen': 'Finn_Allen',
  'Ben Duckett': 'Ben_Duckett',
  'Shai Hope': 'Shai_Hope',
  'Karim Janat': 'Karim_Janat',
  'Nuwan Thushara': 'Nuwan_Thushara',
  'Kwena Maphaka': 'Kwena_Maphaka',
  'Matthew Breetzke': 'Matthew_Breetzke',
};

const HEADERS = {
  'User-Agent': 'IPLLiteAuction/1.0 (https://localhost; verified-cricket-roster)',
  Accept: 'application/json',
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function isVerifiedCricketerSummary(data, playerName) {
  if (!data || data.type === 'disambiguation') return false;
  const desc = `${data.description || ''} ${data.extract || ''}`.toLowerCase();
  if (!/(cricket|cricketer|indian premier league|ipl|wicket-keeper|bowler|batsman|batter)/.test(desc)) {
    return false;
  }
  const surname = playerName.split(' ').slice(-1)[0].toLowerCase().replace(/[^a-z]/g, '');
  const titleLower = (data.title || '').toLowerCase();
  const extractLower = (data.extract || '').toLowerCase();
  return titleLower.includes(surname) && extractLower.includes(surname);
}

async function fetchSummaryImage(slug, playerName) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(slug)}`;
  const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(7000) }).catch(() => null);
  if (!res || !res.ok) return null;
  const data = await res.json().catch(() => null);
  if (!isVerifiedCricketerSummary(data, playerName)) return null;

  const imgUrl = data?.thumbnail?.source || data?.originalimage?.source || null;
  if (!imgUrl) return null;
  if (/\.svg$/i.test(imgUrl) || /Cricket_pictogram|Flag_of_|Commons-logo|No_image|padlock/i.test(imgUrl)) {
    return null;
  }
  return imgUrl;
}

async function fetchVerifiedWikiImage(playerName) {
  const candidates = [
    WIKI_SLUGS[playerName],
    playerName.replace(/ /g, '_'),
    `${playerName.replace(/ /g, '_')}_(cricketer)`,
    `${playerName.replace(/ /g, '_')}_(Indian_cricketer)`,
  ].filter(Boolean);

  for (const slug of candidates) {
    const imgUrl = await fetchSummaryImage(slug, playerName);
    if (imgUrl) return imgUrl;
  }

  // Fallback to Wikipedia cricketer search and verify strict match
  const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(playerName + ' cricketer')}&srlimit=2&format=json`;
  const sRes = await fetch(searchUrl, { headers: HEADERS, signal: AbortSignal.timeout(7000) }).catch(() => null);
  if (sRes && sRes.ok) {
    const sData = await sRes.json().catch(() => null);
    for (const hit of sData?.query?.search || []) {
      const imgUrl = await fetchSummaryImage(hit.title.replace(/ /g, '_'), playerName);
      if (imgUrl) return imgUrl;
    }
  }
  return null;
}

async function downloadImage(url, slug) {
  const res = await fetch(url, {
    headers: { 'User-Agent': HEADERS['User-Agent'] },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) return null;
  const ct = res.headers.get('content-type') || '';
  if (!ct.startsWith('image/')) return null;
  const ext = ct.includes('png') ? 'png' : ct.includes('webp') ? 'webp' : 'jpg';
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 2500) return null;
  const fileName = `${slug}.${ext}`;
  fs.writeFileSync(path.join(OUT_DIR, fileName), buf);
  return `/players/${fileName}`;
}

async function main() {
  let existingMap = {};
  if (fs.existsSync(MAP_PATH)) {
    try {
      existingMap = JSON.parse(fs.readFileSync(MAP_PATH, 'utf8'));
    } catch {
      existingMap = {};
    }
  }

  const uniquePlayers = new Map();
  for (const p of [...RETENTION_POOL, ...AUCTION_POOL]) {
    if (!uniquePlayers.has(p.name)) uniquePlayers.set(p.name, p);
  }

  const verifiedMap = {};
  const entries = [...uniquePlayers.values()];
  let verifiedCount = 0;

  for (const p of entries) {
    const existingRel = existingMap[p.name];
    if (existingRel && fs.existsSync(path.resolve(process.cwd(), 'public', existingRel.replace(/^\//, '')))) {
      verifiedMap[p.name] = existingRel;
      verifiedCount++;
      continue;
    }

    const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const wikiImg = await fetchVerifiedWikiImage(p.name);
    if (wikiImg) {
      const saved = await downloadImage(wikiImg, slug).catch(() => null);
      if (saved) {
        verifiedMap[p.name] = saved;
        verifiedCount++;
        console.log(`+ ${p.name} -> ${saved}`);
      }
    }
    await sleep(90);
  }

  fs.writeFileSync(MAP_PATH, JSON.stringify(verifiedMap, null, 2));
  console.log(`\nVerified & mapped locally: ${verifiedCount}/${entries.length} Wikipedia cricketer photos.`);
}

main();
