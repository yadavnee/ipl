import { RETENTION_POOL, AUCTION_POOL } from './iplCatalog.js';
import { getLatestIplNews } from './iplNews.js';

const ALL_PLAYERS = [...RETENTION_POOL, ...AUCTION_POOL];

const LIVE_SIGNAL_FEEDS = [
  {
    name: 'ESPNcricinfo Live Scores',
    url: 'https://static.cricinfo.com/rss/livescores.xml',
    weight: 1.6,
  },
  {
    name: 'ICC Player Rankings Wire',
    url: 'https://news.google.com/rss/search?q=ICC+T20I+OR+ODI+player+rankings+cricket&hl=en-IN&gl=IN&ceid=IN:en',
    weight: 1.5,
  },
  {
    name: 'Live IPL Form & Match Performance',
    url: 'https://news.google.com/rss/search?q=IPL+cricket+century+OR+wickets+OR+form+OR+MVP&hl=en-IN&gl=IN&ceid=IN:en',
    weight: 1.35,
  },
];

// Private internal baseline ICC T20I / white-ball form & current hype tier (server-only, never exposed per player)
const ICC_ELITE_SIGNAL = new Set([
  'Jasprit Bumrah', 'Suryakumar Yadav', 'Abhishek Sharma', 'Tilak Varma', 'Hardik Pandya',
  'Varun Chakaravarthy', 'Arshdeep Singh', 'Kuldeep Yadav', 'Axar Patel', 'Rashid Khan',
  'Travis Head', 'Jos Buttler', 'Phil Salt', 'Yashasvi Jaiswal', 'Nicholas Pooran',
  'Heinrich Klaasen', 'Pat Cummins', 'Josh Hazlewood', 'Kagiso Rabada', 'Trent Boult',
  'Virat Kohli', 'Rohit Sharma', 'Shubman Gill', 'Rishabh Pant', 'KL Rahul',
  'Sanju Samson', 'Ravindra Jadeja', 'Sunil Narine', 'Andre Russell', 'Mitchell Starc',
]);

const HYPE_SURGE_PLAYERS = new Set([
  'Cameron Green', 'Vaibhav Suryavanshi', 'Priyansh Arya', 'Digvesh Rathi',
  'Ayush Mhatre', 'Vignesh Puthur', 'Noor Ahmad', 'Sai Sudharsan', 'Shreyas Iyer',
  'Rajat Patidar', 'Riyan Parag', 'Abhishek Porel', 'Dewald Brevis', 'Jacob Bethell',
  'Matheesha Pathirana', 'Mayank Yadav', 'Harshit Rana', 'Nitish Kumar Reddy', 'Ashutosh Sharma',
]);

let inMemoryPulseMap = new Map();
let pulseTelemetry = {
  active: true,
  autoSyncIntervalSec: 120,
  trackedPlayers: ALL_PLAYERS.length,
  liveSourcesOnline: 0,
  articlesAnalyzed: 0,
  hotBuzzCount: 0,
  lastSyncedAt: null,
  syncCount: 0,
};

function stripXmlText(xml = '') {
  const items = [];
  const blocks = xml.match(/<item\b[^>]*>[\s\S]*?<\/item>/gi) || [];
  for (const b of blocks.slice(0, 40)) {
    const title = (b.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '')
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/<[^>]+>/g, ' ')
      .trim();
    const desc = (b.match(/<description[^>]*>([\s\S]*?)<\/description>/i)?.[1] || '')
      .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
      .replace(/<[^>]+>/g, ' ')
      .trim();
    if (title) items.push(`${title} ${desc}`.toLowerCase());
  }
  return items;
}

/**
 * Multi-factor Moneyball + T20 Phase Analytical Valuation (strictly internal/classified).
 * Evaluates true batting/bowling/phase impact, scarcity, Indian capped slot freedom, and ICC tier.
 */
