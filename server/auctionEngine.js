import {
  AUCTION_POOL,
  IPL_FRANCHISES,
  IPL_VENUES,
  RETENTION_POOL,
  calcRetentionCost,
  getBidIncrement,
  selectAuctionPool,
} from './iplCatalog.js';
import { computeDynamicTeamRankings, ensurePulseLoaded, syncLivePlayerPulse } from './playerPulse.js';

const BASE_PURSE_CR = 120;

export async function ensureAuctionIndexes(db) {
  await Promise.all([
    db.collection('auction_rooms').createIndex({ roomCode: 1 }, { unique: true }),
    db.collection('auction_rooms').createIndex({ status: 1, paused: 1 }),
    db.collection('auction_rooms').createIndex({ updatedAt: -1 }),
    db.collection('auction_events').createIndex({ roomCode: 1, createdAt: -1 }),
    db.collection('auction_banter').createIndex({ roomCode: 1, createdAt: -1 }),
    db.collection('player_hidden_ratings').createIndex({ playerId: 1 }, { unique: true }),
    db.collection('players_catalog').createIndex({ id: 1 }, { unique: true }),
    db.collection('season_results').createIndex({ roomCode: 1, seasonNumber: -1 }),
  ]);

  await ensurePulseLoaded(db);

  const docs = [
    ...RETENTION_POOL.map((p) => ({ ...p, poolType: 'retention' })),
    ...AUCTION_POOL.map((p) => ({ ...p, poolType: 'auction' })),
  ];
  const catalogCount = await db.collection('players_catalog').countDocuments();
  if (catalogCount !== docs.length) {
    const ops = docs.map((doc) => ({
      updateOne: {
        filter: { id: doc.id },
        update: { $set: doc },
        upsert: true,
      },
    }));
    await db.collection('players_catalog').bulkWrite(ops, { ordered: false }).catch(() => {});
  }
}

export async function recordAuctionEvent(db, roomCode, type, message, meta = {}) {
  const doc = {
    roomCode,
    type,
    message,
    meta,
    createdAt: new Date().toISOString(),
  };
  await db.collection('auction_events').insertOne(doc);
  return doc;
}

function generateRoomCode() {
  return `IPL-${Math.floor(1000 + Math.random() * 9000)}`;
}

export function canFranchiseBid(franchise, nextBid, player) {
  if (!franchise || !player) return false;
  if ((franchise.squad || []).length >= 25) return false;
  if (player.nat === 'OS' && franchise.squad.filter((p) => p.nat === 'OS').length >= 8) return false;
  return franchise.purse >= nextBid;
}

export function evaluateSquadDNA(franchise) {
  const squad = franchise.squad || [];
  const xi = (franchise.xiIds || []).length
    ? franchise.xiIds.map((id) => squad.find((p) => p.id === id)).filter(Boolean)
    : squad.slice(0, 11);

  if (xi.length === 0) {
    return {
      overall: 60,
      grade: 'C',
      bars: [
        { label: 'Batting Firepower', val: 50 },
        { label: 'Bowling Attack', val: 50 },
        { label: 'Spin & Chepauk Edge', val: 50 },
        { label: 'Death Overs Control', val: 50 },
        { label: 'Bench Depth', val: 30 },
      ],
      roast: 'Empty war room — draft players to unlock full tactical DNA.',
    };
  }

  const avgBat = xi.reduce((s, p) => s + (p.bat || 70), 0) / xi.length;
  const bowlers = xi.filter((p) => p.role === 'BOWL' || p.role === 'AR');
  const avgBowl = bowlers.length
    ? bowlers.reduce((s, p) => s + (p.bowl || 72), 0) / bowlers.length
    : 52;
  const avgDeath = xi.reduce((s, p) => s + (p.death || 75), 0) / xi.length;
  const spinPool = xi.filter((p) => /spin|orthodox|googly|leg-break|wrist|mystery|carrom/i.test(p.tag || ''));
  const spinScore = Math.min(98, 56 + spinPool.length * 14);
  const depthScore = Math.min(99, Math.round(squad.length * 5.2));
  const hasWk = xi.some((p) => p.role === 'WK');

  const overall = Math.round(
    avgBat * 0.3 + avgBowl * 0.3 + avgDeath * 0.16 + spinScore * 0.12 + depthScore * 0.12 + (hasWk ? 3 : -6)
  );
  const grade = overall >= 87 ? 'S' : overall >= 81 ? 'A' : overall >= 74 ? 'B' : 'C';

  let roast = '';
  if (!hasWk) {
    roast = 'Zero wicketkeepers in your XI — someone is about to keep wickets in batting pads! Hit the Trade Desk.';
  } else if (bowlers.length < 4) {
    roast = `All-gas-no-brakes auction: only ${bowlers.length} bowlers in the XI. Chinnaswamy is going to feel like a 250-run nightmare.`;
  } else if (overall >= 86) {
    roast = `Clinical franchise building. Balanced powerplay, ${spinPool.length} spin weapons, and genuine death control — certified title favorite.`;
  } else {
    roast = `Competitive core, though ${spinPool.length === 0 ? 'lack of specialist spin could hurt at Chepauk' : 'bench depth could get tested during mid-season niggles'}.`;
  }

  return {
    overall,
    grade,
    bars: [
      { label: 'Batting Firepower', val: Math.min(99, Math.round(avgBat + 6)) },
      { label: 'Bowling Attack', val: Math.min(99, Math.round(avgBowl)) },
      { label: 'Spin & Chepauk Edge', val: spinScore },
      { label: 'Death Overs Control', val: Math.min(99, Math.round(avgDeath)) },
      { label: 'Squad & Bench Depth', val: depthScore },
    ],
    roast,
  };
}

export function autoPickBestXI(franchise) {
  const sorted = [...(franchise.squad || [])].sort((a, b) => (b.ovr || 75) - (a.ovr || 75));
  const xi = [];
  let osCount = 0;

  const tryAdd = (p) => {
    if (!p || xi.length >= 11 || xi.includes(p.id)) return false;
    if (p.nat === 'OS' && osCount >= 4) return false;
    xi.push(p.id);
    if (p.nat === 'OS') osCount++;
    return true;
  };

  // Guarantee at least 1 WK + up to 5 bowling/all-rounder options first for balanced Playing XI
  tryAdd(sorted.find((p) => p.role === 'WK'));
  let bowlCount = 0;
  for (const p of sorted) {
    if (bowlCount >= 5) break;
    if (p.role === 'BOWL' || p.role === 'AR') {
      if (tryAdd(p)) bowlCount++;
    }
  }

  for (const p of sorted) {
    if (xi.length >= 11) break;
    tryAdd(p);
  }

  const impact = sorted.find((p) => !xi.includes(p.id)) || null;
  return {
    xiIds: xi,
    impactId: impact ? impact.id : null,
    captainId: xi[0] || null,
  };
}

