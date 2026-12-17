const IPL_RSS_SOURCES = [
  {
    name: 'Google News IPL',
    url: 'https://news.google.com/rss/search?q=IPL+cricket+OR+TATA+IPL&hl=en-IN&gl=IN&ceid=IN:en',
  },
  {
    name: 'TOI Cricket',
    url: 'https://timesofindia.indiatimes.com/rssfeeds/54829575.cms',
  },
];

const CACHE_TTL_MS = 5 * 60 * 1000;
let cachedIplNews = null;
let lastIplFetchedAt = 0;

function decodeHtml(str = '') {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTag(block, tag) {
  const m = block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'i'));
  return m ? decodeHtml(m[1]) : '';
}

function parseRss(xml, sourceName) {
  const items = [];
  const blocks = xml.match(/<item\b[^>]*>[\s\S]*?<\/item>/gi) || [];
  for (const b of blocks.slice(0, 12)) {
    const title = extractTag(b, 'title');
    const link = extractTag(b, 'link');
    const pubDate = extractTag(b, 'pubDate');
    const desc = extractTag(b, 'description');
    if (!title || !/^https?:\/\//i.test(link)) continue;
    const dt = pubDate ? new Date(pubDate) : new Date();
    items.push({
      id: Buffer.from(`${sourceName}:${link}`).toString('base64url').slice(0, 16),
      title,
      summary: desc || `${sourceName} latest IPL & Indian cricket update.`,
      link,
      source: sourceName,
      publishedAt: Number.isNaN(dt.getTime()) ? new Date().toISOString() : dt.toISOString(),
    });
  }
  return items;
}

const FALLBACK_IPL_HEADLINES = [
  {
    id: 'ipl-fb-1',
    title: 'IPL Retention & RTM Strategy: Why Franchises Save Cards for Marquee Sets',
    summary: 'With ₹120 Cr+ cycle purses and the 2025 RTM final-hike rule, saving 2+ RTM cards creates huge auction table leverage.',
    link: 'https://www.iplt20.com',
    source: 'IPL Wire',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'ipl-fb-2',
    title: 'Venue Intelligence: Chepauk Spin Grip vs Chinnaswamy High-Altitude Sixes',
    summary: 'Team balance swings dramatically between dry black-soil tracks in Chennai and Bengaluru’s 58m boundaries.',
    link: 'https://www.iplt20.com',
    source: 'Tactical Desk',
    publishedAt: new Date().toISOString(),
  },
  {
    id: 'ipl-fb-3',
    title: 'Uncapped Gems & Impact Sub Rules Reshaping Death-Over Lineups',
    summary: 'Domestic finishers and slower-ball specialists regularly outperform ₹15 Cr marquee buys on Fantasy Points per Crore.',
    link: 'https://www.iplt20.com',
    source: 'Scout Report',
    publishedAt: new Date().toISOString(),
  },
];

export async function getLatestIplNews({ forceRefresh = false } = {}) {
  const now = Date.now();
  if (!forceRefresh && cachedIplNews && now - lastIplFetchedAt < CACHE_TTL_MS) {
    return cachedIplNews;
  }

  const results = await Promise.allSettled(
    IPL_RSS_SOURCES.map(async (src) => {
      const res = await fetch(src.url, {
        signal: AbortSignal.timeout(4500),
        headers: { 'User-Agent': 'PavilionIPLWarRoom/1.0' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const xml = await res.text();
      return parseRss(xml, src.name);
    })
  );

  const liveArticles = [];
  for (const r of results) {
    if (r.status === 'fulfilled') liveArticles.push(...r.value);
  }

  // Filter cricket/IPL relevance when mixing general cricket RSS
  const sorted = liveArticles
    .filter((a) => /ipl|cricket|bcci|kohli|dhoni|rohit|bumrah|pant|iyer|csk|rcb|mi|kkr|srh|gt|lsg|dc|pbks|rr/i.test(a.title))
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 14);

  const payload = {
    live: sorted.length > 0,
    fetchedAt: new Date().toISOString(),
    articles: sorted.length > 0 ? sorted : FALLBACK_IPL_HEADLINES,
  };

  cachedIplNews = payload;
  lastIplFetchedAt = now;
  return payload;
}