function buildBaselineHiddenScore(player) {
  const bat = player.bat || 68;
  const bowl = player.bowl || 58;
  const pp = player.pp || 74;
  const death = player.death || 74;
  const ovr = player.ovr || 76;

  let impactScore = 0;
  if (player.role === 'BOWL') {
    impactScore = bowl * 0.52 + death * 0.28 + pp * 0.20;
  } else if (player.role === 'AR') {
    impactScore = bat * 0.36 + bowl * 0.38 + death * 0.16 + pp * 0.10 + 4.8;
  } else if (player.role === 'WK') {
    impactScore = bat * 0.52 + pp * 0.22 + death * 0.26 + (bat >= 84 ? 4.2 : 2.2);
  } else {
    impactScore = bat * 0.54 + pp * 0.24 + death * 0.22;
  }

  // Blend true OVR consistency with phase impact
  let score = impactScore * 0.62 + ovr * 0.38;

  // Scarcity & tactical slot premiums
  if (player.nat === 'IND' && player.capped !== false) score += 2.6; // Saves precious OS slot
  if (/death|yorker|slog|mystery|spin|orthodox|wrist|googly/i.test(player.tag || '')) score += 1.6;
  if (ICC_ELITE_SIGNAL.has(player.name)) score += 7.5;
  if (HYPE_SURGE_PLAYERS.has(player.name)) score += 5.2;

  return Number(score.toFixed(2));
}

function scoreLiveMentions(player, corpusEntries) {
  const full = player.name.toLowerCase();
  const parts = full.split(/\s+/);
  const surname = parts[parts.length - 1];
  const uniqueSurname = surname.length >= 6 ? surname : full;

  let mentions = 0;
  let formDelta = 0;
  let iccBonus = 0;

  for (const entry of corpusEntries) {
    const matched = entry.text.includes(full) || (uniqueSurname !== full && entry.text.includes(uniqueSurname));
    if (!matched) continue;
    mentions += 1;
    const t = entry.text;

    if (/icc|ranking|ranked|no\.?\s*1|top\s*5|top\s*10|rating points|climbs|rises/i.test(t)) {
      iccBonus += 2.6 * entry.weight;
    }
    if (/century|hundred|50\b|fifty|fifer|5-for|hat-trick|unbeaten|match-winning|mvp|player of the match|orange cap|purple cap|blitz|smashes|wicket/i.test(t)) {
      formDelta += 2.0 * entry.weight;
    }
    if (/bidding war|retained|record|breakout|sensation|star|spotlight|captain/i.test(t)) {
      formDelta += 1.2 * entry.weight;
    }
    if (/injured|ruled out|surgery|niggle|dropped|slump|fracture|unavailable/i.test(t)) {
      formDelta -= 5.8;
    }
  }

  return {
    mentions,
    iccBonus: Number(Math.min(13, iccBonus).toFixed(2)),
    formDelta: Number(Math.max(-11, Math.min(11, formDelta)).toFixed(2)),
  };
}

