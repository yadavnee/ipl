import { Server } from 'socket.io';
import {
  autoCompleteRoomAuction,
  canFranchiseBid,
  executePostAuctionTrade,
  getRoomBanter,
  handleRtmDecision,
  joinAuctionRoom,
  placeBidAtomic,
  postRoomBanter,
  recordAuctionEvent,
  resolveHammerOrTimeout,
  sanitizeRoomForClient,
  simulateRoomSeason,
  startDynastyNextSeason,
  startRoomAuction,
  submitSealedBid,
  activateBudgetFreeze,
  updateFranchiseLineup,
  updateRoomLobbyConfig,
} from './auctionEngine.js';
import { getBidIncrement } from './iplCatalog.js';
import { ensurePulseLoaded, syncLivePlayerPulse } from './playerPulse.js';

export function attachAuctionSocket(httpServer, db) {
  const io = new Server(httpServer, {
    cors: { origin: '*' },
  });

  const broadcastRoom = async (roomCode, extraEvent = null) => {
    try {
      await ensurePulseLoaded(db);
      const raw = await db.collection('auction_rooms').findOne({ roomCode });
      if (!raw) return;
      const [events, banter] = await Promise.all([
        db
          .collection('auction_events')
          .find({ roomCode })
          .sort({ createdAt: -1 })
          .limit(30)
          .toArray(),
        getRoomBanter(db, roomCode),
      ]);
      io.to(roomCode).emit('auction:state', {
        room: sanitizeRoomForClient(raw),
        events,
        banter,
        serverNow: Date.now(),
        fx: extraEvent,
      });
    } catch (err) {
      console.error('Broadcast room error:', err.message);
    }
  };

  // Non-overlapping server-authoritative loop (only ticks rooms with connected users!)
  let tickTimer = null;
  let tickInFlight = false;

  const runTick = async () => {
    if (tickInFlight) return;
    tickInFlight = true;
    try {
      const activeRoomCodes = [];
      for (const [roomName, sockets] of io.sockets.adapter.rooms.entries()) {
        if (roomName.startsWith('IPL-') && sockets.size > 0) {
          activeRoomCodes.push(roomName);
        }
      }

      if (activeRoomCodes.length > 0) {
        const liveRooms = await db
          .collection('auction_rooms')
          .find({ roomCode: { $in: activeRoomCodes }, status: 'live', paused: { $ne: true } })
          .toArray();

        for (const room of liveRooms) {
          if (room.rtmPending) continue;
          const lot = room.lots?.[room.lotIndex];
          if (!lot) continue;

          const endsAt = room.clockEndsAt ? new Date(room.clockEndsAt).getTime() : 0;
          if (Date.now() >= endsAt) {
            const prevBidder = room.highestBidder;
            const updated = await resolveHammerOrTimeout(db, room.roomCode, false);
            if (updated) {
              await broadcastRoom(room.roomCode, prevBidder ? 'sold' : 'unsold');
            }
            continue;
          }

          // Smart AI bidding pulse — strictly disabled in Friends-Only (No AI) rooms
          if (room.allowAiBots && Math.random() < 0.55) {
            const step = room.highestBidder === null ? 0 : getBidIncrement(room.currentBid);
            const nextBid =
              room.highestBidder === null ? lot.base : Number((room.currentBid + step).toFixed(2));
            const fairMax = Math.max(lot.base + 0.5, (lot.ovr - 76) * 0.95);

            const aiOptions = room.franchises.filter((f) => {
              if (f.isHuman || f.short === room.highestBidder) return false;
              if (!canFranchiseBid(f, nextBid, lot)) return false;
              const roleCount = (f.squad || []).filter((p) => p.role === lot.role).length;
              const needFactor = roleCount < 2 ? 1.18 : 0.85;
              const reserveNeeded = Math.max(0, 18 - (f.squad || []).length) * 0.35;
              return nextBid <= fairMax * needFactor && f.purse - nextBid >= reserveNeeded;
            });

            if (aiOptions.length > 0) {
              const chosen = aiOptions[Math.floor(Math.random() * aiOptions.length)];
              const res = await placeBidAtomic(db, {
                roomCode: room.roomCode,
                franchiseShort: chosen.short,
                isAI: true,
              });
              if (res.ok) {
                await broadcastRoom(room.roomCode, 'bid');
              }
            }
          }
        }
      }
    } catch (err) {
      console.error('Auction tick error:', err.message);
    } finally {
      tickInFlight = false;
      tickTimer = setTimeout(runTick, 850);
      tickTimer.unref();
    }
  };

  tickTimer = setTimeout(runTick, 850);
  tickTimer.unref();

  io.on('connection', (socket) => {
    socket.on('auction:subscribe', async ({ roomCode }) => {
      try {
        if (!roomCode) return;
        const code = String(roomCode).trim().toUpperCase();
        socket.join(code);
        await broadcastRoom(code);
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    socket.on('auction:join', async ({ roomCode, playerName, clientId, franchiseCode, passcode }) => {
      try {
        const room = await joinAuctionRoom(db, { roomCode, playerName, clientId, franchiseCode, passcode });
        socket.join(room.roomCode);
        await broadcastRoom(room.roomCode, 'bid');
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    socket.on('auction:config', async ({ roomCode, clientId, allowAiBots }) => {
      try {
        await updateRoomLobbyConfig(db, { roomCode, clientId, allowAiBots });
        await broadcastRoom(String(roomCode || '').trim().toUpperCase(), 'bid');
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    socket.on('auction:start', async ({ roomCode, clientId }) => {
      try {
        await startRoomAuction(db, roomCode, clientId);
        await broadcastRoom(String(roomCode || '').trim().toUpperCase(), 'gavel');
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    socket.on('auction:bid', async ({ roomCode, franchiseShort, jump, incrementCr }) => {
      try {
        const res = await placeBidAtomic(db, { roomCode, franchiseShort, jump, incrementCr });
        if (!res.ok) {
          socket.emit('auction:error', { message: res.reason });
          return;
        }
        await broadcastRoom(roomCode, 'bid');
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    socket.on('auction:sealed', async ({ roomCode, franchiseShort, amount }) => {
      try {
        const res = await submitSealedBid(db, { roomCode, franchiseShort, amount });
        if (!res.ok) {
          socket.emit('auction:error', { message: res.reason });
          return;
        }
        await broadcastRoom(roomCode, 'rtm');
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    socket.on('auction:freeze', async ({ roomCode, franchiseShort }) => {
      try {
        const res = await activateBudgetFreeze(db, { roomCode, franchiseShort });
        if (!res.ok) {
          socket.emit('auction:error', { message: res.reason });
          return;
        }
        await broadcastRoom(roomCode, 'rtm');
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    socket.on('auction:rtm', async ({ roomCode, useRtm, finalRaiseAmount }) => {
      try {
        await handleRtmDecision(db, roomCode, { useRtm, finalRaiseAmount });
        await broadcastRoom(roomCode, 'sold');
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    socket.on('auction:pass', async ({ roomCode, clientId }) => {
      try {
        const room = await db.collection('auction_rooms').findOne({ roomCode });
        if (room?.hostClientId && clientId && room.hostClientId !== clientId) {
          socket.emit('auction:error', { message: `Only Room Creator (${room.hostName || 'Host'}) can pass/hammer lots.` });
          return;
        }
        await resolveHammerOrTimeout(db, roomCode, true);
        await broadcastRoom(roomCode, 'sold');
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    socket.on('auction:pause', async ({ roomCode, clientId }) => {
      try {
        const room = await db.collection('auction_rooms').findOne({ roomCode });
        if (!room || room.status !== 'live') return;
        if (room.hostClientId && clientId && room.hostClientId !== clientId) {
          socket.emit('auction:error', { message: `Only Room Creator (${room.hostName || 'Host'}) can pause/resume.` });
          return;
        }
        const paused = !room.paused;
        await db.collection('auction_rooms').updateOne(
          { roomCode },
          {
            $set: {
              paused,
              clockEndsAt: paused ? room.clockEndsAt : new Date(Date.now() + 9000).toISOString(),
              updatedAt: new Date().toISOString(),
            },
          }
        );
        await broadcastRoom(roomCode);
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    socket.on('auction:autocomplete', async ({ roomCode, clientId }) => {
      try {
        const room = await db.collection('auction_rooms').findOne({ roomCode });
        if (room?.hostClientId && clientId && room.hostClientId !== clientId) {
          socket.emit('auction:error', { message: `Only Room Creator (${room.hostName || 'Host'}) can auto-complete the auction.` });
          return;
        }
        await autoCompleteRoomAuction(db, roomCode);
        await broadcastRoom(roomCode, 'sold');
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    socket.on('auction:reaction', async ({ roomCode, senderName, franchiseShort, badge }) => {
      try {
        await recordAuctionEvent(db, roomCode, 'REACTION', `${franchiseShort} (${senderName}): ${badge}`);
        await broadcastRoom(roomCode);
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    socket.on('auction:banter', async ({ roomCode, senderShort, senderName, targetShort, text, gifId }) => {
      try {
        const code = String(roomCode || '').trim().toUpperCase();
        const banter = await postRoomBanter(db, {
          roomCode: code,
          senderShort,
          senderName,
          targetShort,
          text,
          gifId,
        });
        io.to(code).emit('auction:banter_update', { roomCode: code, banter });
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    socket.on('auction:rerank', async ({ roomCode }) => {
      try {
        await syncLivePlayerPulse(db, { force: true });
        await broadcastRoom(String(roomCode || '').trim().toUpperCase());
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    // Multiplayer Room WebRTC Voice Call Signaling
    socket.on('voice:join', async ({ roomCode, franchiseShort, senderName }) => {
      try {
        const code = String(roomCode || '').trim().toUpperCase();
        if (!code) return;
        socket.join(code);
        socket.data.voiceRoom = code;
        socket.data.voiceMeta = {
          socketId: socket.id,
          franchiseShort: franchiseShort || 'FAN',
          senderName: senderName || 'Owner',
        };
        const roomSockets = await io.in(code).fetchSockets();
        const peers = roomSockets
          .filter((s) => s.id !== socket.id && s.data.voiceRoom === code)
          .map((s) => s.data.voiceMeta);
        socket.emit('voice:peers', { roomCode: code, peers });
        socket.to(code).emit('voice:peer-joined', { roomCode: code, peer: socket.data.voiceMeta });
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    socket.on('voice:leave', ({ roomCode }) => {
      const code = String(roomCode || socket.data.voiceRoom || '').trim().toUpperCase();
      if (socket.data.voiceRoom === code) {
        socket.data.voiceRoom = null;
        socket.to(code).emit('voice:peer-left', { roomCode: code, socketId: socket.id });
      }
    });

    socket.on('voice:signal', ({ toSocketId, signal }) => {
      if (!toSocketId || !signal) return;
      io.to(toSocketId).emit('voice:signal', {
        fromSocketId: socket.id,
        signal,
        meta: socket.data.voiceMeta,
      });
    });

    socket.on('disconnecting', () => {
      const code = socket.data.voiceRoom;
      if (code) {
        socket.to(code).emit('voice:peer-left', { roomCode: code, socketId: socket.id });
      }
    });

    socket.on('auction:lineup', async ({ roomCode, franchiseShort, xiIds, impactId, captainId }) => {
      try {
        await updateFranchiseLineup(db, { roomCode, franchiseShort, xiIds, impactId, captainId });
        await broadcastRoom(roomCode, 'bid');
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    socket.on('auction:trade', async (payload) => {
      try {
        const res = await executePostAuctionTrade(db, payload);
        if (!res.accepted) {
          socket.emit('auction:error', { message: res.message });
          return;
        }
        await broadcastRoom(payload.roomCode, 'sold');
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    socket.on('auction:season', async ({ roomCode, fastForward, reset }) => {
      try {
        await simulateRoomSeason(db, roomCode, { fastForward, reset });
        await broadcastRoom(roomCode, fastForward ? 'sold' : 'bid');
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });

    socket.on('auction:dynasty', async ({ roomCode }) => {
      try {
        await startDynastyNextSeason(db, roomCode);
        await broadcastRoom(roomCode, 'gavel');
      } catch (err) {
        socket.emit('auction:error', { message: err.message });
      }
    });
  });

  // Auto-push updated dynamic rankings whenever background ICC & Live Performance syncs
  io.broadcastActivePostAuctionRooms = async () => {
    try {
      const codes = [];
      for (const [roomName, sockets] of io.sockets.adapter.rooms.entries()) {
        if (roomName.startsWith('IPL-') && sockets.size > 0) codes.push(roomName);
      }
      for (const code of codes) {
        await broadcastRoom(code);
      }
    } catch (err) {
      console.error('Auto-push rankings error:', err.message);
    }
  };

  return io;
}