function classifyAuctionDeal(player, price) {
  const fairValue = Math.max(player.base + 0.55, ((player.ovr || 78) - 75) * 0.92);
  if (price <= fairValue * 0.72 || (price <= player.base + 0.5 && (player.ovr || 75) >= 82)) {
    return {
      dealTier: 'STEAL DEAL',
      dealEmoji: '🔥',
      dealSummary: `Daylight robbery! Signed well below ₹${fairValue.toFixed(1)} Cr market value.`,
    };
  }
  if (price <= fairValue * 1.05) {
    return {
      dealTier: 'BEST DEAL',
      dealEmoji: '✨',
      dealSummary: `Championship value! Locked in right inside the ₹${fairValue.toFixed(1)} Cr sweet spot.`,
    };
  }
  if (price <= fairValue * 1.38) {
    return {
      dealTier: 'FAIR BUY',
      dealEmoji: '👍',
      dealSummary: 'Balanced bidding — acquired at fair market valuation.',
    };
  }
  return {
    dealTier: 'PANIC DEAL',
    dealEmoji: '🚨',
    dealSummary: `Purse Alert! Paid ${Math.round(((price - fairValue) / Math.max(0.5, fairValue)) * 100)}% over market value!`,
  };
}

function buildCommentatorLine(player, price, franchise, viaRtm = false) {
  const fairValue = Math.max(player.base + 0.5, (player.ovr - 76) * 0.85);
  if (viaRtm) {
    return `RTM HIJACK! ${franchise.short} snatched ${player.name} back for ₹${price.toFixed(2)} Cr!`;
  }
  if (price >= fairValue * 1.45 && price >= 8) {
    return `PANIC TAX! ${franchise.short} splashed ₹${price.toFixed(2)} Cr on ${player.name} — purse alarm bells ringing!`;
  }
  if (price <= player.base + 0.5 && player.ovr >= 86) {
    return `STEAL OF THE SET! ${franchise.short} got ${player.name} (${player.ovr} OVR) at a bargain ₹${price.toFixed(2)} Cr!`;
  }
  return `HAMMER DOWN! ${player.name} joins ${franchise.short} for ₹${price.toFixed(2)} Cr.`;
}