export async function syncLivePlayerPulse(db, { force = false } = {}) {
  const now = Date.now();
  if (!force && pulseTelemetry.lastSyncedAt && now - new Date(pulseTelemetry.lastSyncedAt).getTime() < 90_000) {
    return pulseTelemetry;
  }

  const corpusEntries = [];
  let sourcesOnline = 0;

  const [newsResult, ...rssResults] = await Promise.allSettled([
    getLatestIplNews({ forceRefresh: force }),
    ...LIVE_SIGNAL_FEEDS.map(async (src) => {
      const res = await fetch(src.url, {
        signal: AbortSignal.timeout(4500),
        headers: { 'User-Agent': 'IPLLiteAuctionPulse/1.0' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const xml = await res.text();
      return { src, texts: stripXmlText(xml) };
    }),
  ]);

  if (newsResult.status === 'fulfilled' && Array.isArray(newsResult.value?.articles)) {
    sourcesOnline += 1;
    for (const art of newsResult.value.articles) {
      corpusEntries.push({
        weight: 1.2,
        text: `${art.title || ''} ${art.summary || ''}`.toLowerCase(),
      });
    }
  }

  for (const res of rssResults) {
    if (res.status === 'fulfilled') {
      sourcesOnline += 1;
      for (const text of res.value.texts) {
        corpusEntries.push({ weight: res.value.src.weight, text });
      }
    }
  }

  const nextMap = new Map();
  const ops = [];
  let hotBuzzCount = 0;
  const syncedIso = new Date().toISOString();

  for (const p of ALL_PLAYERS) {
    const baseHidden = buildBaselineHiddenScore(p);
    const liveSig = scoreLiveMentions(p, corpusEntries);
    if (liveSig.mentions > 0) hotBuzzCount += 1;

    const hiddenScore = Number((baseHidden + liveSig.iccBonus + liveSig.formDelta).toFixed(2));
    const doc = {
      playerId: p.id,
      name: p.name,
      role: p.role,
      hiddenScore,
      iccBonus: liveSig.iccBonus,
      formDelta: liveSig.formDelta,
      mentionsCount: liveSig.mentions,
      updatedAt: syncedIso,
    };
    nextMap.set(p.id, doc);
    nextMap.set(p.name.toLowerCase(), doc);

    if (db) {
      ops.push({
        updateOne: {
          filter: { playerId: p.id },
          update: { $set: doc },
          upsert: true,
        },
      });
    }
  }

  inMemoryPulseMap = nextMap;

  if (db && ops.length) {
    await db.collection('player_hidden_ratings').bulkWrite(ops, { ordered: false }).catch((err) => {
      console.error('player_hidden_ratings sync warning:', err.message);
    });
  }

  pulseTelemetry = {
    active: true,
    autoSyncIntervalSec: 120,
    trackedPlayers: ALL_PLAYERS.length,
    liveSourcesOnline: sourcesOnline,
    articlesAnalyzed: corpusEntries.length,
    hotBuzzCount,
    lastSyncedAt: syncedIso,
    syncCount: pulseTelemetry.syncCount + 1,
  };

  return pulseTelemetry;
}

export async function ensurePulseLoaded(db) {
  if (inMemoryPulseMap.size > 0) return inMemoryPulseMap;
  if (db) {
    const saved = await db.collection('player_hidden_ratings').find({}).toArray().catch(() => []);
    if (saved.length > 0) {
      const m = new Map();
      for (const doc of saved) {
        m.set(doc.playerId, doc);
        if (doc.name) m.set(doc.name.toLowerCase(), doc);
      }
      inMemoryPulseMap = m;
      return inMemoryPulseMap;
    }
  }
  await syncLivePlayerPulse(db, { force: true });
  return inMemoryPulseMap;
}

export function getPublicPulseTelemetry() {
  return { ...pulseTelemetry };
}

function getSecretPlayerRating(player) {
  if (!player) return 70;
  const hit = inMemoryPulseMap.get(player.id) || inMemoryPulseMap.get((player.name || '').toLowerCase());
  if (hit && typeof hit.hiddenScore === 'number') return hit.hiddenScore;
  return buildBaselineHiddenScore(player);
}

function ordinalLabel(pos) {
  if (pos === 1) return '1st Position';
  if (pos === 2) return '2nd Position';
  if (pos === 3) return '3rd Position';
  return `${pos}th Position`;
}

/**
 * Deep Squad Analytics & Synergy Evaluation (never leaks per-player hidden points).
 * Analyzes XI strength, Impact Sub, Bench Reserve, 5+ bowling coverage, WK rule,
 * Powerplay & Death phase readiness, spin diversity, and Moneyball purse efficiency.
 */
export function computeDynamicTeamRankings(room) {
  if (!room || !Array.isArray(room.franchises)) return [];

  const scored = room.franchises.map((f) => {
    const squad = f.squad || [];
    const xi = (f.xiIds || []).length
      ? f.xiIds.map((id) => squad.find((p) => p.id === id)).filter(Boolean)
      : squad.slice(0, 11);
    const impact = f.impactId ? squad.find((p) => p.id === f.impactId) : null;
    const bench = squad.filter((p) => !xi.some((x) => x.id === p.id) && p.id !== impact?.id);

    const xiHiddenSum = xi.reduce((s, p) => s + getSecretPlayerRating(p), 0);
    const impactBonus = impact ? getSecretPlayerRating(impact) * 0.68 : 0;
    const benchBonus = bench
      .slice()
      .sort((a, b) => getSecretPlayerRating(b) - getSecretPlayerRating(a))
      .slice(0, 5)
      .reduce((s, p) => s + getSecretPlayerRating(p) * 0.2, 0);

    // Phase-by-phase IPL squad analytics
    const bowlers = xi.filter((p) => p.role === 'BOWL' || p.role === 'AR').length;
    const hasWk = xi.some((p) => p.role === 'WK');
    const osCount = xi.filter((p) => p.nat === 'OS').length;
    const spinOptions = xi.filter((p) => /spin|orthodox|googly|leg-break|wrist|mystery|carrom/i.test(p.tag || '')).length;
    const ppHitters = xi.filter((p) => (p.role === 'BAT' || p.role === 'WK') && (p.pp || 75) >= 83).length;
    const deathBowlers = xi.filter((p) => (p.role === 'BOWL' || p.role === 'AR') && (p.death || 75) >= 84).length;
    const captainBoost = f.captainId ? 10 : 0;

    let tacticalAdj = captainBoost;
    if (xi.length >= 11) tacticalAdj += 36;
    else tacticalAdj -= (11 - xi.length) * 34;

    if (hasWk) tacticalAdj += 20;
    else tacticalAdj -= 34;

    if (bowlers >= 6) tacticalAdj += 28;
    else if (bowlers >= 5) tacticalAdj += 18;
    else tacticalAdj -= (5 - bowlers) * 24;

    if (osCount <= 4) tacticalAdj += 12;
    else tacticalAdj -= 50;

    if (spinOptions >= 2) tacticalAdj += 14;
    if (ppHitters >= 2) tacticalAdj += 12;
    if (deathBowlers >= 2) tacticalAdj += 15;

    // Moneyball efficiency: high hidden impact relative to spent purse + reserve depth
    const smartPurseBonus = Math.min(20, (f.purse || 0) * 0.85);
    const depthBonus = squad.length >= 15 ? 12 : squad.length < 11 ? -30 : 0;
    const seasonWinBonus = (f.pts || 0) * 6;

    const rawTeamScore = Math.max(
      100,
      Math.round(xiHiddenSum + impactBonus + benchBonus + tacticalAdj + smartPurseBonus + depthBonus + seasonWinBonus)
    );

    const summaryTags = [];
    if (xi.length >= 11 && hasWk && bowlers >= 5) summaryTags.push('Balanced XI');
    else if (!hasWk) summaryTags.push('Missing WK');
    if (bowlers < 5) summaryTags.push('Short on Bowlers');
    if (deathBowlers >= 2) summaryTags.push('Death Control');
    if (spinOptions >= 2) summaryTags.push('Spin Threat');
    if (ppHitters >= 2) summaryTags.push('PP Firepower');
    if (bench.length >= 4) summaryTags.push('Deep Bench');
    if (summaryTags.length === 0) summaryTags.push('Core Ready');

    return {
      short: f.short,
      name: f.name,
      color: f.color,
      ownerName: f.ownerName,
      isHuman: Boolean(f.isHuman),
      squadSize: squad.length,
      purseLeft: Number((f.purse || 0).toFixed(2)),
      teamScore: rawTeamScore,
      verdict: summaryTags.slice(0, 3).join(' · '),
    };
  });

  scored.sort((a, b) => b.teamScore - a.teamScore || b.purseLeft - a.purseLeft);

  return scored.map((entry, idx) => {
    const position = idx + 1;
    const tierBadge =
      position === 1
        ? 'CHAMPION FAVORITE'
        : position === 2
          ? 'TITLE CHALLENGER'
          : position <= 4
            ? 'PLAYOFF CONTENDER'
            : 'DARK HORSE';
    return {
      position,
      positionLabel: ordinalLabel(position),
      tierBadge,
      ...entry,
    };
  });
}

let schedulerStarted = false;
export function startPlayerPulseScheduler(db, onPulseUpdated = null) {
  if (schedulerStarted) return;
  schedulerStarted = true;

  const runSync = async () => {
    try {
      const tel = await syncLivePlayerPulse(db, { force: true });
      if (typeof onPulseUpdated === 'function') {
        await onPulseUpdated(tel);
      }
    } catch (err) {
      console.error('Autonomous player pulse sync warning:', err.message);
    }
  };

  runSync();
  // Continuous self-updating loop every 2 minutes (zero manual intervention needed)
  const handle = setInterval(runSync, 2 * 60 * 1000);
  if (typeof handle.unref === 'function') handle.unref();
}
