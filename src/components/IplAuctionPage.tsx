import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import {
  Award,
  Box,
  Copy,
  ExternalLink,
  Flame,
  Gavel,
  Lock,
  MessageSquare,
  Mic,
  MicOff,
  Newspaper,
  Pause,
  Play,
  Radio,
  RefreshCw,
  Send,
  ShieldAlert,
  Smile,
  Snowflake,
  Sparkles,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { playChime } from '../utils/sound';
import { PlayerPortraitCard } from './PlayerPortraitCard';
import { SpotlightConfetti } from './SpotlightConfetti';

const PlayCanvasArena = lazy(() =>
  import('./PlayCanvasArena').then((m) => ({ default: m.PlayCanvasArena }))
);

interface IplAuctionPageProps {
  soundEnabled: boolean;
  initialRoomCode?: string | null;
  onNotify: (title: string, message: string, severity?: string) => void;
}

interface CatalogPlayer {
  id: string;
  set?: string;
  name: string;
  team?: string;
  role: 'BAT' | 'BOWL' | 'AR' | 'WK';
  nat: 'IND' | 'OS';
  country?: string;
  prev?: string;
  base: number;
  ovr: number;
  bat: number;
  bowl: number;
  pp?: number;
  death?: number;
  capped?: boolean;
  stat1Lbl?: string;
  stat1?: string;
  stat2Lbl?: string;
  stat2?: string;
  tag: string;
  price?: number;
  retained?: boolean;
  rtm?: boolean;
}

interface FranchiseState {
  short: string;
  name: string;
  color: string;
  homeVenue: string;
  ownerClientId: string | null;
  ownerName: string;
  isHuman: boolean;
  purse: number;
  rtmLeft: number;
  sealedBidUsed: boolean;
  freezeUsed?: boolean;
  squad: CatalogPlayer[];
  xiIds: string[];
  impactId: string | null;
  captainId: string | null;
  w: number;
  l: number;
  pts: number;
  nrr: number;
}

interface TeamRankingItem {
  position: number;
  positionLabel: string;
  tierBadge: string;
  short: string;
  name: string;
  color: string;
  ownerName: string;
  isHuman: boolean;
  squadSize: number;
  purseLeft: number;
  teamScore: number;
  verdict: string;
}

interface BanterMessage {
  id?: string;
  roomCode: string;
  senderShort: string;
  senderName: string;
  targetShort: string;
  text: string;
  gifId?: string | null;
  createdAt: string;
}

interface PulseTelemetry {
  active: boolean;
  trackedPlayers: number;
  liveSourcesOnline: number;
  articlesAnalyzed: number;
  hotBuzzCount: number;
  lastSyncedAt: string | null;
}

const BANTER_GIFS: { id: string; label: string; emoji: string; animClass: string; caption: string }[] = [
  { id: 'steal', label: 'STEAL DEAL', emoji: '🔥', animClass: 'gif-anim-flame', caption: 'DAYLIGHT ROBBERY!' },
  { id: 'overpaid', label: 'PURSE BURN', emoji: '💸', animClass: 'gif-anim-shake', caption: 'WALLET IN SHAMBLES!' },
  { id: 'salute', label: 'GG THANKS', emoji: '🫡', animClass: 'gif-anim-bounce', caption: 'RESPECT CAPTAIN!' },
  { id: 'sniped', label: 'SNIPED', emoji: '🎯', animClass: 'gif-anim-pulse', caption: 'LOCKED & SNIPED!' },
  { id: 'trophy', label: 'CUP BOUND', emoji: '🏆', animClass: 'gif-anim-float', caption: 'EE SALA CUP NAMDE!' },
  { id: 'shock', label: 'MIND BLOWN', emoji: '🤯', animClass: 'gif-anim-wobble', caption: 'WHAT A BIDDING WAR!' },
];

interface LastSaleVerdict {
  saleKey: string;
  playerId: string;
  playerName: string;
  role: 'BAT' | 'BOWL' | 'AR' | 'WK';
  nat: 'IND' | 'OS';
  country?: string;
  prev?: string;
  teamShort: string;
  teamName: string;
  teamColor: string;
  ownerName: string;
  isHuman: boolean;
  price: number;
  base: number;
  ovr?: number;
  dealTier: 'STEAL DEAL' | 'BEST DEAL' | 'FAIR BUY' | 'PANIC DEAL';
  dealEmoji: string;
  dealSummary: string;
  viaRtm: boolean;
  soldAt: string;
}

interface RoomState {
  roomCode: string;
  version?: number;
  hostClientId?: string | null;
  hostName?: string;
  allowAiBots?: boolean;
  status: 'lobby' | 'live' | 'post_auction';
  allowMindGames: boolean;
  turboPool: boolean;
  seasonNumber: number;
  lotIndex: number;
  lots: CatalogPlayer[];
  currentBid: number;
  highestBidder: string | null;
  clockEndsAt: string | null;
  paused: boolean;
  rtmPending: {
    lot: CatalogPlayer;
    winningShort: string;
    prevShort: string;
    price: number;
    stage: 'ask_prev' | 'final_raise';
  } | null;
  sealedBidCount: number;
  sealedBidTeams: string[];
  frozenUntil?: string | null;
  frozenBy?: string | null;
  commentary: string;
  franchises: FranchiseState[];
  trades: string[];
  lastSale?: LastSaleVerdict | null;
  teamRankings?: TeamRankingItem[];
  dnaByTeam: Record<
    string,
    {
      overall: number;
      grade: string;
      bars: { label: string; val: number }[];
      roast: string;
    }
  >;
  season: {
    schedule: [string, string][];
    played: number;
    finished: boolean;
    champion: string | null;
    logs: string[];
    playerStats: Record<
      string,
      { id: string; name: string; team: string; price: number; runs: number; wkts: number; pts: number }
    >;
  };
}

interface AuctionEvent {
  type: string;
  message: string;
  createdAt: string;
}

interface IplNewsItem {
  id: string;
  title: string;
  summary: string;
  link: string;
  source: string;
  publishedAt: string;
}

interface CatalogPayload {
  franchises: { id: string; name: string; short: string; color: string; homeVenue: string }[];
  retentions: CatalogPlayer[];
  auctionPoolCount: number;
  databaseName?: string;
}

function getClientId(): string {
  const key = 'pavilion_client_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = `usr_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(key, id);
  }
  return id;
}

function getBidStep(bid: number): number {
  if (bid < 2) return 0.25;
  if (bid < 10) return 0.5;
  return 1.0;
}

