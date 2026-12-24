import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { connectDatabase } from '../server/db.js';
import {
  ensureAuctionIndexes,
  createAuctionRoom,
  joinAuctionRoom,
  startRoomAuction,
  placeBidAtomic,
  submitSealedBid,
  autoCompleteRoomAuction,
  executePostAuctionTrade,
  simulateRoomSeason,
} from '../server/auctionEngine.js';

const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

const TEST_URI = process.env.MONGODB_URI;
if (!TEST_URI) {
  throw new Error('MONGODB_URI environment variable is required to run auction tests.');
}

async function withAuctionDb(suffix, fn) {
  const dbName = `pv_t_${suffix}_${String(Date.now()).slice(-7)}`;
  const { client, db } = await connectDatabase(TEST_URI, dbName);
  try {
    await ensureAuctionIndexes(db);
    await fn(db);
  } finally {
    await db.dropDatabase();
    await client.close();
  }
}

test('MongoDB IPL Auction lifecycle: room creation, friend join, atomic bid lock, sealed bid, trade, and season sim', async () => {
  await withAuctionDb('flow', async (db) => {
    // 1. Host creates 10-team private room with 1 retention (MS Dhoni ₹4 Cr uncapped -> ₹116 Cr purse + 5 RTMs)
    const room = await createAuctionRoom(db, {
      hostName: 'Neeraj',
      hostClientId: 'host-1',
      franchiseCode: 'CSK',
      retainedIds: ['r7'],
      teamCount: 10,
      allowAiBots: true,
      auctionFormat: 'short',
      isPrivate: true,
      passcode: 'IPL26',
      allowMindGames: true,
    });
    assert.ok(room.roomCode.startsWith('IPL-'));
    assert.equal(room.franchises.length, 10);
    assert.equal(room.isPrivate, true);
    const csk = room.franchises.find((f) => f.short === 'CSK');
    assert.equal(csk.purse, 116);
    assert.equal(csk.rtmLeft, 5);

    // 2. Wrong passcode rejected, valid passcode allows friend to join MI
    await assert.rejects(
      () =>
        joinAuctionRoom(db, {
          roomCode: room.roomCode,
          playerName: 'Aarav',
          clientId: 'friend-2',
          franchiseCode: 'MI',
          passcode: 'WRONG',
        }),
      /Invalid room passcode/
    );
    const joined = await joinAuctionRoom(db, {
      roomCode: room.roomCode,
      playerName: 'Aarav',
      clientId: 'friend-2',
      franchiseCode: 'MI',
      passcode: 'IPL26',
    });
    assert.equal(joined.franchises.find((f) => f.short === 'MI').isHuman, true);

    // 3. Start live auction & test atomic bids (and reject lower/duplicate bids)
    await startRoomAuction(db, room.roomCode);
    const bid1 = await placeBidAtomic(db, { roomCode: room.roomCode, franchiseShort: 'CSK' });
    assert.equal(bid1.ok, true);

    const dupBid = await placeBidAtomic(db, { roomCode: room.roomCode, franchiseShort: 'CSK' });
    assert.equal(dupBid.ok, false);

    const bid2 = await placeBidAtomic(db, { roomCode: room.roomCode, franchiseShort: 'MI', jump: true });
    assert.equal(bid2.ok, true);
    assert.ok(bid2.room.currentBid > bid1.room.currentBid);

    // 4. Sealed blind bid
    const sealed = await submitSealedBid(db, {
      roomCode: room.roomCode,
      franchiseShort: 'CSK',
      amount: bid2.room.currentBid + 2,
    });
    assert.equal(sealed.ok, true);
    assert.equal(sealed.room.sealedBidCount, 1);

    // 5. Auto-complete remaining lots -> Post-Auction (Official 18-25 IPL squad rule + 11 XI)
    const post = await autoCompleteRoomAuction(db, room.roomCode);
    assert.equal(post.status, 'post_auction');
    assert.ok(post.franchises.every((f) => f.squad.length >= 18 && f.squad.length <= 25 && f.xiIds.length === 11));

    // 6. Friend-to-friend trade
    const cskPost = post.franchises.find((f) => f.short === 'CSK');
    const miPost = post.franchises.find((f) => f.short === 'MI');
    const tradeRes = await executePostAuctionTrade(db, {
      roomCode: room.roomCode,
      fromShort: 'CSK',
      toShort: 'MI',
      offerPlayerId: cskPost.squad[0].id,
      wantPlayerId: miPost.squad[0].id,
      cashCr: 1,
    });
    assert.equal(tradeRes.accepted, true);
    assert.equal(tradeRes.room.trades.length, 1);

    // 7. Full venue-aware season simulation
    const seasonDone = await simulateRoomSeason(db, room.roomCode, { fastForward: true });
    assert.equal(seasonDone.season.finished, true);
    assert.ok(seasonDone.season.champion);
    assert.ok(seasonDone.season.logs.length > 5);
  });
});

test('Strict Friends-Only (No AI) Creator-controlled 2-team auction & bilateral playoffs', async () => {
  await withAuctionDb('noai2p', async (db) => {
    // Host opens a Friends-Only (No AI) room with up to 10 franchises selectable
    const lobbyRoom = await createAuctionRoom(db, {
      hostName: 'Neeraj',
      hostClientId: 'host-2p',
      franchiseCode: 'RCB',
      retainedIds: [],
      teamCount: 10,
      allowAiBots: false,
      auctionFormat: 'short',
      isPrivate: true,
    });
    assert.equal(lobbyRoom.allowAiBots, false);
    assert.equal(lobbyRoom.franchises.filter((f) => f.isHuman).length, 1);

    // Only 1 friend joins (MI) — 8 seats remain unclaimed
    await joinAuctionRoom(db, {
      roomCode: lobbyRoom.roomCode,
      playerName: 'Rohan',
      clientId: 'friend-2p',
      franchiseCode: 'MI',
    });

    // Non-host friend cannot start the auction
    await assert.rejects(
      () => startRoomAuction(db, lobbyRoom.roomCode, 'friend-2p'),
      /Only Room Creator/
    );

    // Creator starts -> drops all 8 unclaimed seats; ONLY RCB & MI play (ZERO AI bots!)
    const live = await startRoomAuction(db, lobbyRoom.roomCode, 'host-2p');
    assert.equal(live.status, 'live');
    assert.equal(live.franchises.length, 2);
    assert.ok(live.franchises.every((f) => f.isHuman === true));
    assert.deepEqual(
      live.franchises.map((f) => f.short).sort(),
      ['MI', 'RCB']
    );

    // Complete 2-team auction -> both teams end with 18-25 players & 11 XI
    const post = await autoCompleteRoomAuction(db, lobbyRoom.roomCode);
    assert.equal(post.franchises.length, 2);
    assert.ok(post.franchises.every((f) => f.squad.length >= 18 && f.squad.length <= 25 && f.xiIds.length === 11));

    // Simulate 2-team 5-match bilateral series + Championship Final cleanly
    const seasonDone = await simulateRoomSeason(db, lobbyRoom.roomCode, { fastForward: true });
    assert.equal(seasonDone.season.finished, true);
    assert.ok(['MI', 'RCB'].includes(seasonDone.season.champion));
    assert.ok(seasonDone.season.logs.some((l) => l.includes('FINAL')));
  });
});