export async function createAuctionRoom(
  db,
  {
    hostName = 'Host',
    hostClientId,
    franchiseCode = 'MI',
    retainedIds = [],
    teamCount = 10,
    auctionFormat = 'mega',
    turboPool = false,
    allowAiBots = false,
    allowMindGames = true,
    isPrivate = true,
    passcode = '',
  }
) {
  let roomCode = generateRoomCode();
  for (let i = 0; i < 5; i++) {
    const exists = await db.collection('auction_rooms').findOne({ roomCode });
    if (!exists) break;
    roomCode = generateRoomCode();
  }

  const aiEnabled = Boolean(allowAiBots);
  const count = Math.min(10, Math.max(2, Number(teamCount) || 10));
  const resolvedFormat = turboPool ? 'short' : ['mega', 'mini', 'short'].includes(auctionFormat) ? auctionFormat : 'mega';
  const selectedPool = IPL_FRANCHISES.slice(0, count);
  if (!selectedPool.some((f) => f.short === franchiseCode)) {
    selectedPool[selectedPool.length - 1] = IPL_FRANCHISES.find((f) => f.short === franchiseCode) || IPL_FRANCHISES[0];
  }

  const validRetained = (Array.isArray(retainedIds) ? retainedIds : []).slice(0, 6);
  const retainedSet = new Set(validRetained);

  const franchises = selectedPool.map((f) => {
    const isHost = f.short === franchiseCode;
    const squad = [];
    let purse = BASE_PURSE_CR;
    let rtmLeft = 6;

    if (isHost) {
      const cost = calcRetentionCost(validRetained);
      purse = Number((BASE_PURSE_CR - cost).toFixed(2));
      rtmLeft = Math.max(0, 6 - validRetained.length);
      for (const rid of validRetained) {
        const rp = RETENTION_POOL.find((p) => p.id === rid);
        if (rp) {
          squad.push({ ...rp, price: rp.base, retained: true });
        }
      }
    } else if (aiEnabled) {
      const aiIcon = RETENTION_POOL.find((p) => p.team === f.short && !retainedSet.has(p.id));
      if (aiIcon) {
        squad.push({ ...aiIcon, price: aiIcon.base, retained: true });
        purse = Number((BASE_PURSE_CR - aiIcon.base).toFixed(2));
        rtmLeft = 5;
      }
    }

    return {
      short: f.short,
      name: f.name,
      color: f.color,
      homeVenue: f.homeVenue,
      ownerClientId: isHost ? hostClientId : null,
      ownerName: isHost ? hostName : aiEnabled ? `${f.short} AI` : 'Open Seat',
      isHuman: isHost,
      purse,
      rtmLeft,
      sealedBidUsed: false,
      freezeUsed: false,
      squad,
      xiIds: [],
      impactId: null,
      captainId: null,
      w: 0,
      l: 0,
      pts: 0,
      nrr: 0,
    };
  });

  const lots = selectAuctionPool(resolvedFormat);
  const firstLot = lots[0];
  const cleanPasscode = String(passcode || '').trim();

  const roomDoc = {
    roomCode,
    hostClientId: hostClientId || null,
    hostName: String(hostName || 'Host').trim() || 'Host',
    allowAiBots: aiEnabled,
    isPrivate: Boolean(isPrivate),
    hasPasscode: Boolean(cleanPasscode),
    passcode: cleanPasscode,
    auctionFormat: resolvedFormat,
    status: 'lobby', // 'lobby' | 'live' | 'post_auction'
    allowMindGames: Boolean(allowMindGames),
    turboPool: resolvedFormat === 'short',
    seasonNumber: 1,
    lotIndex: 0,
    lots,
    currentBid: firstLot.base,
    highestBidder: null, // franchise short code
    clockEndsAt: null,
    paused: false,
    rtmPending: null,
    sealedBids: {}, // { [franchiseShort]: amount } for current lot
    frozenUntil: null,
    frozenBy: null,
    commentary: `${hostName} opened ${aiEnabled ? 'Friends + AI' : 'Friends-Only (No AI)'} War Room ${roomCode}. Waiting for Creator to start!`,
    franchises,
    trades: [],
    season: {
      schedule: [],
      played: 0,
      finished: false,
      champion: null,
      logs: [],
      playerStats: {},
    },
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  await db.collection('auction_rooms').insertOne(roomDoc);
  await recordAuctionEvent(db, roomCode, 'ROOM_CREATED', `${hostName} created room ${roomCode} as ${franchiseCode}`);
  return sanitizeRoomForClient(roomDoc);
}

export async function joinAuctionRoom(db, { roomCode, playerName = 'Friend', clientId, franchiseCode, passcode = '' }) {
  const code = String(roomCode || '').trim().toUpperCase();
  const room = await db.collection('auction_rooms').findOne({ roomCode: code });
  if (!room) {
    const err = new Error(`Room ${code} not found`);
    err.status = 404;
    throw err;
  }

  const existing = room.franchises.find((f) => f.ownerClientId === clientId);
  if (!existing && room.passcode && String(passcode || '').trim() !== room.passcode) {
    const err = new Error(`Invalid room passcode for ${code}.`);
    err.status = 403;
    throw err;
  }

  // Already assigned?
  if (existing && (!franchiseCode || existing.short === franchiseCode)) {
    return sanitizeRoomForClient(room);
  }

  if (room.status !== 'lobby' && !existing) {
    if (room.allowAiBots === false) {
      if (franchiseCode) {
        const err = new Error('Auction already started in Friends-Only (No AI) mode. Watching live as spectator.');
        err.status = 409;
        throw err;
      }
      return sanitizeRoomForClient(room);
    }
  }

  let target = franchiseCode
    ? room.franchises.find((f) => f.short === franchiseCode && (!f.isHuman || f.ownerClientId === clientId))
    : room.franchises.find((f) => !f.isHuman);

  if (!target) {
    // Allow spectator mode or error if requested slot taken
    if (franchiseCode) {
      const err = new Error(`Franchise ${franchiseCode} is already claimed by another friend.`);
      err.status = 409;
      throw err;
    }
    return sanitizeRoomForClient(room);
  }

  await db.collection('auction_rooms').updateOne(
    { roomCode: code, 'franchises.short': target.short },
    {
      $set: {
        'franchises.$.isHuman': true,
        'franchises.$.ownerClientId': clientId,
        'franchises.$.ownerName': playerName,
        updatedAt: new Date().toISOString(),
      },
      $inc: { version: 1 },
    }
  );

  // Release previous franchise if switching in lobby
  if (existing && existing.short !== target.short) {
    await db.collection('auction_rooms').updateOne(
      { roomCode: code, 'franchises.short': existing.short },
      {
        $set: {
          'franchises.$.isHuman': false,
          'franchises.$.ownerClientId': null,
          'franchises.$.ownerName': room.allowAiBots ? `${existing.short} AI` : 'Open Seat',
        },
      }
    );
  }

  await recordAuctionEvent(db, code, 'PLAYER_JOINED', `${playerName} took control of ${target.short}`);
  const updated = await db.collection('auction_rooms').findOne({ roomCode: code });
  return sanitizeRoomForClient(updated);
}

export async function updateRoomLobbyConfig(db, { roomCode, clientId = null, allowAiBots }) {
  const code = String(roomCode || '').trim().toUpperCase();
  const room = await db.collection('auction_rooms').findOne({ roomCode: code });
  if (!room) throw new Error('Room not found');
  if (room.status !== 'lobby') {
    const err = new Error('Room mode can only be changed before starting the auction.');
    err.status = 400;
    throw err;
  }
  if (room.hostClientId && clientId && room.hostClientId !== clientId) {
    const err = new Error(`Only Room Creator (${room.hostName || 'Host'}) can change AI settings.`);
    err.status = 403;
    throw err;
  }

  const nextAi = Boolean(allowAiBots);
  const nextFranchises = room.franchises.map((f) => {
    if (f.isHuman) return f;
    return {
      ...f,
      ownerName: nextAi ? `${f.short} AI` : 'Open Seat',
    };
  });

  const updated = await db.collection('auction_rooms').findOneAndUpdate(
    { roomCode: code, status: 'lobby' },
    {
      $set: {
        allowAiBots: nextAi,
        franchises: nextFranchises,
        commentary: nextAi
          ? 'Host enabled AI War Rooms for unclaimed seats.'
          : 'Host switched to Strict Friends-Only Mode — ZERO AI bots will enter!',
        updatedAt: new Date().toISOString(),
      },
      $inc: { version: 1 },
    },
    { returnDocument: 'after' }
  );
  return sanitizeRoomForClient(updated);
}

export async function startRoomAuction(db, roomCode, clientId = null) {
  const code = String(roomCode || '').trim().toUpperCase();
  const room = await db.collection('auction_rooms').findOne({ roomCode: code });
  if (!room) throw new Error('Room not found');
  if (room.status === 'live') return sanitizeRoomForClient(room);

  if (room.hostClientId && clientId && room.hostClientId !== clientId) {
    const err = new Error(`Only Room Creator (${room.hostName || 'Host'}) can start the auction.`);
    err.status = 403;
    throw err;
  }

  let activeFranchises = room.franchises;
  if (room.allowAiBots === false) {
    const humansOnly = room.franchises.filter((f) => f.isHuman);
    activeFranchises = humansOnly.length > 0 ? humansOnly : [room.franchises[0]];
  }

  const firstLot = room.lots[0];
  const clockEndsAt = new Date(Date.now() + 12000).toISOString();

  const updated = await db.collection('auction_rooms').findOneAndUpdate(
    { roomCode: code, status: 'lobby' },
    {
      $set: {
        status: 'live',
        franchises: activeFranchises,
        lotIndex: 0,
        currentBid: firstLot.base,
        highestBidder: null,
        clockEndsAt,
        paused: false,
        rtmPending: null,
        sealedBids: {},
        commentary: `Auctioneer: ${activeFranchises.length}-Team ${room.allowAiBots ? '' : 'Friends-Only '}Floor LIVE! Lot #1 ${firstLot.name} opens at ₹${firstLot.base.toFixed(2)} Cr.`,
        updatedAt: new Date().toISOString(),
      },
      $inc: { version: 1 },
    },
    { returnDocument: 'after' }
  );

  await recordAuctionEvent(
    db,
    code,
    'AUCTION_STARTED',
    `Live auction started with ${activeFranchises.length} team(s)${room.allowAiBots ? '' : ' (Friends Only · No AI)'} & ${room.lots.length} players`
  );
  return sanitizeRoomForClient(updated || room);
}

export async function placeBidAtomic(db, { roomCode, franchiseShort, jump = false, incrementCr = null, isAI = false }) {
  const room = await db.collection('auction_rooms').findOne({ roomCode });
  if (!room || room.status !== 'live' || room.rtmPending || room.paused) {
    return { ok: false, reason: 'Auction is not accepting bids right now.' };
  }
  if (room.frozenUntil && new Date(room.frozenUntil).getTime() > Date.now() && room.frozenBy !== franchiseShort) {
    return { ok: false, reason: `Paddle FROZEN by ${room.frozenBy}'s Wildcard!` };
  }

  const lot = room.lots[room.lotIndex];
  if (!lot) return { ok: false, reason: 'No active player lot.' };
  if (room.highestBidder === franchiseShort) {
    return { ok: false, reason: 'You already hold the highest bid.' };
  }

  const franchise = room.franchises.find((f) => f.short === franchiseShort);
  if (!franchise) return { ok: false, reason: 'Franchise not found.' };

  const customInc = [0.2, 0.5, 1.0, 2.0].includes(Number(incrementCr)) ? Number(incrementCr) : null;
  const step = room.highestBidder === null ? (jump ? 1.0 : 0) : jump ? 1.0 : (customInc ?? getBidIncrement(room.currentBid));
  const nextBid = room.highestBidder === null && !jump ? lot.base : Number((room.currentBid + step).toFixed(2));

  if (!canFranchiseBid(franchise, nextBid, lot)) {
    return { ok: false, reason: 'Insufficient purse or overseas/squad limit reached.' };
  }

  const newClockEndsAt = new Date(Math.max(new Date(room.clockEndsAt).getTime(), Date.now() + 6500)).toISOString();
  const commentary =
    nextBid > (lot.ovr - 76) * 1.15 && nextBid >= 8
      ? `Whoa! ${franchiseShort} pushing ${lot.name} to ₹${nextBid.toFixed(2)} Cr — bidding war heating up!`
      : `${franchiseShort} bids ₹${nextBid.toFixed(2)} Cr for ${lot.name}.`;

  // Atomic conditional update prevents race conditions & double bids
  const updated = await db.collection('auction_rooms').findOneAndUpdate(
    {
      roomCode,
      status: 'live',
      lotIndex: room.lotIndex,
      rtmPending: null,
      version: room.version,
      ...(room.highestBidder === null
        ? { highestBidder: null }
        : { currentBid: { $lt: nextBid } }),
    },
    {
      $set: {
        currentBid: nextBid,
        highestBidder: franchiseShort,
        clockEndsAt: newClockEndsAt,
        commentary,
        updatedAt: new Date().toISOString(),
      },
      $inc: { version: 1 },
    },
    { returnDocument: 'after' }
  );

  if (!updated) {
    return { ok: false, reason: 'Outbid in the same millisecond — try again!' };
  }

  if (!isAI || Math.random() < 0.65) {
    await recordAuctionEvent(db, roomCode, 'BID', `${franchiseShort} bid ₹${nextBid.toFixed(2)} Cr for ${lot.name}`, {
      franchiseShort,
      amount: nextBid,
      lotId: lot.id,
    });
  }

  return { ok: true, room: sanitizeRoomForClient(updated) };
}

export async function activateBudgetFreeze(db, { roomCode, franchiseShort }) {
  const room = await db.collection('auction_rooms').findOne({ roomCode });
  if (!room || room.status !== 'live' || !room.allowMindGames) {
    return { ok: false, reason: 'Wildcard Freeze unavailable.' };
  }
  const franchise = room.franchises.find((f) => f.short === franchiseShort);
  if (!franchise || franchise.freezeUsed) {
    return { ok: false, reason: 'Budget Freeze wildcard already used.' };
  }
  const frozenUntil = new Date(Date.now() + 4500).toISOString();
  const updated = await db.collection('auction_rooms').findOneAndUpdate(
    { roomCode, status: 'live', 'franchises.short': franchiseShort, 'franchises.freezeUsed': { $ne: true } },
    {
      $set: {
        frozenUntil,
        frozenBy: franchiseShort,
        'franchises.$.freezeUsed': true,
        commentary: `❄️ WILDCARD FREEZE! ${franchiseShort} froze all rival bidding paddles for 4.5 seconds!`,
        updatedAt: new Date().toISOString(),
      },
      $inc: { version: 1 },
    },
    { returnDocument: 'after' }
  );
  if (!updated) return { ok: false, reason: 'Could not trigger Budget Freeze.' };
  await recordAuctionEvent(db, roomCode, 'FREEZE', `❄️ ${franchiseShort} activated 4.5s Rival Budget Freeze!`);
  return { ok: true, room: sanitizeRoomForClient(updated) };
}

export async function submitSealedBid(db, { roomCode, franchiseShort, amount }) {
  const room = await db.collection('auction_rooms').findOne({ roomCode });
  if (!room || room.status !== 'live' || !room.allowMindGames) {
    return { ok: false, reason: 'Sealed bids unavailable.' };
  }
  const franchise = room.franchises.find((f) => f.short === franchiseShort);
  const lot = room.lots[room.lotIndex];
  const bidAmt = Number(amount);
  if (!franchise || franchise.sealedBidUsed) {
    return { ok: false, reason: 'Sealed Blind Bid token already used in this auction.' };
  }
  if (!Number.isFinite(bidAmt) || bidAmt <= room.currentBid || !canFranchiseBid(franchise, bidAmt, lot)) {
    return { ok: false, reason: 'Sealed bid must exceed current bid and fit within your purse/limits.' };
  }

  const updated = await db.collection('auction_rooms').findOneAndUpdate(
    { roomCode, status: 'live', 'franchises.short': franchiseShort, 'franchises.sealedBidUsed': false },
    {
      $set: {
        [`sealedBids.${franchiseShort}`]: Number(bidAmt.toFixed(2)),
        'franchises.$.sealedBidUsed': true,
        updatedAt: new Date().toISOString(),
      },
      $inc: { version: 1 },
    },
    { returnDocument: 'after' }
  );

  if (!updated) return { ok: false, reason: 'Could not lock sealed bid.' };
  await recordAuctionEvent(db, roomCode, 'SEALED_LOCKED', `${franchiseShort} locked a SECRET SEALED BID on ${lot.name}!`);
  return { ok: true, room: sanitizeRoomForClient(updated) };
}

export async function resolveHammerOrTimeout(db, roomCode, forcePass = false) {
  const room = await db.collection('auction_rooms').findOne({ roomCode });
  if (!room || room.status !== 'live' || room.rtmPending) return null;

  const endsAt = room.clockEndsAt ? new Date(room.clockEndsAt).getTime() : 0;
  if (!forcePass && Date.now() < endsAt) return null;

  const lot = room.lots[room.lotIndex];
  if (!lot) return await finishAuctionAndSeedXI(db, roomCode);

  // Check if any secret sealed bids exist on this lot!
  let winningShort = room.highestBidder;
  let winningBid = room.currentBid;
  let sealedRevealMsg = '';

  const sealedEntries = Object.entries(room.sealedBids || {});
  if (sealedEntries.length > 0) {
    sealedEntries.sort((a, b) => b[1] - a[1]);
    const [topSealedShort, topSealedAmt] = sealedEntries[0];
    const sealedTeam = room.franchises.find((f) => f.short === topSealedShort);
    if (topSealedAmt > winningBid && canFranchiseBid(sealedTeam, topSealedAmt, lot)) {
      winningShort = topSealedShort;
      winningBid = topSealedAmt;
      sealedRevealMsg = `🤫 SEALED BID REVEAL! ${topSealedShort} stunned the room with ₹${topSealedAmt.toFixed(2)} Cr! `;
    }
  }

  if (!winningShort) {
    await recordAuctionEvent(db, roomCode, 'UNSOLD', `UNSOLD: ${lot.name} (Base ₹${lot.base.toFixed(2)} Cr)`);
    return await advanceToNextLot(db, roomCode, `Unsold: ${lot.name} goes into the accelerated reserve.`);
  }

  // Check 2025 IPL RTM rule
  const prevFranchise = room.franchises.find((f) => f.short === lot.prev);
  if (
    prevFranchise &&
    prevFranchise.short !== winningShort &&
    prevFranchise.rtmLeft > 0 &&
    canFranchiseBid(prevFranchise, winningBid, lot)
  ) {
    const rtmPending = {
      lot,
      winningShort,
      prevShort: prevFranchise.short,
      price: winningBid,
      stage: 'ask_prev', // 'ask_prev' -> 'final_raise'
    };

    const updated = await db.collection('auction_rooms').findOneAndUpdate(
      { roomCode, lotIndex: room.lotIndex, rtmPending: null },
      {
        $set: {
          rtmPending,
          currentBid: winningBid,
          highestBidder: winningShort,
          commentary: `${sealedRevealMsg}⚡ RTM ALERT! ${prevFranchise.short} can match ${winningShort}'s ₹${winningBid.toFixed(2)} Cr bid for ${lot.name}!`,
          updatedAt: new Date().toISOString(),
        },
        $inc: { version: 1 },
      },
      { returnDocument: 'after' }
    );

    if (updated && !prevFranchise.isHuman) {
      // AI decides quickly
      const aiWantsRtm = winningBid <= (lot.ovr - 75) * 1.1 && Math.random() < 0.72;
      return await handleRtmDecision(db, roomCode, { useRtm: aiWantsRtm });
    }
    return updated ? sanitizeRoomForClient(updated) : null;
  }

  return await finalizeLotSale(db, roomCode, lot, winningShort, winningBid, false, sealedRevealMsg);
}

export async function handleRtmDecision(db, roomCode, { useRtm, finalRaiseAmount = null }) {
  const room = await db.collection('auction_rooms').findOne({ roomCode });
  if (!room || !room.rtmPending) return null;
  const rtm = room.rtmPending;
  const prevTeam = room.franchises.find((f) => f.short === rtm.prevShort);
  const winTeam = room.franchises.find((f) => f.short === rtm.winningShort);

  if (rtm.stage === 'ask_prev') {
    if (!useRtm) {
      return await finalizeLotSale(db, roomCode, rtm.lot, rtm.winningShort, rtm.price, false, 'RTM declined. ');
    }

    // 2025 Rule: Highest bidder gets ONE final chance to raise!
    if (winTeam.isHuman) {
      const updated = await db.collection('auction_rooms').findOneAndUpdate(
        { roomCode, 'rtmPending.stage': 'ask_prev' },
        {
          $set: {
            'rtmPending.stage': 'final_raise',
            commentary: `🔥 ${rtm.prevShort} triggered RTM! ${rtm.winningShort} gets ONE final counter-raise on ${rtm.lot.name}!`,
            updatedAt: new Date().toISOString(),
          },
          $inc: { version: 1 },
        },
        { returnDocument: 'after' }
      );
      return updated ? sanitizeRoomForClient(updated) : null;
    }

    // AI highest bidder decides if it wants one final raise
    const raisedPrice = Number((rtm.price + 1.0).toFixed(2));
    const aiRaises = canFranchiseBid(winTeam, raisedPrice, rtm.lot) && raisedPrice <= (rtm.lot.ovr - 74) * 1.12 && Math.random() < 0.45;
    const finalPrice = aiRaises ? raisedPrice : rtm.price;
    if (canFranchiseBid(prevTeam, finalPrice, rtm.lot)) {
      return await finalizeLotSale(
        db,
        roomCode,
        rtm.lot,
        rtm.prevShort,
        finalPrice,
        true,
        aiRaises ? `${rtm.winningShort} hiked to ₹${finalPrice.toFixed(2)} Cr — ` : ''
      );
    }
    return await finalizeLotSale(db, roomCode, rtm.lot, rtm.winningShort, finalPrice, false);
  }

  // stage === 'final_raise'
  const raised = Number(finalRaiseAmount);
  if (Number.isFinite(raised) && raised > rtm.price && canFranchiseBid(winTeam, raised, rtm.lot)) {
    const prevStillMatches =
      canFranchiseBid(prevTeam, raised, rtm.lot) &&
      (prevTeam.isHuman ? true : raised <= (rtm.lot.ovr - 73) * 1.15);
    if (prevStillMatches) {
      return await finalizeLotSale(db, roomCode, rtm.lot, rtm.prevShort, raised, true, `Matched final hike ₹${raised.toFixed(2)} Cr! `);
    }
    return await finalizeLotSale(db, roomCode, rtm.lot, rtm.winningShort, raised, false, `Out-raised RTM at ₹${raised.toFixed(2)} Cr! `);
  }

  return await finalizeLotSale(db, roomCode, rtm.lot, rtm.prevShort, rtm.price, true);
}

async function finalizeLotSale(db, roomCode, lot, winnerShort, price, viaRtm, prefixMsg = '') {
  const room = await db.collection('auction_rooms').findOne({ roomCode });
  if (!room) return null;
  const winner = room.franchises.find((f) => f.short === winnerShort);
  if (!winner) return null;

  const newPurse = Number((winner.purse - price).toFixed(2));
  const soldPlayer = { ...lot, price, retained: false, rtm: viaRtm };
  const commentary = `${prefixMsg}${buildCommentatorLine(lot, price, winner, viaRtm)}`;
  const deal = classifyAuctionDeal(lot, price);
  const lastSale = {
    saleKey: `${lot.id}:${Date.now()}`,
    playerId: lot.id,
    playerName: lot.name,
    role: lot.role,
    nat: lot.nat,
    country: lot.country,
    prev: lot.prev,
    teamShort: winner.short,
    teamName: winner.name,
    teamColor: winner.color,
    ownerName: winner.ownerName,
    isHuman: Boolean(winner.isHuman),
    price,
    base: lot.base,
    ovr: lot.ovr,
    ...deal,
    viaRtm,
    soldAt: new Date().toISOString(),
  };

  await db.collection('auction_rooms').updateOne(
    { roomCode, 'franchises.short': winnerShort },
    {
      $set: {
        'franchises.$.purse': newPurse,
        'franchises.$.rtmLeft': viaRtm ? Math.max(0, winner.rtmLeft - 1) : winner.rtmLeft,
      },
      $push: { 'franchises.$.squad': soldPlayer },
    }
  );

  await recordAuctionEvent(db, roomCode, viaRtm ? 'RTM_SOLD' : 'SOLD', commentary, {
    player: lot.name,
    winnerShort,
    price,
    viaRtm,
    dealTier: deal.dealTier,
  });

  return await advanceToNextLot(db, roomCode, commentary, lastSale);
}

async function advanceToNextLot(db, roomCode, commentary, lastSale = null) {
  const room = await db.collection('auction_rooms').findOne({ roomCode });
  if (!room) return null;
  const nextIndex = room.lotIndex + 1;
  if (nextIndex >= room.lots.length) {
    if (lastSale) {
      await db.collection('auction_rooms').updateOne({ roomCode }, { $set: { lastSale } });
    }
    return await finishAuctionAndSeedXI(db, roomCode);
  }
  const nextLot = room.lots[nextIndex];
  const nextClockMs = lastSale ? 14500 : 11500;
  const updated = await db.collection('auction_rooms').findOneAndUpdate(
    { roomCode },
    {
      $set: {
        lotIndex: nextIndex,
        currentBid: nextLot.base,
        highestBidder: null,
        clockEndsAt: new Date(Date.now() + nextClockMs).toISOString(),
        rtmPending: null,
        sealedBids: {},
        frozenUntil: null,
        frozenBy: null,
        lastSale: lastSale || room.lastSale || null,
        commentary,
        updatedAt: new Date().toISOString(),
      },
      $inc: { version: 1 },
    },
    { returnDocument: 'after' }
  );
  return sanitizeRoomForClient(updated);
}

export async function autoCompleteRoomAuction(db, roomCode) {
  const room = await db.collection('auction_rooms').findOne({ roomCode });
  if (!room) throw new Error('Room not found');

  const MIN_IPL_SQUAD = 18;
  const MAX_IPL_SQUAD = 25;
  const franchises = room.franchises.map((f) => ({ ...f, squad: [...(f.squad || [])] }));

  for (let i = room.lotIndex; i < room.lots.length; i++) {
    const lot = room.lots[i];
    const eligible = franchises.filter((f) => canFranchiseBid(f, lot.base, lot));
    if (!eligible.length) continue;
    eligible.sort((a, b) => a.squad.length - b.squad.length || b.purse - a.purse);
    const target = eligible[0];
    const reserveForMin18 = Math.max(0.6, (MIN_IPL_SQUAD - target.squad.length) * 0.35);
    const maxSpend = Math.max(lot.base, target.purse - reserveForMin18);
    const est = Math.min(maxSpend, Number((lot.base + Math.max(0, (lot.ovr - 79) * 0.48 * (0.65 + Math.random() * 0.6))).toFixed(2)));
    const price = Math.max(lot.base, est);
    if (target.purse >= price) {
      target.purse = Number((target.purse - price).toFixed(2));
      target.squad.push({ ...lot, price, retained: false });
    }
  }

  // Fill every franchise strictly using REAL undrafted IPL cricketers honoring BCCI 18-25 squad rule & Max 8 OS
  const usedIds = new Set();
  const usedNames = new Set();
  for (const f of franchises) {
    for (const p of f.squad) {
      usedIds.add(p.id);
      if (p.name) usedNames.add(p.name.toLowerCase());
    }
  }
  const reserveRealPool = [...AUCTION_POOL, ...RETENTION_POOL].filter(
    (p) => !usedIds.has(p.id) && !usedNames.has(p.name.toLowerCase())
  );

  const assignRealPlayer = (f) => {
    const osCount = f.squad.filter((p) => p.nat === 'OS').length;
    const indCount = f.squad.filter((p) => p.nat !== 'OS').length;
    const needsIndForXI = indCount < 10;
    const needsWk = !f.squad.some((p) => p.role === 'WK');
    let pickIdx = -1;

    for (let k = 0; k < reserveRealPool.length; k++) {
      const cand = reserveRealPool[k];
      if (usedIds.has(cand.id) || usedNames.has(cand.name.toLowerCase())) continue;
      if (cand.nat === 'OS' && (osCount >= 8 || needsIndForXI)) continue;
      if (needsWk && cand.role === 'WK') {
        pickIdx = k;
        break;
      }
      if (pickIdx === -1) pickIdx = k;
      if (!needsWk) break;
    }

    if (pickIdx === -1) {
      for (let k = 0; k < reserveRealPool.length; k++) {
        const cand = reserveRealPool[k];
        if (usedIds.has(cand.id) || usedNames.has(cand.name.toLowerCase())) continue;
        if (cand.nat === 'OS' && osCount >= 8) continue;
        pickIdx = k;
        break;
      }
    }
    if (pickIdx === -1) return false;

    const chosen = reserveRealPool[pickIdx];
    usedIds.add(chosen.id);
    usedNames.add(chosen.name.toLowerCase());
    const fillPrice = f.purse >= 0.3 ? Math.min(f.purse, chosen.base || 0.3) : 0;
    f.purse = Math.max(0, Number((f.purse - fillPrice).toFixed(2)));
    f.squad.push({ ...chosen, price: Number(fillPrice.toFixed(2)), retained: false });
    return true;
  };

  // Pass 1: Guarantee Official BCCI Minimum 18-player IPL squad for every franchise
  let progress = true;
  while (progress) {
    progress = false;
    for (const f of franchises) {
      if (f.squad.length < MIN_IPL_SQUAD) {
        if (assignRealPlayer(f)) progress = true;
      }
    }
  }

  // Pass 2: Round-robin top up toward full 22-25 player IPL rosters while real pool allows
  const targetMax = franchises.length <= 8 ? MAX_IPL_SQUAD : 23;
  progress = true;
  while (progress) {
    progress = false;
    for (const f of franchises) {
      if (f.squad.length < targetMax && f.squad.length < MAX_IPL_SQUAD) {
        if (assignRealPlayer(f)) progress = true;
      }
    }
  }

  await db.collection('auction_rooms').updateOne(
    { roomCode },
    {
      $set: {
        franchises,
        lotIndex: room.lots.length,
        updatedAt: new Date().toISOString(),
      },
    }
  );

  return await finishAuctionAndSeedXI(db, roomCode);
}

async function finishAuctionAndSeedXI(db, roomCode) {
  const room = await db.collection('auction_rooms').findOne({ roomCode });
  if (!room) return null;

  const updatedFranchises = room.franchises.map((f) => {
    const picked = autoPickBestXI(f);
    return {
      ...f,
      xiIds: f.xiIds?.length >= 11 ? f.xiIds : picked.xiIds,
      impactId: f.impactId || picked.impactId,
      captainId: f.captainId || picked.captainId,
    };
  });

  const updated = await db.collection('auction_rooms').findOneAndUpdate(
    { roomCode },
    {
      $set: {
        status: 'post_auction',
        franchises: updatedFranchises,
        clockEndsAt: null,
        rtmPending: null,
        sealedBids: {},
        commentary: 'Gavel closed! Set your Playing XI + Impact Sub, negotiate trades, and launch the Venue-Aware Season!',
        updatedAt: new Date().toISOString(),
      },
      $inc: { version: 1 },
    },
    { returnDocument: 'after' }
  );

  await syncLivePlayerPulse(db, { force: false }).catch(() => {});
  await recordAuctionEvent(db, roomCode, 'AUCTION_COMPLETE', 'All squads locked. Dynamic ICC & Live Form Team Rankings generated!');
  return sanitizeRoomForClient(updated);
}

export async function updateFranchiseLineup(db, { roomCode, franchiseShort, xiIds, impactId, captainId }) {
  const room = await db.collection('auction_rooms').findOne({ roomCode });
  if (!room) throw new Error('Room not found');
  const franchise = room.franchises.find((f) => f.short === franchiseShort);
  if (!franchise) throw new Error('Franchise not found');

  const uniqueXI = [...new Set(xiIds || [])].slice(0, 11);
  const osCount = uniqueXI.filter((id) => franchise.squad.find((p) => p.id === id)?.nat === 'OS').length;
  if (osCount > 4) {
    const err = new Error('IPL Rule: Maximum 4 Overseas players allowed in the Playing XI.');
    err.status = 400;
    throw err;
  }

  const updated = await db.collection('auction_rooms').findOneAndUpdate(
    { roomCode, 'franchises.short': franchiseShort },
    {
      $set: {
        'franchises.$.xiIds': uniqueXI,
        'franchises.$.impactId': uniqueXI.includes(impactId) ? null : impactId || null,
        'franchises.$.captainId': uniqueXI.includes(captainId) ? captainId : uniqueXI[0] || null,
        updatedAt: new Date().toISOString(),
      },
      $inc: { version: 1 },
    },
    { returnDocument: 'after' }
  );
  return sanitizeRoomForClient(updated);
}

export async function executePostAuctionTrade(db, { roomCode, fromShort, toShort, offerPlayerId, wantPlayerId, cashCr = 0 }) {
  const room = await db.collection('auction_rooms').findOne({ roomCode });
  if (!room) throw new Error('Room not found');

  const fromTeam = room.franchises.find((f) => f.short === fromShort);
  const toTeam = room.franchises.find((f) => f.short === toShort);
  if (!fromTeam || !toTeam) throw new Error('Invalid franchise.');

  const offerP = fromTeam.squad.find((p) => p.id === offerPlayerId);
  const wantP = toTeam.squad.find((p) => p.id === wantPlayerId);
  const cash = Math.max(0, Number(cashCr) || 0);

  if (!offerP || !wantP) throw new Error('Selected players not found in squads.');
  if (fromTeam.purse < cash) throw new Error('Insufficient remaining purse for cash sweetener.');

  const offerScore = (offerP.ovr || 75) + cash * 1.35;
  const accepted = toTeam.isHuman || offerScore >= (wantP.ovr || 75) - 1;
  if (!accepted) {
    return {
      accepted: false,
      message: `${toTeam.short} rejected: ${offerP.name} + ₹${cash.toFixed(1)}Cr is below their valuation for ${wantP.name} (${wantP.ovr} OVR).`,
      room: sanitizeRoomForClient(room),
    };
  }

  fromTeam.squad = fromTeam.squad.filter((p) => p.id !== offerPlayerId).concat(wantP);
  toTeam.squad = toTeam.squad.filter((p) => p.id !== wantPlayerId).concat(offerP);
  fromTeam.purse = Number((fromTeam.purse - cash).toFixed(2));
  toTeam.purse = Number((toTeam.purse + cash).toFixed(2));

  Object.assign(fromTeam, autoPickBestXI(fromTeam));
  Object.assign(toTeam, autoPickBestXI(toTeam));

  const tradeText = `${fromShort} traded ${offerP.name}${cash > 0 ? ` + ₹${cash.toFixed(1)}Cr` : ''} ↔ ${toShort}'s ${wantP.name}`;
  const updated = await db.collection('auction_rooms').findOneAndUpdate(
    { roomCode },
    {
      $set: { franchises: room.franchises, updatedAt: new Date().toISOString() },
      $push: { trades: { $each: [tradeText], $position: 0 } },
      $inc: { version: 1 },
    },
    { returnDocument: 'after' }
  );

  await recordAuctionEvent(db, roomCode, 'TRADE', tradeText);
  return { accepted: true, message: tradeText, room: sanitizeRoomForClient(updated) };
}

function buildSchedule(franchises) {
  if (franchises.length < 2) return [];
  if (franchises.length === 2) {
    // Exciting 5-match bilateral rivalry before the Championship Final
    const [a, b] = franchises;
    return [
      [a.short, b.short],
      [b.short, a.short],
      [a.short, b.short],
      [b.short, a.short],
      [a.short, b.short],
    ];
  }
  const pairs = [];
  for (let i = 0; i < franchises.length; i++) {
    for (let j = i + 1; j < franchises.length; j++) {
      pairs.push([franchises[i].short, franchises[j].short]);
      pairs.push([franchises[j].short, franchises[i].short]);
    }
  }
  return pairs.sort(() => Math.random() - 0.5);
}

function simVenueMatch(teamA, teamB, playerStats, label) {
  const venue = IPL_VENUES[teamA.homeVenue] || IPL_VENUES.wankhede;
  const dnaA = evaluateSquadDNA(teamA);
  const dnaB = evaluateSquadDNA(teamB);

  const calcInningsScore = (battingTeam, bowlingTeam, isChasing) => {
    const batXI = (battingTeam.xiIds || []).map((id) => battingTeam.squad.find((p) => p.id === id)).filter(Boolean);
    const bowlXI = (bowlingTeam.xiIds || []).map((id) => bowlingTeam.squad.find((p) => p.id === id)).filter(Boolean);

    const batStrength = batXI.length ? batXI.reduce((s, p) => s + (p.bat || 65), 0) / batXI.length : 70;
    const spinCount = bowlXI.filter((p) => /spin|orthodox|googly|leg-break|wrist|mystery|carrom/i.test(p.tag || '')).length;
    const spinDrag = spinCount * (venue.spinFactor - 1) * 9;
    const capBoost = battingTeam.captainId ? 3.5 : 0;
    const dewBoost = isChasing ? venue.dewChaseBoost * 100 : 0;
    const base = venue.parScore * venue.boundaryCarry;
    const variance = Math.random() * 34 - 17;
    return Math.max(115, Math.round(base + (batStrength - 72) * 1.15 - spinDrag + capBoost + dewBoost + variance));
  };

  const scoreA = calcInningsScore(teamA, teamB, false);
  let scoreB = calcInningsScore(teamB, teamA, true);
  if (scoreB === scoreA) scoreB += Math.random() < 0.5 ? 1 : -1;

  const winner = scoreA > scoreB ? teamA : teamB;
  const loser = scoreA > scoreB ? teamB : teamA;
  const margin = Math.abs(scoreA - scoreB);

  if (!label.includes('SEMI') && !label.includes('FINAL')) {
    winner.w++;
    winner.pts += 2;
    loser.l++;
    winner.nrr = Number((winner.nrr + margin / 120).toFixed(3));
    loser.nrr = Number((loser.nrr - margin / 120).toFixed(3));
  }

  for (const tm of [teamA, teamB]) {
    const xi = (tm.xiIds || []).map((id) => tm.squad.find((p) => p.id === id)).filter(Boolean);
    const batters = xi.filter((p) => p.role !== 'BOWL');
    const bowlers = xi.filter((p) => p.role === 'BOWL' || p.role === 'AR');
    if (batters.length) {
      const hero = batters[Math.floor(Math.random() * Math.min(4, batters.length))];
      const st = playerStats[hero.id];
      if (st) {
        const runs = 25 + Math.floor(Math.random() * 64);
        st.runs += runs;
        st.pts += Math.round(runs * 1.25);
      }
    }
    if (bowlers.length) {
      const strike = bowlers[Math.floor(Math.random() * bowlers.length)];
      const st = playerStats[strike.id];
      if (st) {
        const wkts = 1 + Math.floor(Math.random() * 3);
        st.wkts += wkts;
        st.pts += wkts * 26;
      }
    }
  }

  const twist =
    venue.id === 'chepauk'
      ? ' (Chepauk spin grip!)'
      : venue.id === 'chinnaswamy'
        ? ' (Chinnaswamy six-fest!)'
        : '';

  return {
    winner,
    log: `${label} @ ${venue.name.split(',')[0]}: ${winner.short} (${Math.max(scoreA, scoreB)}) beat ${loser.short} (${Math.min(scoreA, scoreB)}) by ${margin} runs${twist}`,
    dnaA: dnaA.overall,
    dnaB: dnaB.overall,
  };
}

export async function simulateRoomSeason(db, roomCode, { fastForward = false, reset = false } = {}) {
  const room = await db.collection('auction_rooms').findOne({ roomCode });
  if (!room) throw new Error('Room not found');

  const franchises = room.franchises.map((f) => ({ ...f }));
  let season = room.season || { schedule: [], played: 0, finished: false, champion: null, logs: [], playerStats: {} };

  if (reset || !season.schedule || season.schedule.length === 0) {
    const playerStats = {};
    for (const f of franchises) {
      f.w = 0;
      f.l = 0;
      f.pts = 0;
      f.nrr = 0;
      for (const p of f.squad) {
        playerStats[p.id] = { id: p.id, name: p.name, team: f.short, price: p.price || 1, runs: 0, wkts: 0, pts: 0 };
      }
    }
    season = {
      schedule: buildSchedule(franchises),
      played: 0,
      finished: false,
      champion: null,
      logs: [],
      playerStats,
    };
  }

  const stepMatchday = () => {
    if (season.finished) return;
    if (season.played < season.schedule.length) {
      const batch = Math.min(3, season.schedule.length - season.played);
      for (let i = 0; i < batch; i++) {
        const [aShort, bShort] = season.schedule[season.played++];
        const A = franchises.find((f) => f.short === aShort);
        const B = franchises.find((f) => f.short === bShort);
        if (A && B) {
          const res = simVenueMatch(A, B, season.playerStats, `M${season.played}`);
          season.logs.unshift(res.log);
        }
      }
      if (season.schedule.length >= 4 && season.played === Math.floor(season.schedule.length / 2)) {
        season.logs.unshift('⚡ MID-SEASON TWIST: Bench depth activated — Impact Subs earning double points!');
      }
    } else if (franchises.length < 2) {
      const solo = franchises[0];
      season.finished = true;
      season.champion = solo ? solo.short : null;
      season.logs.unshift(`🏆 ${solo?.name || 'Solo Franchise'} locked a solo Season ${room.seasonNumber} Exhibition Roster!`);
    } else if (franchises.length === 2) {
      const ranked = [...franchises].sort((a, b) => b.pts - a.pts || b.nrr - a.nrr);
      const finalRes = simVenueMatch(ranked[0], ranked[1], season.playerStats, '🏆 FINAL');
      season.logs.unshift(finalRes.log);
      const champ = finalRes.winner;
      season.finished = true;
      season.champion = champ.short;
      season.logs.unshift(`🏆 ${champ.name} crowned Season ${room.seasonNumber} Head-to-Head Champions!`);
    } else if (franchises.length === 3) {
      const ranked = [...franchises].sort((a, b) => b.pts - a.pts || b.nrr - a.nrr);
      const elimRes = simVenueMatch(ranked[1], ranked[2], season.playerStats, 'ELIMINATOR');
      const finalRes = simVenueMatch(ranked[0], elimRes.winner, season.playerStats, '🏆 FINAL');
      season.logs.unshift(elimRes.log, finalRes.log);
      const champ = finalRes.winner;
      season.finished = true;
      season.champion = champ.short;
      season.logs.unshift(`🏆 ${champ.name} crowned Season ${room.seasonNumber} Tri-Series Champions!`);
    } else {
      const ranked = [...franchises].sort((a, b) => b.pts - a.pts || b.nrr - a.nrr);
      const sf1Res = simVenueMatch(ranked[0], ranked[3], season.playerStats, 'SEMI 1');
      const sf2Res = simVenueMatch(ranked[1], ranked[2], season.playerStats, 'SEMI 2');
      const finalRes = simVenueMatch(sf1Res.winner, sf2Res.winner, season.playerStats, '🏆 FINAL');
      season.logs.unshift(sf1Res.log, sf2Res.log, finalRes.log);
      const champ = finalRes.winner;
      season.finished = true;
      season.champion = champ.short;
      season.logs.unshift(`🏆 ${champ.name} crowned Season ${room.seasonNumber} Champions!`);
    }
  };

  if (reset) {
    // Only reset, do not simulate yet
  } else if (fastForward) {
    while (!season.finished) stepMatchday();
  } else {
    stepMatchday();
  }

  if (season.finished) {
    await db.collection('season_results').insertOne({
      roomCode,
      seasonNumber: room.seasonNumber,
      champion: season.champion,
      standings: franchises.map((f) => ({ short: f.short, w: f.w, l: f.l, pts: f.pts, nrr: f.nrr })),
      finishedAt: new Date().toISOString(),
    });
  }

  const updated = await db.collection('auction_rooms').findOneAndUpdate(
    { roomCode },
    {
      $set: { franchises, season, updatedAt: new Date().toISOString() },
      $inc: { version: 1 },
    },
    { returnDocument: 'after' }
  );

  return sanitizeRoomForClient(updated);
}

export async function startDynastyNextSeason(db, roomCode) {
  const room = await db.collection('auction_rooms').findOne({ roomCode });
  if (!room) throw new Error('Room not found');
  const nextSeasonNum = (room.seasonNumber || 1) + 1;

  // Carry top 5 players per team + give +₹15 Cr mini-auction purse bump, rest go back into pool
  const releasedPool = [];
  const nextFranchises = room.franchises.map((f) => {
    const sorted = [...f.squad].sort((a, b) => (b.ovr || 75) - (a.ovr || 75));
    const kept = sorted.slice(0, 5);
    const released = sorted.slice(5);
    releasedPool.push(...released.map((p) => ({ ...p, prev: f.short, base: Math.min(2.0, Math.max(0.5, p.base || 1.0)) })));
    return {
      ...f,
      purse: Number(Math.min(125, f.purse + 25).toFixed(2)),
      rtmLeft: 2,
      sealedBidUsed: false,
      squad: kept,
      xiIds: [],
      impactId: null,
      captainId: null,
      w: 0,
      l: 0,
      pts: 0,
      nrr: 0,
    };
  });

  const miniLots = releasedPool.length >= 10 ? releasedPool.slice(0, 24) : AUCTION_POOL.slice(0, 20);
  const updated = await db.collection('auction_rooms').findOneAndUpdate(
    { roomCode },
    {
      $set: {
        status: 'live',
        seasonNumber: nextSeasonNum,
        lotIndex: 0,
        lots: miniLots,
        currentBid: miniLots[0].base,
        highestBidder: null,
        clockEndsAt: new Date(Date.now() + 12000).toISOString(),
        rtmPending: null,
        sealedBids: {},
        franchises: nextFranchises,
        season: { schedule: [], played: 0, finished: false, champion: null, logs: [], playerStats: {} },
        commentary: `Season ${nextSeasonNum} Mini-Auction! Top 5 retained per squad + ₹25 Cr top-up.`,
        updatedAt: new Date().toISOString(),
      },
      $inc: { version: 1 },
    },
    { returnDocument: 'after' }
  );

  await recordAuctionEvent(db, roomCode, 'DYNASTY_SEASON', `Season ${nextSeasonNum} Mini-Auction started!`);
  return sanitizeRoomForClient(updated);
}

export async function getRoomBanter(db, roomCode) {
  const code = String(roomCode || '').trim().toUpperCase();
  if (!code) return [];
  const rows = await db
    .collection('auction_banter')
    .find({ roomCode: code })
    .sort({ createdAt: -1 })
    .limit(5)
    .toArray();
  return rows.map(({ _id, ...rest }) => ({
    id: String(_id),
    ...rest,
    createdAt: rest.createdAt instanceof Date ? rest.createdAt.toISOString() : rest.createdAt,
  }));
}

export async function postRoomBanter(db, { roomCode, senderShort = 'SYS', senderName = 'Owner', targetShort = 'ALL', text = '', gifId = null }) {
  const code = String(roomCode || '').trim().toUpperCase();
  if (!code) throw new Error('roomCode is required');
  const cleanText = String(text || '').trim().slice(0, 140);
  const cleanGif = gifId ? String(gifId).trim().slice(0, 32) : null;
  if (!cleanText && !cleanGif) throw new Error('Message or GIF is required');

  await db.collection('auction_banter').insertOne({
    roomCode: code,
    senderShort: String(senderShort || 'SYS').toUpperCase().slice(0, 6),
    senderName: String(senderName || 'Owner').trim().slice(0, 28),
    targetShort: String(targetShort || 'ALL').toUpperCase().slice(0, 6),
    text: cleanText,
    gifId: cleanGif,
    createdAt: new Date(),
  });

  // Auto-prune: strictly retain only the latest 5 messages per room so backend stays clean
  const latest5 = await db
    .collection('auction_banter')
    .find({ roomCode: code })
    .sort({ createdAt: -1 })
    .limit(5)
    .project({ _id: 1 })
    .toArray();
  const keepIds = latest5.map((d) => d._id);
  if (keepIds.length >= 5) {
    await db.collection('auction_banter').deleteMany({
      roomCode: code,
      _id: { $nin: keepIds },
    });
  }

  return getRoomBanter(db, code);
}

export function sanitizeRoomForClient(room) {
  if (!room) return null;
  const { sealedBids, passcode, _id, ...rest } = room;
  const dnaByTeam = {};
  for (const f of rest.franchises || []) {
    dnaByTeam[f.short] = evaluateSquadDNA(f);
  }
  return {
    ...rest,
    sealedBidCount: Object.keys(sealedBids || {}).length,
    sealedBidTeams: Object.keys(sealedBids || {}),
    dnaByTeam,
    teamRankings: computeDynamicTeamRankings(rest),
    venues: IPL_VENUES,
  };
}