export const IplAuctionPage: React.FC<IplAuctionPageProps> = ({
  soundEnabled,
  initialRoomCode,
  onNotify,
}) => {
  const clientId = useMemo(() => getClientId(), []);
  const socketRef = useRef<Socket | null>(null);
  const activeRoomCodeRef = useRef<string | null>(null);
  const clockSkewRef = useRef<number>(0);
  const lastCelebratedKeyRef = useRef<string | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peersRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const remoteAudioRef = useRef<Map<string, HTMLAudioElement>>(new Map());

  const [celebratingSale, setCelebratingSale] = useState<LastSaleVerdict | null>(null);
  const [micCallOn, setMicCallOn] = useState(false);
  const [voicePeerCount, setVoicePeerCount] = useState(0);

  const [catalog, setCatalog] = useState<CatalogPayload | null>(null);
  const [socketConnected, setSocketConnected] = useState(false);
  const [savedRoomCode, setSavedRoomCode] = useState<string | null>(() => localStorage.getItem('ipl_light_active_room'));
  const [recentRooms, setRecentRooms] = useState<
    {
      roomCode: string;
      status: string;
      allowAiBots?: boolean;
      hostName?: string;
      seasonNumber: number;
      franchises: { short: string; isHuman: boolean }[];
    }[]
  >([]);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [events, setEvents] = useState<AuctionEvent[]>([]);
  const [banter, setBanter] = useState<BanterMessage[]>([]);
  const [banterTarget, setBanterTarget] = useState<string>('ALL');
  const [banterText, setBanterText] = useState<string>('');
  const [showGifDrawer, setShowGifDrawer] = useState<boolean>(false);
  const [pulseInfo, setPulseInfo] = useState<PulseTelemetry | null>(null);
  const [reranking, setReranking] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [clockLeft, setClockLeft] = useState(0);
  const [voiceTts, setVoiceTts] = useState(false);
  const [iplNews, setIplNews] = useState<{ live: boolean; articles: IplNewsItem[] } | null>(null);
  const [newsRefreshing, setNewsRefreshing] = useState(false);

  // Create / Join Form State
  const [playerName, setPlayerName] = useState('Neeraj');
  const [selectedFranchise, setSelectedFranchise] = useState('MI');
  const [teamCount, setTeamCount] = useState(10);
  const [allowAiBots, setAllowAiBots] = useState(false);
  const [auctionFormat, setAuctionFormat] = useState<'mega' | 'mini' | 'short'>('mega');
  const [isPrivateRoom, setIsPrivateRoom] = useState(true);
  const [roomPasscode, setRoomPasscode] = useState('');
  const [allowMindGames, setAllowMindGames] = useState(true);
  const [retainedIds, setRetainedIds] = useState<string[]>([]);
  const [joinCodeInput, setJoinCodeInput] = useState(initialRoomCode || '');
  const [joinPasscodeInput, setJoinPasscodeInput] = useState('');

  // Live & Post-Auction Controls
  const [stage3dEnabled, setStage3dEnabled] = useState(true);
  const [bidIncrement, setBidIncrement] = useState<number | null>(null);
  const [sealedAmount, setSealedAmount] = useState('');
  const [rtmRaiseInput, setRtmRaiseInput] = useState('');
  const [arenaTab, setArenaTab] = useState<'xi' | 'dna' | 'trade' | 'season' | 'squads'>('squads');
  const [inspectedTeam, setInspectedTeam] = useState<string | null>(null);
  const [tradeMyPlayer, setTradeMyPlayer] = useState('');
  const [tradeTargetTeam, setTradeTargetTeam] = useState('');
  const [tradeTargetPlayer, setTradeTargetPlayer] = useState('');
  const [tradeCash, setTradeCash] = useState(0);

  const speakCommentary = useCallback(
    (text: string) => {
      if (!voiceTts || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text.replace(/[^\w\s₹.,!/-]/g, ''));
        utter.rate = 1.08;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore speech synthesis errors
      }
    },
    [voiceTts]
  );

  // Load catalog + recent MongoDB rooms + live ICC/Performance pulse telemetry
  const loadLobbyMeta = useCallback(async () => {
    try {
      const [catRes, roomsRes, pulseRes] = await Promise.all([
        fetch('/api/auction/catalog'),
        fetch('/api/auction/rooms'),
        fetch('/api/auction/pulse/status'),
      ]);
      if (catRes.ok) setCatalog(await catRes.json());
      if (roomsRes.ok) {
        const d = await roomsRes.json();
        setRecentRooms(d.rooms || []);
      }
      if (pulseRes.ok) {
        const p = await pulseRes.json();
        setPulseInfo(p.pulse || null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const loadIplNews = useCallback(async (forceRefresh = false) => {
    setNewsRefreshing(true);
    try {
      const res = await fetch(forceRefresh ? '/api/auction/ipl-news?refresh=1' : '/api/auction/ipl-news');
      if (res.ok) setIplNews(await res.json());
    } catch {
      // Keep previous news gracefully
    } finally {
      setNewsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadLobbyMeta();
    loadIplNews(false);
    const newsTimer = window.setInterval(() => loadIplNews(true), 5 * 60 * 1000);
    return () => window.clearInterval(newsTimer);
  }, [loadLobbyMeta, loadIplNews]);

  // Connect Socket.IO
  useEffect(() => {
    const socket = io({ transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      setSocketConnected(true);
      if (activeRoomCodeRef.current) {
        socket.emit('auction:subscribe', { roomCode: activeRoomCodeRef.current });
      }
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
    });

    socket.on(
      'auction:state',
      (payload: { room: RoomState; events: AuctionEvent[]; banter?: BanterMessage[]; serverNow?: number; fx?: string | null }) => {
        if (payload.serverNow) {
          clockSkewRef.current = payload.serverNow - Date.now();
        }
        activeRoomCodeRef.current = payload.room.roomCode;
        setRoom(payload.room);
        setEvents(payload.events || []);
        if (payload.banter) setBanter(payload.banter);
      if (payload.fx) {
        if (payload.fx === 'sold') {
          playChime('celebration', soundEnabled);
          speakCommentary(payload.room.commentary);
        } else if (payload.fx === 'rtm') {
          playChime('alarm', soundEnabled);
          speakCommentary(payload.room.commentary);
        } else if (payload.fx === 'unsold') {
          playChime('warning', soundEnabled);
        } else {
          playChime('click', soundEnabled);
        }
      }
    });

    socket.on('auction:banter_update', (payload: { roomCode: string; banter: BanterMessage[] }) => {
      if (payload.roomCode === activeRoomCodeRef.current) {
        setBanter(payload.banter || []);
        playChime('click', soundEnabled);
      }
    });

    const cleanupPeer = (peerId: string) => {
      const pc = peersRef.current.get(peerId);
      if (pc) {
        pc.close();
        peersRef.current.delete(peerId);
      }
      const audioEl = remoteAudioRef.current.get(peerId);
      if (audioEl) {
        audioEl.pause();
        audioEl.srcObject = null;
        remoteAudioRef.current.delete(peerId);
      }
      setVoicePeerCount(peersRef.current.size);
    };

    const getOrCreatePeer = (peerId: string, initiator: boolean) => {
      let pc = peersRef.current.get(peerId);
      if (pc) return pc;
      pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }],
      });
      peersRef.current.set(peerId, pc);
      setVoicePeerCount(peersRef.current.size);

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc!.addTrack(track, localStreamRef.current!);
        });
      }

      pc.onicecandidate = (ev) => {
        if (ev.candidate) {
          socket.emit('voice:signal', { toSocketId: peerId, signal: { candidate: ev.candidate } });
        }
      };

      pc.ontrack = (ev) => {
        const [stream] = ev.streams;
        if (!stream) return;
        let audio = remoteAudioRef.current.get(peerId);
        if (!audio) {
          audio = new Audio();
          audio.autoplay = true;
          remoteAudioRef.current.set(peerId, audio);
        }
        audio.srcObject = stream;
        audio.play().catch(() => {});
      };

      pc.onconnectionstatechange = () => {
        if (pc!.connectionState === 'failed' || pc!.connectionState === 'closed' || pc!.connectionState === 'disconnected') {
          cleanupPeer(peerId);
        }
      };

      if (initiator) {
        pc.createOffer()
          .then((offer) => pc!.setLocalDescription(offer).then(() => offer))
          .then((offer) => {
            socket.emit('voice:signal', { toSocketId: peerId, signal: { sdp: offer } });
          })
          .catch(() => {});
      }
      return pc;
    };

    socket.on('voice:peers', ({ peers }: { peers: { socketId: string }[] }) => {
      if (!localStreamRef.current) return;
      for (const p of peers || []) {
        getOrCreatePeer(p.socketId, true);
      }
    });

    socket.on('voice:peer-joined', ({ peer }: { peer: { socketId: string } }) => {
      if (!localStreamRef.current || !peer?.socketId) return;
      getOrCreatePeer(peer.socketId, false);
    });

    socket.on('voice:peer-left', ({ socketId }: { socketId: string }) => {
      cleanupPeer(socketId);
    });

    socket.on(
      'voice:signal',
      async ({ fromSocketId, signal }: { fromSocketId: string; signal: { sdp?: RTCSessionDescriptionInit; candidate?: RTCIceCandidateInit } }) => {
        if (!localStreamRef.current || !fromSocketId) return;
        const pc = getOrCreatePeer(fromSocketId, false);
        try {
          if (signal.sdp) {
            await pc.setRemoteDescription(new RTCSessionDescription(signal.sdp));
            if (signal.sdp.type === 'offer') {
              const ans = await pc.createAnswer();
              await pc.setLocalDescription(ans);
              socket.emit('voice:signal', { toSocketId: fromSocketId, signal: { sdp: ans } });
            }
          } else if (signal.candidate) {
            await pc.addIceCandidate(new RTCIceCandidate(signal.candidate));
          }
        } catch {
          // Ignore malformed ICE candidate
        }
      }
    );

    socket.on('auction:error', (err: { message: string }) => {
      onNotify('Room Notice', err.message, 'warning');
      playChime('warning', soundEnabled);
    });

    return () => {
      peersRef.current.forEach((pc) => pc.close());
      peersRef.current.clear();
      remoteAudioRef.current.forEach((a) => {
        a.pause();
        a.srcObject = null;
      });
      remoteAudioRef.current.clear();
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
      socket.disconnect();
    };
  }, [onNotify, soundEnabled, speakCommentary]);

  // Auto-join ONLY when ?room=IPL-XXXX is explicitly in the URL (never hijacks fresh "/" lobby!)
  useEffect(() => {
    const code = (initialRoomCode || '').trim().toUpperCase();
    if (!code) return;
    fetch(`/api/auction/rooms/${encodeURIComponent(code)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.room) {
          activeRoomCodeRef.current = d.room.roomCode;
          localStorage.setItem('ipl_light_active_room', d.room.roomCode);
          setSavedRoomCode(d.room.roomCode);
          setRoom(d.room);
          setEvents(d.events || []);
          setBanter(d.banter || []);
          socketRef.current?.emit('auction:subscribe', { roomCode: d.room.roomCode });
        }
      })
      .catch(() => {});
  }, [initialRoomCode]);

  // Re-sync room state when returning to tab or waking from background
  useEffect(() => {
    const onVisible = () => {
      const code = activeRoomCodeRef.current;
      if (document.visibilityState === 'visible' && code) {
        socketRef.current?.emit('auction:subscribe', { roomCode: code });
        fetch(`/api/auction/rooms/${encodeURIComponent(code)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (d?.room) {
              setRoom(d.room);
              setEvents(d.events || []);
              if (d.banter) setBanter(d.banter);
            }
          })
          .catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  // Smooth local countdown synced to server clockEndsAt
  useEffect(() => {
    if (!room || room.status !== 'live' || !room.clockEndsAt || room.paused || room.rtmPending) {
      setClockLeft(0);
      return;
    }
    const tick = () => {
      const syncedNow = Date.now() + clockSkewRef.current;
      const ms = Math.max(0, new Date(room.clockEndsAt!).getTime() - syncedNow);
      setClockLeft(ms / 1000);
    };
    tick();
    const id = window.setInterval(tick, 60);
    return () => window.clearInterval(id);
  }, [room]);

  // Trigger prominent full-screen party celebration overlay on every fresh hammer/RTM sale
  useEffect(() => {
    const sale = room?.lastSale;
    if (!sale || !sale.saleKey) return;
    if (lastCelebratedKeyRef.current === sale.saleKey) return;
    const ageMs = Date.now() - new Date(sale.soldAt).getTime();
    lastCelebratedKeyRef.current = sale.saleKey;
    if (room?.status === 'live' && Number.isFinite(ageMs) && ageMs < 14000) {
      setCelebratingSale(sale);
      const timer = window.setTimeout(() => {
        setCelebratingSale(null);
      }, 3300);
      return () => window.clearTimeout(timer);
    }
  }, [room?.lastSale, room?.status]);

  const claimedFranchise = useMemo(() => {
    if (!room) return null;
    return room.franchises.find((f) => f.ownerClientId === clientId) || null;
  }, [room, clientId]);

  const isHost = useMemo(() => {
    if (!room) return false;
    return !room.hostClientId || room.hostClientId === clientId;
  }, [room, clientId]);

  const myFranchise = useMemo(() => {
    if (!room) return null;
    return claimedFranchise || room.franchises.find((f) => f.isHuman) || room.franchises[0];
  }, [room, claimedFranchise]);

  // Retention Cost Preview
  const retentionCost = useMemo(() => {
    if (!catalog) return 0;
    const slabs = [18, 14, 11, 18, 14];
    let cappedIdx = 0;
    return retainedIds.reduce((sum, id) => {
      const p = catalog.retentions.find((x) => x.id === id);
      if (!p) return sum;
      if (p.capped) {
        const val = slabs[cappedIdx] ?? 14;
        cappedIdx++;
        return sum + val;
      }
      return sum + 4;
    }, 0);
  }, [catalog, retainedIds]);

  const toggleRetention = (id: string) => {
    if (!catalog) return;
    if (retainedIds.includes(id)) {
      setRetainedIds((prev) => prev.filter((x) => x !== id));
      return;
    }
    if (retainedIds.length >= 6) return;
    const p = catalog.retentions.find((x) => x.id === id);
    if (!p) return;
    const cappedCount = retainedIds.filter((rid) => catalog.retentions.find((x) => x.id === rid)?.capped).length;
    const uncappedCount = retainedIds.length - cappedCount;
    if (p.capped && cappedCount >= 5) return;
    if (!p.capped && uncappedCount >= 2) return;
    playChime('click', soundEnabled);
    setRetainedIds((prev) => [...prev, id]);
  };

  const handleCreateRoom = async () => {
    const res = await fetch('/api/auction/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        hostName: playerName.trim() || 'Host',
        hostClientId: clientId,
        franchiseCode: selectedFranchise,
        retainedIds,
        teamCount,
        allowAiBots,
        auctionFormat,
        isPrivate: isPrivateRoom,
        passcode: roomPasscode,
        allowMindGames,
      }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      onNotify('Room Error', err.error || 'Could not create auction room.', 'alarm');
      return;
    }
    const { room: created } = await res.json();
    activeRoomCodeRef.current = created.roomCode;
    localStorage.setItem('ipl_light_active_room', created.roomCode);
    setSavedRoomCode(created.roomCode);
    window.history.replaceState({}, '', `?room=${created.roomCode}`);
    setRoom(created);
    socketRef.current?.emit('auction:subscribe', { roomCode: created.roomCode });
    playChime('celebration', soundEnabled);
    onNotify('Auction Room Ready', `Room ${created.roomCode} created — share the code with friends!`, 'celebration');
  };

  const handleJoinRoom = async (codeOverride?: string, franchiseOverride?: string) => {
    const code = (codeOverride || joinCodeInput).trim().toUpperCase();
    if (!code) return;
    const res = await fetch(`/api/auction/rooms/${encodeURIComponent(code)}/join`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        playerName: playerName.trim() || 'Friend',
        clientId,
        franchiseCode: franchiseOverride,
        passcode: joinPasscodeInput,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      onNotify('Join Failed', data.error || 'Unable to join room.', 'warning');
      return;
    }
    activeRoomCodeRef.current = data.room.roomCode;
    localStorage.setItem('ipl_light_active_room', data.room.roomCode);
    setSavedRoomCode(data.room.roomCode);
    window.history.replaceState({}, '', `?room=${data.room.roomCode}`);
    setRoom(data.room);
    socketRef.current?.emit('auction:subscribe', { roomCode: data.room.roomCode });
    playChime('click', soundEnabled);
  };

  const stopVoiceCall = useCallback(() => {
    socketRef.current?.emit('voice:leave', { roomCode: activeRoomCodeRef.current });
    peersRef.current.forEach((pc) => pc.close());
    peersRef.current.clear();
    remoteAudioRef.current.forEach((a) => {
      a.pause();
      a.srcObject = null;
    });
    remoteAudioRef.current.clear();
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    setVoicePeerCount(0);
    setMicCallOn(false);
  }, []);

  const toggleMicCall = useCallback(async () => {
    if (micCallOn) {
      stopVoiceCall();
      onNotify('Mic Disconnected', 'Left the room voice channel.', 'info');
      return;
    }
    if (!room) {
      onNotify('Join a Room First', 'Create or join a room to talk live with friends.', 'warning');
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      onNotify('Mic Unsupported', 'Microphone audio call requires HTTPS.', 'warning');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      localStreamRef.current = stream;
      setMicCallOn(true);
      socketRef.current?.emit('voice:join', {
        roomCode: room.roomCode,
        franchiseShort: myFranchise?.short || 'FAN',
        senderName: myFranchise?.ownerName || playerName || 'Owner',
      });
      onNotify('Live Voice Connected', `Friends in ${room.roomCode} can now hear you live!`, 'info');
    } catch {
      onNotify('Mic Permission Needed', 'Allow microphone permission in browser to talk with friends.', 'warning');
    }
  }, [micCallOn, room, myFranchise, playerName, stopVoiceCall, onNotify]);

  const copyInviteLink = () => {
    if (!room) return;
    const url = `${window.location.origin}/?mode=auction&room=${room.roomCode}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    onNotify('Invite Link Copied', `Share ${room.roomCode} with friends so they can join live!`, 'info');
  };

  const sendBanter = async (textOverride?: string, gifIdOverride?: string | null) => {
    if (!room) return;
    const textToSend = (textOverride ?? banterText).trim();
    if (!textToSend && !gifIdOverride) return;
    const payload = {
      roomCode: room.roomCode,
      senderShort: myFranchise?.short || selectedFranchise || 'FAN',
      senderName: myFranchise?.ownerName || playerName || 'Owner',
      targetShort: banterTarget,
      text: textToSend,
      gifId: gifIdOverride || null,
    };
    if (!textOverride) setBanterText('');
    setShowGifDrawer(false);
    if (socketRef.current?.connected) {
      socketRef.current.emit('auction:banter', payload);
    } else {
      const res = await fetch(`/api/auction/rooms/${encodeURIComponent(room.roomCode)}/banter`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const d = await res.json();
        setBanter(d.banter || []);
      }
    }
  };

  const handleRerankTeams = async () => {
    if (!room) return;
    setReranking(true);
    try {
      const res = await fetch(`/api/auction/rooms/${encodeURIComponent(room.roomCode)}/rerank`, {
        method: 'POST',
      });
      if (res.ok) {
        const d = await res.json();
        if (d.room) setRoom(d.room);
        if (d.pulse) setPulseInfo(d.pulse);
        onNotify('Rankings Updated', 'Live ICC rankings & real-world form re-scored across all squads.', 'info');
      }
    } finally {
      setReranking(false);
    }
  };

  // Populate Trade selectors when switching to Trade Desk
  useEffect(() => {
    if (!room || !myFranchise || arenaTab !== 'trade') return;
    if (!tradeMyPlayer && myFranchise.squad.length) {
      setTradeMyPlayer(myFranchise.squad[0].id);
    }
    const others = room.franchises.filter((f) => f.short !== myFranchise.short);
    const chosenOther = others.find((f) => f.short === tradeTargetTeam) || others[0];
    if (chosenOther) {
      if (tradeTargetTeam !== chosenOther.short) setTradeTargetTeam(chosenOther.short);
      if (!chosenOther.squad.some((p) => p.id === tradeTargetPlayer) && chosenOther.squad.length) {
        setTradeTargetPlayer(chosenOther.squad[0].id);
      }
    }
  }, [room, myFranchise, arenaTab, tradeMyPlayer, tradeTargetTeam, tradeTargetPlayer]);

  if (loading || !catalog) {
    return (
      <main className="pavilion-shell">
        <div className="pavilion-card">Loading IPL Beta Auction &amp; Player Pool...</div>
      </main>
    );
  }

  const currentLot = room && room.status === 'live' ? room.lots[room.lotIndex] : null;
  const nextBidAmt =
    room && currentLot
      ? room.highestBidder === null
        ? currentLot.base
        : Number((room.currentBid + (bidIncrement ?? getBidStep(room.currentBid))).toFixed(2))
      : 0;
  const jumpBidAmt = room ? Number((room.currentBid + 1.0).toFixed(2)) : 0;

  return (
    <main className="pavilion-shell">
      {/* Slim Contextual Room Bar (Shown inside active rooms — keeps main navbar clean) */}
      {room && (
        <div className="pavilion-command-bar">
          <div className="pavilion-title-group">
            <span className="pavilion-pill pavilion-pill-gold">ROOM · {room.roomCode}</span>
            <span className="luxe-status-dot" title="Real-time multiplayer auction server">
              <span className={`dot-pulse ${socketConnected ? 'dot-live' : ''}`} />
              {socketConnected ? 'Live Synced' : 'Reconnecting'}
            </span>
            <span
              className="pavilion-pill pavilion-pill-live"
              title="Live ICC Rankings + Real-World Match Form Sync"
            >
              <Radio size={11} />
              {pulseInfo?.trackedPlayers || 262} Stars Tracked
            </span>
          </div>

          <div className="pavilion-top-controls">
            <button
              type="button"
              className={`btn-mini ${voiceTts ? 'pavilion-btn-active' : ''}`}
              onClick={() => setVoiceTts((v) => !v)}
              title="Spoken AI Auctioneer Commentary (Reads bids & sales aloud)"
            >
              {voiceTts ? <Volume2 size={13} /> : <VolumeX size={13} />}
              <span>Voice: {voiceTts ? 'ON' : 'OFF'}</span>
            </button>
            <button
              type="button"
              className={`btn-mini ${stage3dEnabled ? 'pavilion-btn-active' : ''}`}
              onClick={() => setStage3dEnabled((v) => !v)}
              title="Toggle Interactive PlayCanvas 3D Stadium Stage (OFF saves battery)"
            >
              <Box size={13} />
              <span>3D Arena: {stage3dEnabled ? 'ON' : 'OFF'}</span>
            </button>
            <button
              type="button"
              className={`btn-mini ${micCallOn ? 'pavilion-btn-active' : ''}`}
              onClick={toggleMicCall}
              title="Live WebRTC Room Voice Call between friends in this room"
            >
              {micCallOn ? <Mic size={13} /> : <MicOff size={13} />}
              <span>Mic: {micCallOn ? `LIVE (${voicePeerCount + 1})` : 'OFF'}</span>
            </button>
            <button type="button" className="btn-mini" onClick={copyInviteLink}>
              <Copy size={13} />
              <span>Invite</span>
            </button>
            <button
              type="button"
              className="btn-mini"
              onClick={() => {
                stopVoiceCall();
                activeRoomCodeRef.current = null;
                localStorage.removeItem('ipl_light_active_room');
                setSavedRoomCode(null);
                window.history.replaceState({}, '', window.location.pathname);
                setRoom(null);
                loadLobbyMeta();
              }}
            >
              <RefreshCw size={13} />
              <span>Switch Room</span>
            </button>
          </div>
        </div>
      )}

      {/* Live IPL News Marquee Ticker */}
      {iplNews && iplNews.articles.length > 0 && (
        <div className="pavilion-news-marquee">
          <span className="pavilion-news-badge">
            <Newspaper size={12} />
            <span>{iplNews.live ? 'LIVE IPL WIRE' : 'IPL WIRE'}</span>
          </span>
          <div className="pavilion-marquee-viewport">
            <div className="pavilion-marquee-track">
              {[...iplNews.articles, ...iplNews.articles].map((item, idx) => (
                <a key={`${item.id}-${idx}`} href={item.link} target="_blank" rel="noreferrer" className="pavilion-marquee-item">
                  <strong>{item.source}:</strong> {item.title}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Claim Seat Banner when joining via invite link without an assigned franchise */}
      {room && !claimedFranchise && (
        <div className="pavilion-rtm-box">
          <div className="pavilion-rtm-head">
            <Users size={15} />
            <strong>
               Room {room.roomCode} //{' '}
              {room.status === 'lobby' || room.allowAiBots
                ? `CLAIM YOUR FRANCHISE SEAT IN ${room.roomCode}`
                : `SPECTATING FRIENDS-ONLY ROOM ${room.roomCode} (${room.franchises.length} TEAMS ACTIVE · NO BOTS)`}
            </strong>
          </div>
          {(room.status === 'lobby' || room.allowAiBots) && (
            <div className="pavilion-rtm-actions">
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Your Name"
                className="pavilion-small-input"
                style={{ width: 150 }}
              />
              {room.franchises
                .filter((f) => !f.isHuman)
                .map((f) => (
                  <button
                    key={f.short}
                    type="button"
                    className="btn-mini"
                    onClick={() => handleJoinRoom(room.roomCode, f.short)}
                  >
                    Join as {f.short} (₹{f.purse.toFixed(1)}Cr)
                  </button>
                ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== VIEW 0: CREATE OR JOIN ROOM ==================== */}
      {!room && (
        <>
          <section className="luxe-hero-card">
            <div className="luxe-hero-grid">
              <div className="luxe-hero-copy">
                <div className="luxe-kicker-row">
                  <span className="section-index">TATA IPL 2026 · PRIVATE ARENA</span>
                  <span className="luxe-status-dot" title="Real-time multiplayer auction server">
                    <span className={`dot-pulse ${socketConnected ? 'dot-live' : ''}`} />
                    {socketConnected ? 'Live Server' : 'Syncing'}
                  </span>
                  <span className="luxe-status-dot" title="Live ICC Rankings & Real-World Form">
                    <Radio size={11} />
                    {pulseInfo?.trackedPlayers || 262} Verified Stars
                  </span>
                </div>
                <h1 className="luxe-hero-title">Private Multiplayer IPL Auction Studio.</h1>
                <p className="luxe-hero-sub">
                  Host 2 to 10 friends across authentic {catalog.auctionPoolCount}-player Mega &amp; Mini pools with ₹120
                  Cr purse, 18–25 squad rules, sealed blind bids &amp; live ICC rankings.
                </p>
                <div className="luxe-hero-pills">
                  <span className="pavilion-pill">₹120 Cr Purse</span>
                  <span className="pavilion-pill">18–25 Squad · Max 8 OS</span>
                  <span className="pavilion-pill">2026 RTM Slabs</span>
                  <span className="pavilion-pill">Zero Forced Bots</span>
                </div>
                <div className="luxe-hero-actions">
                  <button
                    type="button"
                    className={`btn-mini ${voiceTts ? 'pavilion-btn-active' : ''}`}
                    onClick={() => setVoiceTts((v) => !v)}
                  >
                    {voiceTts ? <Volume2 size={13} /> : <VolumeX size={13} />}
                    <span>Announcer Voice: {voiceTts ? 'ON' : 'OFF'}</span>
                  </button>
                  <button
                    type="button"
                    className={`btn-mini ${stage3dEnabled ? 'pavilion-btn-active' : ''}`}
                    onClick={() => setStage3dEnabled((v) => !v)}
                    title="Toggle Interactive PlayCanvas 3D Stadium Stage (OFF saves battery)"
                  >
                    <Box size={13} />
                    <span>3D Arena: {stage3dEnabled ? 'ON' : 'OFF'}</span>
                  </button>
                </div>
              </div>

              <div className="luxe-hero-stage">
                {(() => {
                  const heroTeam =
                    catalog.franchises.find((f) => f.short === selectedFranchise) || catalog.franchises[0];
                  if (!stage3dEnabled) {
                    return (
                      <div className="luxe-stage-off" style={{ borderColor: `${heroTeam?.color || '#d4af37'}66` }}>
                        <span className="section-index">FRANCHISE SHOWCASE</span>
                        <strong>{heroTeam?.name || 'IPL Stadium Lounge'}</strong>
                        <small>3D Arena paused · Click &ldquo;3D Arena&rdquo; to resume</small>
                      </div>
                    );
                  }
                  return (
                    <Suspense
                      fallback={
                        <div className="pavilion-3d-fallback" style={{ height: 224 }}>
                          Loading 3D Stadium Stage…
                        </div>
                      }
                    >
                      <PlayCanvasArena
                        teamColor={heroTeam?.color || '#d4af37'}
                        teamShort={heroTeam?.short || selectedFranchise}
                        lotTitle={heroTeam?.name || 'IPL Championship Arena'}
                        gavelStatus="LIVE 3D PREVIEW · SELECT TEAM BELOW"
                        height={224}
                        mode="live"
                      />
                    </Suspense>
                  );
                })()}
              </div>
            </div>
          </section>
          <div className="pavilion-grid-2">
          {/* Create Room */}
          <section className="pavilion-card">
            <div className="pavilion-card-head">
              <div>
                <span className="section-index">HOST PRIVATE AUCTION</span>
                <h2>Create Friends Auction Room</h2>
              </div>
              <span className="pavilion-pill">MULTIPLAYER SYNC</span>
            </div>

            <div className="pavilion-form-row">
              <label>
                <span>Your Manager Name</span>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="Enter your name"
                />
              </label>
              <label>
                <span>Auction Format</span>
                <select value={auctionFormat} onChange={(e) => setAuctionFormat(e.target.value as 'mega' | 'mini' | 'short')}>
                  <option value="mega">Mega Auction ({catalog.auctionPoolCount} Players · 18–25 Squads)</option>
                  <option value="mini">Mini Auction (77 Slots · 2026 Blitz Pool)</option>
                  <option value="short">Short / Express Auction (30 Stars)</option>
                </select>
              </label>
            </div>

            <div className="pavilion-form-row">
              <label>
                <span>Max Room Slots (Creator Controlled)</span>
                <select
                  value={teamCount}
                  onChange={(e) => {
                    const nextCount = Number(e.target.value);
                    setTeamCount(nextCount);
                    if (catalog) {
                      const allowed = catalog.franchises.slice(0, nextCount);
                      if (!allowed.some((f) => f.short === selectedFranchise)) {
                        setSelectedFranchise(allowed[0]?.short || 'MI');
                        setRetainedIds([]);
                      }
                    }
                  }}
                >
                  <option value={10}>Friends Pick Any (Start with Joined Only · Max 10)</option>
                  <option value={2}>2 Teams Only (1v1 Head-to-Head)</option>
                  <option value={3}>3 Teams Only (Tri-Series)</option>
                  <option value={4}>4 Teams Only</option>
                  <option value={6}>6 Teams</option>
                  <option value={8}>8 Teams</option>
                </select>
              </label>
              <label>
                <span>Private Room Passcode (Optional)</span>
                <input
                  type="text"
                  value={roomPasscode}
                  onChange={(e) => setRoomPasscode(e.target.value)}
                  placeholder="Leave blank for code-only"
                />
              </label>
            </div>

            <div className="pavilion-field-label">Select Your Franchise</div>
            <div className="pavilion-chip-grid">
              {catalog.franchises.slice(0, teamCount).map((f) => {
                const isSel = selectedFranchise === f.short;
                return (
                  <button
                    key={f.short}
                    type="button"
                    onClick={() => {
                      setSelectedFranchise(f.short);
                      setRetainedIds([]);
                    }}
                    className={`pavilion-chip ${isSel ? 'pavilion-chip-active' : ''}`}
                    style={
                      isSel
                        ? { backgroundColor: f.color, borderColor: '#ffffff' }
                        : { borderLeft: `4px solid ${f.color}` }
                    }
                  >
                    <span className="pavilion-dot" style={{ backgroundColor: f.color }} />
                    <strong>{f.short}</strong>
                  </button>
                );
              })}
            </div>

            <div className="pavilion-toggles">
              <label className="pavilion-check">
                <input type="checkbox" checked={allowAiBots} onChange={(e) => setAllowAiBots(e.target.checked)} />
                <span>
                  Fill Empty Seats with Virtual Bot Teams (Leave <strong>OFF</strong> = Strictly Joined Friends Play)
                </span>
              </label>
              <label className="pavilion-check">
                <input type="checkbox" checked={isPrivateRoom} onChange={(e) => setIsPrivateRoom(e.target.checked)} />
                <span>Private Room (Only friends with Room Code can join)</span>
              </label>
              <label className="pavilion-check">
                <input type="checkbox" checked={allowMindGames} onChange={(e) => setAllowMindGames(e.target.checked)} />
                <span>Enable Sealed Blind Bid (1x), Rival Freeze (1x) &amp; Commentary</span>
              </label>
            </div>

            {/* Pre-Auction Retention Slabs */}
            <div className="pavilion-ret-head">
              <div>
                <strong>Pre-Auction Retentions &amp; RTM Cards</strong>
                <small>
                  Retained: {retainedIds.length}/6 • RTM Cards Left: {6 - retainedIds.length} • Auction Purse:{' '}
                  <span className="mono-accent">₹{(120 - retentionCost).toFixed(2)} Cr</span>
                </small>
              </div>
              {retainedIds.length > 0 && (
                <button type="button" className="link-btn" onClick={() => setRetainedIds([])}>
                  Clear
                </button>
              )}
            </div>

            <div className="pavilion-retention-grid">
              {catalog.retentions
                .slice()
                .sort((a, b) => (a.team === selectedFranchise ? -1 : 1) - (b.team === selectedFranchise ? -1 : 1))
                .map((p) => {
                  const active = retainedIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => toggleRetention(p.id)}
                      className={`pavilion-ret-card ${active ? 'pavilion-ret-active' : ''}`}
                    >
                      <div className="pavilion-ret-row-inner">
                        <PlayerPortraitCard
                          name={p.name}
                          role={p.role}
                          nat={p.nat}
                          team={p.team || selectedFranchise}
                          ovr={p.ovr}
                          size="sm"
                        />
                        <div className="pavilion-ret-meta">
                          <div className="pavilion-ret-top">
                            <strong>{p.name}</strong>
                            <span>
                              {p.team} · {p.role}
                            </span>
                          </div>
                          <div className="pavilion-ret-sub">
                            <span>{p.tag}</span>
                            <span>{p.capped ? 'Capped Slab' : '₹4 Cr Uncapped'}</span>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
            </div>

            <button type="button" className="btn-primary pavilion-full-btn" onClick={handleCreateRoom}>
              <Gavel size={15} />
              <span>Create Room &amp; Get Invite Code →</span>
            </button>
          </section>

          {/* Join Existing Room + Side-by-Side Live IPL News */}
          <div className="pavilion-col-side">
            <section className="pavilion-card">
              <div className="pavilion-card-head">
                <div>
                  <span className="section-index">JOIN EXISTING ROOM</span>
                  <h2>Join by Room Code</h2>
                </div>
                <span className="pavilion-pill">FRIENDS ONLY</span>
              </div>

              <div className="pavilion-join-box">
                <input
                  type="text"
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                  placeholder="Room Code (e.g. IPL-4092)"
                />
                <input
                  type="text"
                  value={joinPasscodeInput}
                  onChange={(e) => setJoinPasscodeInput(e.target.value)}
                  placeholder="Passcode"
                  style={{ maxWidth: 140 }}
                />
                <button type="button" className="btn-primary" onClick={() => handleJoinRoom()}>
                  <Users size={14} />
                  <span>Join</span>
                </button>
              </div>

              {savedRoomCode && (
                <div className="pavilion-room-item">
                  <div className="pavilion-room-meta">
                    <strong>Last Room: {savedRoomCode}</strong>
                    <small>Saved session ready to resume</small>
                  </div>
                  <div className="pavilion-xi-actions">
                    <button type="button" className="btn-mini" onClick={() => handleJoinRoom(savedRoomCode)}>
                      Resume →
                    </button>
                    <button
                      type="button"
                      className="btn-mini"
                      onClick={() => {
                        localStorage.removeItem('ipl_light_active_room');
                        setSavedRoomCode(null);
                      }}
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}

              <div className="pavilion-field-label">Open Public Rooms</div>
              <div className="pavilion-room-list">
                {recentRooms.length === 0 ? (
                  <div className="pavilion-empty">Private rooms stay hidden—share your Room Code (e.g. IPL-XXXX) directly with friends!</div>
                ) : (
                  recentRooms.map((r) => (
                    <div key={r.roomCode} className="pavilion-room-item">
                      <div className="pavilion-room-meta">
                        <strong>{r.roomCode}</strong>
                        <small>
                          Status: {r.status.toUpperCase()} · {r.allowAiBots ? 'Friends + Bots' : 'Friends Only · No Bots'} ·{' '}
                          {r.franchises.filter((f) => f.isHuman).length}/{r.franchises.length} joined
                        </small>
                      </div>
                      <button type="button" className="btn-mini" onClick={() => handleJoinRoom(r.roomCode)}>
                        Enter →
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Side-by-Side Live IPL News Card */}
            <section className="pavilion-card">
              <div className="pavilion-card-head">
                <div>
                  <span className="section-index">CRICKET HEADLINES</span>
                  <h3>Latest IPL Headlines</h3>
                </div>
                <button type="button" className="btn-mini" onClick={() => loadIplNews(true)} disabled={newsRefreshing}>
                  <RefreshCw size={12} className={newsRefreshing ? 'spin-slow' : ''} />
                  <span>Refresh</span>
                </button>
              </div>
              <div className="pavilion-news-list">
                {(iplNews?.articles || []).slice(0, 5).map((art) => (
                  <a key={art.id} href={art.link} target="_blank" rel="noreferrer" className="pavilion-news-card">
                    <div className="pavilion-news-card-top">
                      <span className="pavilion-news-src">{art.source}</span>
                      <ExternalLink size={11} />
                    </div>
                    <strong>{art.title}</strong>
                    <small>{art.summary.slice(0, 110)}{art.summary.length > 110 ? '…' : ''}</small>
                  </a>
                ))}
              </div>
            </section>
          </div>
        </div>
        </>
      )}

      {/* ==================== VIEW 1: ROOM LOBBY (WAITING FOR FRIENDS) ==================== */}
      {room && room.status === 'lobby' && (
        <section className="pavilion-card">
          <div className="pavilion-card-head">
            <div>
              <span className="section-index">
                ROOM {room.roomCode} · HOST: {room.hostName || 'CREATOR'} ·{' '}
                {room.allowAiBots
                  ? 'VIRTUAL BOTS: ON'
                  : `FRIENDS ONLY · NO BOTS (${room.franchises.filter((f) => f.isHuman).length} JOINED)`}
              </span>
              <h2>Claim Franchises &amp; Start Auction</h2>
            </div>
            <div className="pavilion-top-controls">
              <button type="button" className="btn-mini" onClick={copyInviteLink}>
                <Copy size={13} />
                <span>Copy Invite Link</span>
              </button>
              {isHost && (
                <button
                  type="button"
                  className="btn-mini"
                  onClick={() =>
                    socketRef.current?.emit('auction:config', {
                      roomCode: room.roomCode,
                      clientId,
                      allowAiBots: !room.allowAiBots,
                    })
                  }
                >
                  <span>{room.allowAiBots ? 'Bots: ON (Turn OFF)' : 'Friends Only (Turn Bots ON)'}</span>
                </button>
              )}
              {isHost ? (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => socketRef.current?.emit('auction:start', { roomCode: room.roomCode, clientId })}
                >
                  <Gavel size={14} />
                  <span>
                    Start Auction (
                    {room.allowAiBots
                      ? `${room.franchises.length} Teams`
                      : `${room.franchises.filter((f) => f.isHuman).length} Joined Team${room.franchises.filter((f) => f.isHuman).length > 1 ? 's' : ''}`}
                    ) →
                  </span>
                </button>
              ) : (
                <span className="pavilion-pill">⏳ Waiting for Creator ({room.hostName || 'Host'}) to Start</span>
              )}
            </div>
          </div>

          <p className="pavilion-muted">
            {room.allowAiBots ? (
              <>
                Unclaimed seats will be filled by automated franchise bidders. Friends joining via code{' '}
                <strong>{room.roomCode}</strong> can claim any seat below!
              </>
            ) : (
              <>
                <strong>Friends-Only Mode:</strong> Only human friends who join via code{' '}
                <strong>{room.roomCode}</strong> enter the auction (e.g., if 2 friends join, strictly 2 teams bid — NO
                bots). Unclaimed slots are removed automatically when <strong>{room.hostName || 'Creator'}</strong>{' '}
                clicks Start.
              </>
            )}
          </p>

          <div className="pavilion-franchise-lobby-grid">
            {room.franchises.map((f) => {
              const isMine = f.ownerClientId === clientId;
              return (
              <div
                key={f.short}
                className={`pavilion-franchise-box ${isMine ? 'pavilion-ret-active' : ''}`}
                style={
                  isMine
                    ? { backgroundColor: `${f.color}cc`, borderLeft: `5px solid ${f.color}` }
                    : { borderLeft: `5px solid ${f.color}` }
                }
              >
                <div className="pavilion-ret-top">
                  <strong>
                    <span className="pavilion-dot" style={{ backgroundColor: f.color }} /> {f.name} ({f.short})
                  </strong>
                  <span className="pavilion-pill">
                    {f.isHuman ? f.ownerName : room.allowAiBots ? 'BOT MANAGER' : 'OPEN SEAT'}
                  </span>
                </div>
                <div className="pavilion-ret-sub">
                  <span>Purse: ₹{f.purse.toFixed(2)} Cr</span>
                  <span>
                    {f.squad.length} Retained · {f.rtmLeft} RTM
                  </span>
                </div>
                {!f.isHuman && (
                  <button
                    type="button"
                    className="btn-mini"
                    onClick={() => handleJoinRoom(room.roomCode, f.short)}
                  >
                    Claim {f.short} Seat
                  </button>
                )}
              </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ==================== VIEW 2: LIVE AUCTION FLOOR ==================== */}
      {room && room.status === 'live' && currentLot && (
        <div className="pavilion-auction-layout">
          {/* Left Main Block */}
          <div className="pavilion-col-main">
            {/* Live Commentary Ticker */}
            <div className="pavilion-commentary-bar">
              <Sparkles size={14} />
              <span>{room.commentary}</span>
              {room.lastSale && (
                <span className="pavilion-pill">
                  {room.lastSale.dealEmoji} {room.lastSale.playerName} → {room.lastSale.teamShort} ₹{room.lastSale.price.toFixed(2)}Cr ({room.lastSale.dealTier})
                </span>
              )}
            </div>

            {/* Interactive PlayCanvas 3D Stadium Stage (WebGPU / WebGL2) */}
            {stage3dEnabled && (() => {
              const activeTeamObj = celebratingSale
                ? { color: celebratingSale.teamColor, short: celebratingSale.teamShort }
                : room.franchises.find((f) => f.short === room.highestBidder);
              const urgentNow = !room.paused && !room.rtmPending && clockLeft > 0 && clockLeft <= 4.0;
              const gavelStatusText = celebratingSale
                ? `🔨 SOLD TO ${celebratingSale.teamShort}`
                : room.paused
                  ? 'CLOCK PAUSED'
                  : room.rtmPending
                    ? 'RTM HIJACK DUEL'
                    : urgentNow
                      ? `🚨 GOING TWICE · ${Math.ceil(clockLeft)}..`
                      : clockLeft <= 7.0
                        ? 'GOING ONCE...'
                        : 'OPEN BIDDING';
              return (
                <Suspense fallback={<div className="pavilion-3d-fallback">Loading 3D Stadium Stage...</div>}>
                  <PlayCanvasArena
                    mode="live"
                    teamColor={activeTeamObj?.color || '#fbbf24'}
                    teamShort={activeTeamObj?.short || null}
                    lotTitle={`Lot #${room.lotIndex + 1} · ${currentLot.name}`}
                    gavelStatus={gavelStatusText}
                    pulseKey={room.version || Math.round(room.currentBid * 100)}
                    isUrgent={urgentNow}
                    paused={room.paused}
                    soldBurst={
                      celebratingSale
                        ? {
                            key: celebratingSale.saleKey,
                            teamColor: celebratingSale.teamColor,
                            teamShort: celebratingSale.teamShort,
                            playerName: celebratingSale.playerName,
                            price: celebratingSale.price,
                          }
                        : null
                    }
                  />
                </Suspense>
              );
            })()}

            <div
              className={`pavilion-card pavilion-spotlight-card ${
                celebratingSale ? 'pavilion-card-celebrating' : ''
              } ${!room.paused && !room.rtmPending && clockLeft > 0 && clockLeft <= 4.0 ? 'pavilion-card-critical' : ''}`}
            >
              {/* Timer Bar (4s -> 3..2..1 Red Alert) */}
              {(() => {
                const isFinalSeconds = !room.paused && !room.rtmPending && clockLeft > 0 && clockLeft <= 4.0;
                return (
                  <>
                    <div className={`pavilion-timer-row ${isFinalSeconds ? 'pavilion-timer-critical' : ''}`}>
                      <span className="pavilion-live-tag">
                        <span className={`pavilion-pulse ${isFinalSeconds ? 'pavilion-pulse-red' : ''}`} />
                        {celebratingSale
                          ? `HAMMER SOLD · ${celebratingSale.teamShort}`
                          : room.paused
                            ? 'CLOCK PAUSED'
                            : room.rtmPending
                              ? 'RTM HIJACK WINDOW'
                              : isFinalSeconds
                                ? `🚨 RED ALERT · ${Math.ceil(clockLeft)}.. GOING TWICE · GOING NOW!`
                                : clockLeft <= 7.0
                                  ? '🔨 GOING ONCE...'
                                  : `LOT ${room.lotIndex + 1}/${room.lots.length} · ${currentLot.set}`}
                      </span>
                      <strong className={`pavilion-clock ${isFinalSeconds ? 'pavilion-clock-red' : ''}`}>
                        {room.paused ? 'PAUSED' : `${clockLeft.toFixed(1)}s`}
                      </strong>
                    </div>
                    <div className="pavilion-progress-track">
                      <div
                        className={`pavilion-progress-fill ${isFinalSeconds ? 'pavilion-progress-red' : ''}`}
                        style={{ width: `${Math.min(100, (clockLeft / 12) * 100)}%` }}
                      />
                    </div>
                  </>
                );
              })()}

              {/* In-Card Stadium Broadcast Celebration OR Live Player Spotlight */}
              {celebratingSale ? (
                <div className="pavilion-spotlight-party" onClick={() => setCelebratingSale(null)}>
                  <SpotlightConfetti teamColor={celebratingSale.teamColor} />
                  <div className="pavilion-party-inner">
                    <div className="pavilion-party-kicker">
                      <span>CONGRATULATIONS {celebratingSale.teamShort} ({celebratingSale.ownerName})!</span>
                      <span className="pavilion-pill" style={{ borderColor: celebratingSale.teamColor, color: celebratingSale.teamColor }}>
                        {celebratingSale.viaRtm ? '⚡ RTM MATCHED' : '🔨 OFFICIAL SIGNING'}
                      </span>
                    </div>

                    <div className="pavilion-party-stage-row">
                      <PlayerPortraitCard
                        name={celebratingSale.playerName}
                        role={celebratingSale.role}
                        nat={celebratingSale.nat}
                        country={celebratingSale.country}
                        team={celebratingSale.teamShort}
                        ovr={celebratingSale.ovr || 85}
                        size="lg"
                      />
                      <div className="pavilion-party-details">
                        <div
                          className={`pavilion-deal-stamp ${
                            celebratingSale.dealTier === 'STEAL DEAL'
                              ? 'deal-steal'
                              : celebratingSale.dealTier === 'BEST DEAL'
                                ? 'deal-best'
                                : celebratingSale.dealTier === 'PANIC DEAL'
                                  ? 'deal-panic'
                                  : 'deal-fair'
                          }`}
                        >
                          {celebratingSale.dealEmoji} {celebratingSale.dealTier}
                        </div>
                        <h2 className="pavilion-party-congrats">
                          {celebratingSale.playerName} → {celebratingSale.teamShort}
                        </h2>
                        <div className="pavilion-party-price">₹{celebratingSale.price.toFixed(2)} Cr</div>
                        <p className="pavilion-muted">
                          Base ₹{celebratingSale.base.toFixed(2)} Cr · {celebratingSale.dealSummary}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
              <div className="pavilion-spotlight">
                <div className="pavilion-spotlight-left">
                  <PlayerPortraitCard
                    name={currentLot.name}
                    role={currentLot.role}
                    nat={currentLot.nat}
                    country={currentLot.country}
                    team={currentLot.prev || 'MI'}
                    ovr={currentLot.ovr}
                    pp={currentLot.pp}
                    death={currentLot.death}
                    size="lg"
                  />

                  <div className="pavilion-spotlight-info">
                    <div className="pavilion-badges">
                      <span className="pavilion-pill">{currentLot.role}</span>
                      <span className="pavilion-pill">{currentLot.nat === 'OS' ? `OVERSEAS (${currentLot.country})` : 'INDIA'}</span>
                      <span className="pavilion-pill">BIO TEAM: {currentLot.prev}</span>
                      {room.sealedBidCount > 0 && (
                        <span className="pavilion-pill pavilion-pill-warn">
                          <Lock size={11} /> {room.sealedBidCount} SEALED BID
                        </span>
                      )}
                      {room.frozenUntil && new Date(room.frozenUntil).getTime() > Date.now() && (
                        <span className="pavilion-pill pavilion-pill-ice">
                          <Snowflake size={11} /> FROZEN BY {room.frozenBy}
                        </span>
                      )}
                    </div>
                    <h2 className="pavilion-player-name">{currentLot.name}</h2>
                    <p className="pavilion-muted">{currentLot.tag}</p>

                    <div className="pavilion-stat-strip">
                      <div>
                        <small>OVR</small>
                        <strong>{currentLot.ovr}</strong>
                      </div>
                      <div>
                        <small>{currentLot.stat1Lbl || 'PP'}</small>
                        <strong>{currentLot.stat1 || currentLot.pp}</strong>
                      </div>
                      <div>
                        <small>{currentLot.stat2Lbl || 'DEATH'}</small>
                        <strong>{currentLot.stat2 || currentLot.death}</strong>
                      </div>
                      <div>
                        <small>BASE</small>
                        <strong>₹{currentLot.base.toFixed(2)}Cr</strong>
                      </div>
                    </div>
                  </div>
                </div>

                <div
                  className="pavilion-bid-box"
                  style={{
                    borderLeft: `5px solid ${
                      room.franchises.find((f) => f.short === room.highestBidder)?.color || '#eab308'
                    }`,
                  }}
                >
                  <small>CURRENT BID · {room.currentBid >= 15 ? '🔥 BIDDING WAR' : room.currentBid >= 8 ? '⚡ HEATING UP' : 'LIVE'}</small>
                  <div className="pavilion-bid-price">₹{room.currentBid.toFixed(2)} Cr</div>
                  <div className="pavilion-bid-holder">
                    Holder: <strong>{room.highestBidder || 'OPENING'}</strong>
                  </div>
                </div>
              </div>
              )}

              {/* 2025 RTM Window */}
              {room.rtmPending && (
                <div className="pavilion-rtm-box">
                  <div className="pavilion-rtm-head">
                    <ShieldAlert size={15} />
                    <strong>2025 IPL RIGHT TO MATCH (RTM) DUEL</strong>
                  </div>
                  <p>
                    {room.rtmPending.stage === 'ask_prev'
                      ? `${room.rtmPending.winningShort} won ${room.rtmPending.lot.name} at ₹${room.rtmPending.price.toFixed(2)} Cr. ${room.rtmPending.prevShort} can use an RTM card!`
                      : `${room.rtmPending.prevShort} triggered RTM! As winning bidder (${room.rtmPending.winningShort}), enter one final counter-raise above ₹${room.rtmPending.price.toFixed(2)} Cr or let them claim him.`}
                  </p>
                  <div className="pavilion-rtm-actions">
                    {room.rtmPending.stage === 'ask_prev' && myFranchise?.short === room.rtmPending.prevShort && (
                      <>
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() => socketRef.current?.emit('auction:rtm', { roomCode: room.roomCode, useRtm: true })}
                        >
                          Trigger RTM Card (₹{room.rtmPending.price.toFixed(2)} Cr)
                        </button>
                        <button
                          type="button"
                          className="btn-mini"
                          onClick={() => socketRef.current?.emit('auction:rtm', { roomCode: room.roomCode, useRtm: false })}
                        >
                          Decline RTM
                        </button>
                      </>
                    )}
                    {room.rtmPending.stage === 'final_raise' && myFranchise?.short === room.rtmPending.winningShort && (
                      <>
                        <input
                          type="number"
                          step="0.5"
                          placeholder={`>${room.rtmPending.price}`}
                          value={rtmRaiseInput}
                          onChange={(e) => setRtmRaiseInput(e.target.value)}
                          className="pavilion-small-input"
                        />
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() =>
                            socketRef.current?.emit('auction:rtm', {
                              roomCode: room.roomCode,
                              finalRaiseAmount: Number(rtmRaiseInput) || room.rtmPending!.price + 1,
                            })
                          }
                        >
                          Submit Final Hike
                        </button>
                        <button
                          type="button"
                          className="btn-mini"
                          onClick={() =>
                            socketRef.current?.emit('auction:rtm', {
                              roomCode: room.roomCode,
                              finalRaiseAmount: 0,
                            })
                          }
                        >
                          Let {room.rtmPending.prevShort} Take
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Bidding Buttons (Cohesive Dark Editorial Luxury) */}
              {!room.rtmPending && claimedFranchise && myFranchise && (
                <div className="pavilion-controls">
                  <div className="pavilion-bid-btns">
                    <button
                      type="button"
                      className="btn-primary pavilion-paddle-btn"
                      style={{ background: myFranchise.color, borderColor: '#ffffff' }}
                      disabled={room.highestBidder === myFranchise.short || myFranchise.purse < nextBidAmt}
                      onClick={() =>
                        socketRef.current?.emit('auction:bid', {
                          roomCode: room.roomCode,
                          franchiseShort: myFranchise.short,
                          jump: false,
                          incrementCr: bidIncrement,
                        })
                      }
                    >
                      <Gavel size={15} />
                      <span>
                        {myFranchise.short} Bid ₹{nextBidAmt.toFixed(2)} Cr
                      </span>
                    </button>

                    <button
                      type="button"
                      className="btn-mini"
                      disabled={room.highestBidder === myFranchise.short || myFranchise.purse < jumpBidAmt}
                      onClick={() =>
                        socketRef.current?.emit('auction:bid', {
                          roomCode: room.roomCode,
                          franchiseShort: myFranchise.short,
                          jump: true,
                        })
                      }
                    >
                      <Zap size={14} />
                      <span>Jump ₹{jumpBidAmt.toFixed(2)} Cr</span>
                    </button>

                    {room.allowMindGames && !myFranchise.freezeUsed && (
                      <button
                        type="button"
                        className="btn-mini"
                        title="Freeze all rival paddles for 4.5 seconds (1x Wildcard)"
                        onClick={() =>
                          socketRef.current?.emit('auction:freeze', {
                            roomCode: room.roomCode,
                            franchiseShort: myFranchise.short,
                          })
                        }
                      >
                        <Snowflake size={14} />
                        <span>Freeze Rivals (1x)</span>
                      </button>
                    )}

                    {room.allowMindGames && !myFranchise.sealedBidUsed && (
                      <div className="pavilion-sealed-wrap">
                        <input
                          type="number"
                          step="0.5"
                          placeholder="Blind ₹Cr"
                          value={sealedAmount}
                          onChange={(e) => setSealedAmount(e.target.value)}
                          className="pavilion-small-input"
                        />
                        <button
                          type="button"
                          className="btn-mini"
                          onClick={() => {
                            socketRef.current?.emit('auction:sealed', {
                              roomCode: room.roomCode,
                              franchiseShort: myFranchise.short,
                              amount: Number(sealedAmount),
                            });
                            setSealedAmount('');
                          }}
                        >
                          <Lock size={13} />
                          <span>Sealed Bid (1x)</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Tactile Bid Increment Step Chips */}
                  <div className="pavilion-inc-row">
                    <span className="pavilion-field-label">Bid Step:</span>
                    {[
                      { val: null, label: 'Auto (IPL)' },
                      { val: 0.2, label: '+₹20L' },
                      { val: 0.5, label: '+₹50L' },
                      { val: 1.0, label: '+₹1.00 Cr' },
                      { val: 2.0, label: '+₹2.00 Cr' },
                    ].map((opt) => (
                      <button
                        key={String(opt.val)}
                        type="button"
                        className={`pavilion-inc-chip ${bidIncrement === opt.val ? 'pavilion-inc-active' : ''}`}
                        onClick={() => setBidIncrement(opt.val)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {/* Reactions & Flow Controls */}
                  <div className="pavilion-sub-controls">
                    <div className="pavilion-reactions">
                      {['PANIC BUY', 'STEAL', 'PURSE TRAP'].map((label) => (
                        <button
                          key={label}
                          type="button"
                          className="pavilion-react-btn"
                          onClick={() =>
                            socketRef.current?.emit('auction:reaction', {
                              roomCode: room.roomCode,
                              senderName: playerName,
                              franchiseShort: myFranchise.short,
                              badge: label,
                            })
                          }
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    {isHost ? (
                      <div className="pavilion-flow-btns">
                        <button
                          type="button"
                          className="btn-mini"
                          onClick={() => socketRef.current?.emit('auction:pass', { roomCode: room.roomCode, clientId })}
                        >
                          Pass / Hammer Now
                        </button>
                        <button
                          type="button"
                          className="btn-mini"
                          onClick={() => socketRef.current?.emit('auction:pause', { roomCode: room.roomCode, clientId })}
                        >
                          {room.paused ? <Play size={13} /> : <Pause size={13} />}
                          <span>{room.paused ? 'Resume' : 'Pause'}</span>
                        </button>
                        <button
                          type="button"
                          className="btn-mini"
                          onClick={() =>
                            socketRef.current?.emit('auction:autocomplete', { roomCode: room.roomCode, clientId })
                          }
                        >
                          Fast-Finish to Squads →
                        </button>
                      </div>
                    ) : (
                      <span className="pavilion-pill">Creator ({room.hostName || 'Host'}) controls clock</span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Live Bid History */}
            <div className="pavilion-card">
              <div className="pavilion-card-head">
                <h3>Live Bid History</h3>
                <span className="pavilion-muted">Real-Time Floor Feed</span>
              </div>
              <div className="pavilion-event-log">
                {events.map((ev, i) => (
                  <div key={`${ev.createdAt}-${i}`} className={`pavilion-event-row ${i === 0 ? 'pavilion-event-latest' : ''}`}>
                    <span>{ev.message}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sidebar: Clickable Purses & Live Friend Squad Inspector */}
          <aside className="pavilion-col-side">
            <div className="pavilion-card">
              <div className="pavilion-card-head">
                <h3>Franchise Purses &amp; RTM</h3>
                <span className="pavilion-pill">CLICK TEAM TO INSPECT</span>
              </div>
              <div className="pavilion-standings-list">
                {room.franchises.map((f) => {
                  const isSelected = (inspectedTeam || myFranchise?.short) === f.short;
                  return (
                    <button
                      type="button"
                      key={f.short}
                      onClick={() => setInspectedTeam(f.short)}
                      className={`pavilion-standing-row pavilion-standing-row-btn ${isSelected ? 'pavilion-ret-active' : ''}`}
                      style={
                        isSelected
                          ? { backgroundColor: `${f.color}cc`, borderLeft: `5px solid ${f.color}`, borderColor: '#ffffff' }
                          : { borderLeft: `5px solid ${f.color}` }
                      }
                    >
                      <div>
                        <strong>
                          <span className="pavilion-dot" style={{ background: f.color, marginRight: 6 }} />
                          {f.short}
                        </strong>{' '}
                        <small>({f.ownerName})</small>
                        <div className="pavilion-muted">
                          {f.squad.length} pl · {f.squad.filter((p) => p.nat === 'OS').length} OS · {f.rtmLeft} RTM
                        </div>
                      </div>
                      <strong className="mono-accent">₹{f.purse.toFixed(2)}Cr</strong>
                    </button>
                  );
                })}
              </div>
            </div>

            {(() => {
              const inspected = room.franchises.find((f) => f.short === (inspectedTeam || myFranchise?.short)) || myFranchise;
              if (!inspected) return null;
              return (
                <div className="pavilion-card">
                  <div className="pavilion-card-head">
                    <div>
                      <span className="section-index">LIVE DRAFTED ROSTER ({inspected.ownerName})</span>
                      <h3>{inspected.short} Acquired Players</h3>
                    </div>
                    <span className="pavilion-pill">{inspected.squad.length}/25</span>
                  </div>
                  <div className="pavilion-squad-scroll">
                    {inspected.squad.length === 0 ? (
                      <div className="pavilion-empty">No players signed by {inspected.short} yet.</div>
                    ) : (
                      inspected.squad.map((p) => (
                        <div key={p.id} className="pavilion-squad-row">
                          <span className="pavilion-player-inline">
                            <PlayerPortraitCard name={p.name} role={p.role} nat={p.nat} team={inspected.short} ovr={p.ovr} size="sm" />
                            <span>
                              <strong>{p.name}</strong> <small>({p.role}{p.nat === 'OS' ? ' ✈' : ''})</small>
                            </span>
                          </span>
                          <strong>₹{(p.price || 0).toFixed(2)}Cr</strong>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })()}

            <div className="pavilion-card">
              <div className="pavilion-card-head">
                <h3>Next Up on Block</h3>
                <span className="pavilion-pill">{Math.max(0, room.lots.length - room.lotIndex - 1)} left</span>
              </div>
              <div className="pavilion-squad-scroll">
                {room.lots.slice(room.lotIndex + 1, room.lotIndex + 6).map((up) => (
                  <div key={up.id} className="pavilion-squad-row">
                    <span>
                      <strong>{up.name}</strong> <small>({up.role} · {up.nat})</small>
                    </span>
                    <small>Base ₹{up.base.toFixed(2)}Cr</small>
                  </div>
                ))}
              </div>
            </div>

            {/* Side-by-Side Team Banter & GIF Comms (Auto-purges after 5 messages) */}
            <div className="pavilion-card pavilion-banter-card">
              <div className="pavilion-card-head">
                <div className="pavilion-live-tag">
                  <MessageSquare size={13} />
                  <h3>Squad Banter &amp; GIFs</h3>
                </div>
                <span className="pavilion-pill">MAX 5 · AUTO-PURGE</span>
              </div>

              <div className="pavilion-banter-controls">
                <select
                  aria-label="Target team"
                  value={banterTarget}
                  onChange={(e) => setBanterTarget(e.target.value)}
                  className="pavilion-banter-target"
                >
                  <option value="ALL">@ALL</option>
                  {room.franchises
                    .filter((f) => f.short !== myFranchise?.short)
                    .map((f) => (
                      <option key={f.short} value={f.short}>
                        @{f.short}
                      </option>
                    ))}
                </select>
                <div className="pavilion-quick-chips">
                  {[
                    { text: 'Thanks! Respect 🤝', short: '🤝 Thanks' },
                    { text: 'Overpaid! Purse burned 😂', short: '💸 Overpaid' },
                    { text: 'Sniped right under your nose! 🎯', short: '🎯 Sniped' },
                  ].map((q) => (
                    <button
                      key={q.short}
                      type="button"
                      className="pavilion-react-btn"
                      onClick={() => sendBanter(q.text)}
                    >
                      {q.short}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`pavilion-react-btn ${showGifDrawer ? 'pavilion-btn-active' : ''}`}
                    onClick={() => setShowGifDrawer((v) => !v)}
                  >
                    <Smile size={11} /> GIF
                  </button>
                </div>
              </div>

              {showGifDrawer && (
                <div className="pavilion-gif-grid">
                  {BANTER_GIFS.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      className="pavilion-gif-tile"
                      onClick={() => sendBanter(g.caption, g.id)}
                    >
                      <span className={`pavilion-gif-emoji ${g.animClass}`}>{g.emoji}</span>
                      <strong>{g.label}</strong>
                    </button>
                  ))}
                </div>
              )}

              <form
                className="pavilion-banter-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  sendBanter();
                }}
              >
                <input
                  value={banterText}
                  onChange={(e) => setBanterText(e.target.value)}
                  maxLength={140}
                  placeholder="Tease or thank rival squads..."
                />
                <button type="submit" className="btn-mini">
                  <Send size={12} />
                </button>
              </form>

              <div className="pavilion-banter-feed">
                {banter.length === 0 ? (
                  <div className="pavilion-empty">Drop a taunt, thanks, or animated GIF (keeps last 5 only).</div>
                ) : (
                  banter.slice(0, 5).map((m, idx) => {
                    const gifMeta = BANTER_GIFS.find((g) => g.id === m.gifId);
                    return (
                      <div key={m.id || idx} className={`pavilion-banter-msg ${idx === 0 ? 'pavilion-event-latest' : ''}`}>
                        <div className="pavilion-banter-msg-head">
                          <strong>
                            {m.senderShort} → @{m.targetShort}
                          </strong>
                          <small>{m.senderName}</small>
                        </div>
                        {gifMeta && (
                          <div className="pavilion-banter-gif-pill">
                            <span className={`pavilion-gif-emoji ${gifMeta.animClass}`}>{gifMeta.emoji}</span>
                            <span>{gifMeta.label}</span>
                          </div>
                        )}
                        {m.text && <p>{m.text}</p>}
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Side-by-Side Live IPL News During Auction */}
            <div className="pavilion-card">
              <div className="pavilion-card-head">
                <h3>Live IPL News</h3>
                <button type="button" className="btn-mini" onClick={() => loadIplNews(true)} disabled={newsRefreshing}>
                  <RefreshCw size={11} className={newsRefreshing ? 'spin-slow' : ''} />
                </button>
              </div>
              <div className="pavilion-news-list">
                {(iplNews?.articles || []).slice(0, 4).map((art) => (
                  <a key={art.id} href={art.link} target="_blank" rel="noreferrer" className="pavilion-news-card">
                    <div className="pavilion-news-card-top">
                      <span className="pavilion-news-src">{art.source}</span>
                      <ExternalLink size={11} />
                    </div>
                    <strong>{art.title}</strong>
                  </a>
                ))}
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* ==================== VIEW 3: POST-AUCTION ARENA ==================== */}
      {room && room.status === 'post_auction' && myFranchise && (
        <div className="pavilion-arena">
          {/* OFFICIAL DYNAMIC TEAM POSITION RANKINGS (#1st, #2nd, #3rd...) */}
          <div className="pavilion-card pavilion-rankings-hero">
            <div className="pavilion-card-head">
              <div>
                <span className="section-index">AUTONOMOUS ICC &amp; REAL-LIFE FORM EVALUATION (AUTO-UPDATES LIVE)</span>
                <h3>
                  Final Franchise Position Leaderboard (
                  {room.franchises.length === 1 ? '#1st' : `#1 – #${room.franchises.length}`})
                </h3>
                <small className="pavilion-muted">
                  Multi-factor analytics rank squads continuously from live ICC rankings, real-world form, phase balance &amp; bench depth. Per-player points stay classified.
                </small>
              </div>
              <div className="pavilion-top-controls">
                <span className="pavilion-pill pavilion-pill-live">● AUTO-SYNC EVERY 2M</span>
                <button type="button" className="btn-mini" onClick={handleRerankTeams} disabled={reranking} title="Instant Manual Check">
                  <RefreshCw size={12} className={reranking ? 'spin-slow' : ''} />
                  <span>{reranking ? 'Syncing...' : 'Sync Now'}</span>
                </button>
              </div>
            </div>

            <div className="pavilion-bento-rank-grid">
              {(room.teamRankings || []).map((tr) => {
                const isSelected = (inspectedTeam || room.teamRankings?.[0]?.short || myFranchise.short) === tr.short;
                return (
                  <button
                    type="button"
                    key={tr.short}
                    onClick={() => {
                      setInspectedTeam(tr.short);
                      setArenaTab('squads');
                    }}
                    className={`pavilion-rank-card pavilion-rank-card-btn ${tr.position === 1 ? 'pavilion-rank-first' : ''} ${isSelected ? 'pavilion-ret-active' : ''}`}
                    style={{
                      borderLeft: `5px solid ${tr.color}`,
                      ...(isSelected ? { backgroundColor: `${tr.color}c4`, borderColor: '#ffffff' } : {}),
                    }}
                    title={`Click to view ${tr.short} (${tr.ownerName}) complete squad & analysis`}
                  >
                    <div className="pavilion-rank-top">
                      <span className="pavilion-rank-pos">#{tr.position} · {tr.positionLabel}</span>
                      <span className="pavilion-pill">{tr.tierBadge}</span>
                    </div>
                    <div className="pavilion-rank-mid">
                      <span className="pavilion-dot" style={{ background: tr.color }} />
                      <strong>{tr.short}</strong>
                      <small>({tr.ownerName})</small>
                      <strong className="mono-accent pavilion-rank-pts">{tr.teamScore} PTS</strong>
                    </div>
                    <div className="pavilion-ret-sub">
                      <span>{tr.verdict}</span>
                      <span>View {tr.squadSize} Players →</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pavilion-arena-tabs">
            {[
              { id: 'squads', label: '1. All Teams & Friend Squads' },
              { id: 'xi', label: '2. My Playing XI & Impact Sub' },
              { id: 'dna', label: '3. Squad Balance & Scouting' },
              { id: 'trade', label: '4. Friend Trade Desk' },
              { id: 'season', label: '5. Venue Season & Playoffs' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                className={`pavilion-tab-btn ${arenaTab === t.id ? 'pavilion-tab-active' : ''}`}
                onClick={() => setArenaTab(t.id as typeof arenaTab)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* 1. ALL TEAMS & FRIEND SQUADS INSPECTOR */}
          {arenaTab === 'squads' && (() => {
            const activeShort = inspectedTeam || room.teamRankings?.[0]?.short || myFranchise.short;
            const targetFranchise = room.franchises.find((f) => f.short === activeShort) || myFranchise;
            const targetDna = room.dnaByTeam[targetFranchise.short];
            const targetRank = room.teamRankings?.find((r) => r.short === targetFranchise.short);
            return (
              <div className="pavilion-season-wrap">
                <div className="pavilion-card">
                  <div className="pavilion-card-head">
                    <div>
                      <span className="section-index">SELECT ANY FRIEND OR FRANCHISE TO INSPECT PLAYERS</span>
                      <h3>
                        {targetFranchise.name} ({targetFranchise.ownerName}) — {targetRank ? `${targetRank.positionLabel} · ${targetRank.teamScore} PTS` : `GRADE ${targetDna?.grade}`}
                      </h3>
                    </div>
                    <span className="pavilion-pill">
                      {targetFranchise.squad.length} Players · ₹{targetFranchise.purse.toFixed(2)} Cr Left · Grade {targetDna?.grade}
                    </span>
                  </div>

                  <div className="pavilion-chip-grid">
                    {room.franchises.map((f) => {
                      const isTabSel = targetFranchise.short === f.short;
                      return (
                        <button
                          key={f.short}
                          type="button"
                          className={`pavilion-chip ${isTabSel ? 'pavilion-chip-active' : ''}`}
                          style={
                            isTabSel
                              ? { backgroundColor: f.color, borderColor: '#ffffff' }
                              : { borderLeft: `4px solid ${f.color}` }
                          }
                          onClick={() => setInspectedTeam(f.short)}
                        >
                          <span className="pavilion-dot" style={{ background: f.color }} />
                          <span>{f.short} ({f.squad.length})</span>
                        </button>
                      );
                    })}
                  </div>

                  {targetDna && (
                    <div className="pavilion-roast-box">
                      <strong>Tactical Verdict ({targetDna.overall} OVR · Grade {targetDna.grade}):</strong> {targetDna.roast}
                    </div>
                  )}

                  <div className="pavilion-squad-inspector-grid">
                    {targetFranchise.squad.map((p) => {
                      const inXI = targetFranchise.xiIds.includes(p.id);
                      const isCap = targetFranchise.captainId === p.id;
                      const isImp = targetFranchise.impactId === p.id;
                      return (
                        <div
                          key={p.id}
                          className={`pavilion-xi-row ${inXI ? 'pavilion-ret-active' : ''}`}
                          style={
                            inXI
                              ? { backgroundColor: `${targetFranchise.color}bb`, borderLeft: `5px solid ${targetFranchise.color}` }
                              : { borderLeft: `4px solid ${targetFranchise.color}88` }
                          }
                        >
                          <div className="pavilion-player-inline">
                            <PlayerPortraitCard name={p.name} role={p.role} nat={p.nat} team={targetFranchise.short} ovr={p.ovr} size="sm" />
                            <div>
                              <strong>{p.name}</strong>
                              <div className="pavilion-ret-sub">
                                <span>{p.role} · {p.nat} · OVR {p.ovr}</span>
                                <strong>₹{(p.price || 0).toFixed(2)}Cr</strong>
                              </div>
                              <div className="pavilion-badges" style={{ marginTop: 4 }}>
                                {inXI && <span className="pavilion-pill">PLAYING XI</span>}
                                {isCap && <span className="pavilion-pill">CAPTAIN</span>}
                                {isImp && <span className="pavilion-pill">IMPACT SUB</span>}
                                {p.retained && <span className="pavilion-pill">RETAINED</span>}
                                {p.rtm && <span className="pavilion-pill">RTM</span>}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* 2. PLAYING XI BUILDER */}
          {arenaTab === 'xi' && (
            <div className="pavilion-grid-2">
              <div className="pavilion-card">
                <div className="pavilion-card-head">
                  <div>
                    <h3>{myFranchise.name} Squad Pool</h3>
                    <small>Select 11 starters (max 4 Overseas) + 1 Impact Sub + Captain</small>
                  </div>
                  <span className="pavilion-pill">
                    {myFranchise.xiIds.length}/11 XI ·{' '}
                    {myFranchise.xiIds.filter((id) => myFranchise.squad.find((p) => p.id === id)?.nat === 'OS').length}/4 OS
                  </span>
                </div>
                <div className="pavilion-squad-scroll">
                  {myFranchise.squad.map((p) => {
                    const inXI = myFranchise.xiIds.includes(p.id);
                    const isCap = myFranchise.captainId === p.id;
                    const isImp = myFranchise.impactId === p.id;
                    return (
                      <div
                        key={p.id}
                        className={`pavilion-xi-row ${inXI ? 'pavilion-ret-active' : ''}`}
                        style={
                          inXI
                            ? { backgroundColor: `${myFranchise.color}bb`, borderLeft: `5px solid ${myFranchise.color}` }
                            : { borderLeft: `4px solid ${myFranchise.color}88` }
                        }
                      >
                        <div className="pavilion-player-inline">
                          <PlayerPortraitCard name={p.name} role={p.role} nat={p.nat} team={myFranchise.short} ovr={p.ovr} size="sm" />
                          <div>
                            <strong>{p.name}</strong>{' '}
                            <small>
                              {p.role} · {p.nat} · OVR {p.ovr} · ₹{(p.price || 0).toFixed(1)}Cr
                            </small>
                          </div>
                        </div>
                        <div className="pavilion-xi-actions">
                          <button
                            type="button"
                            className={`btn-mini ${inXI ? 'pavilion-btn-active' : ''}`}
                            onClick={() => {
                              const nextXI = inXI
                                ? myFranchise.xiIds.filter((id) => id !== p.id)
                                : [...myFranchise.xiIds, p.id];
                              socketRef.current?.emit('auction:lineup', {
                                roomCode: room.roomCode,
                                franchiseShort: myFranchise.short,
                                xiIds: nextXI,
                                impactId: myFranchise.impactId,
                                captainId: myFranchise.captainId,
                              });
                            }}
                          >
                            {inXI ? 'In XI ✓' : '+ XI'}
                          </button>
                          {inXI && (
                            <button
                              type="button"
                              className={`btn-mini ${isCap ? 'pavilion-btn-active' : ''}`}
                              onClick={() =>
                                socketRef.current?.emit('auction:lineup', {
                                  roomCode: room.roomCode,
                                  franchiseShort: myFranchise.short,
                                  xiIds: myFranchise.xiIds,
                                  impactId: myFranchise.impactId,
                                  captainId: p.id,
                                })
                              }
                            >
                              C
                            </button>
                          )}
                          {!inXI && (
                            <button
                              type="button"
                              className={`btn-mini ${isImp ? 'pavilion-btn-active' : ''}`}
                              onClick={() =>
                                socketRef.current?.emit('auction:lineup', {
                                  roomCode: room.roomCode,
                                  franchiseShort: myFranchise.short,
                                  xiIds: myFranchise.xiIds,
                                  impactId: isImp ? null : p.id,
                                  captainId: myFranchise.captainId,
                                })
                              }
                            >
                              IMP
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pavilion-card">
                <h3>Locked Matchday XI Card</h3>
                <div className="pavilion-squad-scroll">
                  {myFranchise.xiIds.map((id, idx) => {
                    const p = myFranchise.squad.find((x) => x.id === id);
                    if (!p) return null;
                    return (
                      <div key={id} className="pavilion-squad-row">
                        <span>
                          <small>{String(idx + 1).padStart(2, '0')}.</small> <strong>{p.name}</strong>{' '}
                          {myFranchise.captainId === id && <span className="mono-accent">(C)</span>}
                        </span>
                        <small>
                          {p.role} · OVR {p.ovr}
                        </small>
                      </div>
                    );
                  })}
                  {myFranchise.impactId && (
                    <div className="pavilion-squad-row pavilion-ret-active">
                      <span>
                        <strong className="mono-accent">IMP:</strong>{' '}
                        {myFranchise.squad.find((x) => x.id === myFranchise.impactId)?.name}
                      </span>
                      <small>Impact Sub</small>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 2. SQUAD DNA & AI ROAST */}
          {arenaTab === 'dna' && (
            <div className="pavilion-grid-2">
              <div className="pavilion-card">
                <div className="pavilion-card-head">
                  <div>
                    <span className="section-index">FRANCHISE SCOUTING REPORT</span>
                    <h3>
                      {myFranchise.name} ({room.dnaByTeam[myFranchise.short]?.overall} OVR)
                    </h3>
                  </div>
                  <div className="pavilion-grade-badge">{room.dnaByTeam[myFranchise.short]?.grade}</div>
                </div>
                <p className="pavilion-roast-box">{room.dnaByTeam[myFranchise.short]?.roast}</p>
                <div className="pavilion-dna-bars">
                  {room.dnaByTeam[myFranchise.short]?.bars.map((b) => (
                    <div key={b.label} className="pavilion-dna-item">
                      <div className="pavilion-ret-top">
                        <span>{b.label}</span>
                        <strong>{b.val}/100</strong>
                      </div>
                      <div className="pavilion-progress-track">
                        <div className="pavilion-progress-fill" style={{ width: `${b.val}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pavilion-card">
                <h3>League Power Rankings</h3>
                <div className="pavilion-standings-list">
                  {room.franchises
                    .slice()
                    .sort((a, b) => (room.dnaByTeam[b.short]?.overall || 0) - (room.dnaByTeam[a.short]?.overall || 0))
                    .map((f, i) => (
                      <div key={f.short} className="pavilion-standing-row">
                        <span>
                          <strong>
                            #{i + 1} {f.short}
                          </strong>{' '}
                          <small>
                            ({f.squad.length} players · ₹{f.purse.toFixed(1)}Cr left)
                          </small>
                        </span>
                        <strong className="mono-accent">
                          GRADE {room.dnaByTeam[f.short]?.grade} ({room.dnaByTeam[f.short]?.overall})
                        </strong>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. TRADE DESK */}
          {arenaTab === 'trade' && (
            <div className="pavilion-grid-2">
              <div className="pavilion-card">
                <h3>Propose Player + Cash Trade</h3>
                <div className="pavilion-form-col">
                  <label>
                    <span>Your Player to Offer</span>
                    <select value={tradeMyPlayer} onChange={(e) => setTradeMyPlayer(e.target.value)}>
                      {myFranchise.squad.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.role} · OVR {p.ovr})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Target Franchise</span>
                    <select value={tradeTargetTeam} onChange={(e) => setTradeTargetTeam(e.target.value)}>
                      {room.franchises
                        .filter((f) => f.short !== myFranchise.short)
                        .map((f) => (
                          <option key={f.short} value={f.short}>
                            {f.name} ({f.short})
                          </option>
                        ))}
                    </select>
                  </label>
                  <label>
                    <span>Target Player Wanted</span>
                    <select value={tradeTargetPlayer} onChange={(e) => setTradeTargetPlayer(e.target.value)}>
                      {(room.franchises.find((f) => f.short === tradeTargetTeam)?.squad || []).map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.role} · OVR {p.ovr})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Cash Sweetener: ₹{tradeCash.toFixed(1)} Cr</span>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(0, Math.floor(myFranchise.purse))}
                      step={0.5}
                      value={tradeCash}
                      onChange={(e) => setTradeCash(Number(e.target.value))}
                    />
                  </label>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() =>
                      socketRef.current?.emit('auction:trade', {
                        roomCode: room.roomCode,
                        fromShort: myFranchise.short,
                        toShort: tradeTargetTeam,
                        offerPlayerId: tradeMyPlayer,
                        wantPlayerId: tradeTargetPlayer,
                        cashCr: tradeCash,
                      })
                    }
                  >
                    Send Official Trade Proposal
                  </button>
                </div>
              </div>

              <div className="pavilion-card">
                <h3>Completed Trade Wire</h3>
                <div className="pavilion-event-log">
                  {room.trades.length === 0 ? (
                    <div className="pavilion-empty">No trades completed yet.</div>
                  ) : (
                    room.trades.map((tr, i) => (
                      <div key={i} className="pavilion-event-row">
                        {tr}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 4. VENUE-AWARE SEASON & PLAYOFF SIMULATOR */}
          {arenaTab === 'season' && (
            <div className="pavilion-season-wrap">
              <div className="pavilion-card pavilion-season-bar">
                <div>
                  <span className="section-index">SEASON {room.seasonNumber} · VENUE-AWARE SIMULATOR</span>
                  <h3>Wankhede, Chepauk, Chinnaswamy, Eden &amp; Ahmedabad Physics</h3>
                </div>
                <div className="pavilion-top-controls">
                  <button
                    type="button"
                    className="btn-primary"
                    disabled={room.season.finished}
                    onClick={() => socketRef.current?.emit('auction:season', { roomCode: room.roomCode })}
                  >
                    Simulate Next Matchday
                  </button>
                  <button
                    type="button"
                    className="btn-mini"
                    disabled={room.season.finished}
                    onClick={() =>
                      socketRef.current?.emit('auction:season', { roomCode: room.roomCode, fastForward: true })
                    }
                  >
                    <Trophy size={13} />
                    <span>Fast-Forward to Final</span>
                  </button>
                  {room.season.finished && (
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => socketRef.current?.emit('auction:dynasty', { roomCode: room.roomCode })}
                    >
                      <Flame size={14} />
                      <span>Start Season {room.seasonNumber + 1} Mini-Auction</span>
                    </button>
                  )}
                </div>
              </div>

              {room.season.finished && room.season.champion && (
                <>
                  <div className="pavilion-champion-banner">
                    <Trophy size={18} />
                    <strong>
                      Season {room.seasonNumber} Champion: {room.season.champion}!
                    </strong>
                  </div>
                  {stage3dEnabled && (() => {
                    const champObj = room.franchises.find((f) => f.short === room.season.champion);
                    return (
                      <Suspense fallback={null}>
                        <PlayCanvasArena
                          mode="champion"
                          height={170}
                          teamColor={champObj?.color || '#fbbf24'}
                          teamShort={room.season.champion}
                          lotTitle={`Season ${room.seasonNumber} Champion`}
                          gavelStatus="🏆 CHAMPION TROPHY STAGE"
                          pulseKey={room.seasonNumber}
                        />
                      </Suspense>
                    );
                  })()}
                </>
              )}

              <div className="pavilion-grid-2">
                <div className="pavilion-card">
                  <h3>Points Table &amp; Net Run Rate</h3>
                  <div className="pavilion-table-wrap">
                    <table className="pavilion-table">
                      <thead>
                        <tr>
                          <th>Team</th>
                          <th>P</th>
                          <th>W</th>
                          <th>L</th>
                          <th>NRR</th>
                          <th>PTS</th>
                        </tr>
                      </thead>
                      <tbody>
                        {room.franchises
                          .slice()
                          .sort((a, b) => b.pts - a.pts || b.nrr - a.nrr)
                          .map((f, i) => {
                            const qSpots = room.franchises.length <= 2 ? 2 : room.franchises.length === 3 ? 3 : 4;
                            return (
                            <tr key={f.short} className={f.short === myFranchise.short ? 'pavilion-row-me' : ''}>
                              <td>
                                {i + 1}. {f.short} {i < qSpots ? 'Q' : ''}
                              </td>
                              <td>{f.w + f.l}</td>
                              <td>{f.w}</td>
                              <td>{f.l}</td>
                              <td>
                                {f.nrr >= 0 ? '+' : ''}
                                {f.nrr.toFixed(3)}
                              </td>
                              <td>{f.pts}</td>
                            </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="pavilion-card">
                  <div className="pavilion-card-head">
                    <h3>Matchday Results &amp; Season Awards</h3>
                    <Award size={15} />
                  </div>
                  {(() => {
                    const stats = Object.values(room.season.playerStats || {});
                    const orange = stats.slice().sort((a, b) => b.runs - a.runs)[0];
                    const purple = stats.slice().sort((a, b) => b.wkts - a.wkts)[0];
                    const steal = stats
                      .slice()
                      .sort((a, b) => b.pts / Math.max(0.3, b.price) - a.pts / Math.max(0.3, a.price))[0];
                    return (
                      <div className="pavilion-awards-grid">
                        <div>
                          <small>ORANGE CAP</small>
                          <strong>{orange ? `${orange.name} (${orange.runs})` : '—'}</strong>
                        </div>
                        <div>
                          <small>PURPLE CAP</small>
                          <strong>{purple ? `${purple.name} (${purple.wkts}w)` : '—'}</strong>
                        </div>
                        <div>
                          <small>VALUE STEAL</small>
                          <strong>{steal ? `${steal.name} (₹${steal.price.toFixed(1)}Cr)` : '—'}</strong>
                        </div>
                      </div>
                    );
                  })()}
                  <div className="pavilion-event-log">
                    {(room.season.logs || []).map((log, i) => (
                      <div key={i} className="pavilion-event-row">
                        {log}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
};
