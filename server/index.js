import express from 'express';
import http from 'node:http';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { connectDatabase } from './db.js';
import {
  ensureAuctionIndexes,
  createAuctionRoom,
  joinAuctionRoom,
  startRoomAuction,
  placeBidAtomic,
  submitSealedBid,
  activateBudgetFreeze,
  handleRtmDecision,
  autoCompleteRoomAuction,
  updateFranchiseLineup,
  executePostAuctionTrade,
  simulateRoomSeason,
  startDynastyNextSeason,
  getRoomBanter,
  postRoomBanter,
  sanitizeRoomForClient,
  updateRoomLobbyConfig,
} from './auctionEngine.js';
import { attachAuctionSocket } from './auctionSocket.js';
import { IPL_FRANCHISES, IPL_VENUES, RETENTION_POOL, AUCTION_POOL } from './iplCatalog.js';
import { getLatestIplNews } from './iplNews.js';
import {
  ensurePulseLoaded,
  getPublicPulseTelemetry,
  startPlayerPulseScheduler,
  syncLivePlayerPulse,
} from './playerPulse.js';

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function createApp(db) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, database: 'mongodb', databaseName: db.databaseName, time: new Date().toISOString() });
  });

  app.get(
    '/api/auction/ipl-news',
    asyncHandler(async (req, res) => {
      const forceRefresh = req.query.refresh === '1';
      res.json(await getLatestIplNews({ forceRefresh }));
    })
  );

  app.get(
    '/api/auction/pulse/status',
    asyncHandler(async (_req, res) => {
      await ensurePulseLoaded(db);
      res.json({ pulse: getPublicPulseTelemetry() });
    })
  );

  app.get(
    '/api/auction/catalog',
    asyncHandler(async (_req, res) => {
      await ensureAuctionIndexes(db);
      res.json({
        franchises: IPL_FRANCHISES,
        venues: IPL_VENUES,
        retentions: RETENTION_POOL,
        auctionPoolCount: AUCTION_POOL.length,
        databaseName: db.databaseName,
      });
    })
  );

  app.get(
    '/api/auction/rooms',
    asyncHandler(async (_req, res) => {
      const rooms = await db
        .collection('auction_rooms')
        .find({ isPrivate: { $ne: true } })
        .sort({ updatedAt: -1 })
        .limit(8)
        .project({
          _id: 0,
          roomCode: 1,
          status: 1,
          auctionFormat: 1,
          allowAiBots: 1,
          hostName: 1,
          hasPasscode: 1,
          seasonNumber: 1,
          updatedAt: 1,
          'franchises.short': 1,
          'franchises.ownerName': 1,
          'franchises.isHuman': 1,
        })
        .toArray();
      res.json({ rooms });
    })
  );

  app.post(
    '/api/auction/rooms',
    asyncHandler(async (req, res) => {
      await ensureAuctionIndexes(db);
      const room = await createAuctionRoom(db, req.body || {});
      res.status(201).json({ room });
    })
  );

  app.get(
    '/api/auction/rooms/:code',
    asyncHandler(async (req, res) => {
      const code = String(req.params.code || '').trim().toUpperCase();
      const raw = await db.collection('auction_rooms').findOne({ roomCode: code });
      if (!raw) return res.status(404).json({ error: `Room ${code} not found` });
      await ensurePulseLoaded(db);
      const [events, banter] = await Promise.all([
        db
          .collection('auction_events')
          .find({ roomCode: code })
          .sort({ createdAt: -1 })
          .limit(30)
          .toArray(),
        getRoomBanter(db, code),
      ]);
      res.json({ room: sanitizeRoomForClient(raw), events, banter, serverNow: Date.now() });
    })
  );

  app.get(
    '/api/auction/rooms/:code/banter',
    asyncHandler(async (req, res) => {
      const banter = await getRoomBanter(db, req.params.code);
      res.json({ banter });
    })
  );

  app.post(
    '/api/auction/rooms/:code/banter',
    asyncHandler(async (req, res) => {
      const banter = await postRoomBanter(db, { ...(req.body || {}), roomCode: req.params.code });
      res.json({ banter });
    })
  );

  app.post(
    '/api/auction/rooms/:code/rerank',
    asyncHandler(async (req, res) => {
      const code = String(req.params.code || '').trim().toUpperCase();
      await syncLivePlayerPulse(db, { force: true });
      const raw = await db.collection('auction_rooms').findOne({ roomCode: code });
      if (!raw) return res.status(404).json({ error: `Room ${code} not found` });
      res.json({ room: sanitizeRoomForClient(raw), pulse: getPublicPulseTelemetry() });
    })
  );

  app.post(
    '/api/auction/rooms/:code/join',
    asyncHandler(async (req, res) => {
      const room = await joinAuctionRoom(db, { ...(req.body || {}), roomCode: req.params.code });
      res.json({ room });
    })
  );

  app.post(
    '/api/auction/rooms/:code/config',
    asyncHandler(async (req, res) => {
      res.json({
        room: await updateRoomLobbyConfig(db, {
          ...(req.body || {}),
          roomCode: String(req.params.code).toUpperCase(),
        }),
      });
    })
  );

  app.post(
    '/api/auction/rooms/:code/start',
    asyncHandler(async (req, res) => {
      res.json({
        room: await startRoomAuction(db, String(req.params.code).toUpperCase(), req.body?.clientId || null),
      });
    })
  );

  app.post(
    '/api/auction/rooms/:code/bid',
    asyncHandler(async (req, res) => {
      const result = await placeBidAtomic(db, { ...(req.body || {}), roomCode: String(req.params.code).toUpperCase() });
      if (!result.ok) return res.status(409).json({ error: result.reason });
      res.json({ room: result.room });
    })
  );

  app.post(
    '/api/auction/rooms/:code/sealed',
    asyncHandler(async (req, res) => {
      const result = await submitSealedBid(db, { ...(req.body || {}), roomCode: String(req.params.code).toUpperCase() });
      if (!result.ok) return res.status(400).json({ error: result.reason });
      res.json({ room: result.room });
    })
  );

  app.post(
    '/api/auction/rooms/:code/freeze',
    asyncHandler(async (req, res) => {
      const result = await activateBudgetFreeze(db, { ...(req.body || {}), roomCode: String(req.params.code).toUpperCase() });
      if (!result.ok) return res.status(400).json({ error: result.reason });
      res.json({ room: result.room });
    })
  );

  app.post(
    '/api/auction/rooms/:code/rtm',
    asyncHandler(async (req, res) => {
      res.json({ room: await handleRtmDecision(db, String(req.params.code).toUpperCase(), req.body || {}) });
    })
  );

  app.post(
    '/api/auction/rooms/:code/autocomplete',
    asyncHandler(async (req, res) => {
      res.json({ room: await autoCompleteRoomAuction(db, String(req.params.code).toUpperCase()) });
    })
  );

  app.post(
    '/api/auction/rooms/:code/lineup',
    asyncHandler(async (req, res) => {
      res.json({ room: await updateFranchiseLineup(db, { ...(req.body || {}), roomCode: String(req.params.code).toUpperCase() }) });
    })
  );

  app.post(
    '/api/auction/rooms/:code/trade',
    asyncHandler(async (req, res) => {
      res.json(await executePostAuctionTrade(db, { ...(req.body || {}), roomCode: String(req.params.code).toUpperCase() }));
    })
  );

  app.post(
    '/api/auction/rooms/:code/season',
    asyncHandler(async (req, res) => {
      res.json({ room: await simulateRoomSeason(db, String(req.params.code).toUpperCase(), req.body || {}) });
    })
  );

  app.post(
    '/api/auction/rooms/:code/dynasty',
    asyncHandler(async (req, res) => {
      res.json({ room: await startDynastyNextSeason(db, String(req.params.code).toUpperCase()) });
    })
  );

  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const distDir = path.resolve(__dirname, '..', 'dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
  });

  return app;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const PORT = Number(process.env.PORT || 4000);
  const { db } = await connectDatabase();
  const app = createApp(db);
  await ensureAuctionIndexes(db);
  const httpServer = http.createServer(app);
  const io = attachAuctionSocket(httpServer, db);
  startPlayerPulseScheduler(db, () => {
    io.broadcastActivePostAuctionRooms?.();
  });
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`IPL Beta Auction server listening on port ${PORT} (DB: ${db.databaseName})`);
  });
}
