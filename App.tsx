import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  AppConfig,
  applyAction,
  BotProfile,
  chooseBotAction,
  createDefaultAppConfig,
  createDefaultDailyPuzzles,
  createInitialGameState,
  DailyPuzzle,
  DEFAULT_BOTS,
  DEFAULT_SHOP_ITEMS,
  GameAction,
  getDailyDateKey,
  LeaderboardPeriod,
  PlayerIndex,
  PublicRoomListing,
  ShopItem,
  TIME_CONTROLS,
} from '@orbclash/shared';
import { GoogleSignInModal } from './src/components/GoogleSignInModal';
import {
  BotIcon,
  FriendsIcon,
  HomeIcon,
  TrophyIcon,
  UserIcon,
} from './src/components/Icons';
import { ScreenContainer, useSafePadding } from './src/components/ScreenContainer';
import { BotsTab } from './src/screens/BotsTab';
import { DailyPuzzlesScreen } from './src/screens/DailyPuzzlesScreen';
import { FriendsTab } from './src/screens/FriendsTab';
import { GameScreen, MobileActiveMatch } from './src/screens/GameScreen';
import { LeaderboardTab } from './src/screens/LeaderboardTab';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { PlayTab } from './src/screens/PlayTab';
import { ProfileTab } from './src/screens/ProfileTab';
import { ShopModal } from './src/screens/ShopModal';
import { ThemeStudioModal } from './src/screens/ThemeStudioModal';
import { WelcomeAuthScreen } from './src/screens/WelcomeAuthScreen';
import {
  FriendRecord,
  getMobileSocket,
  mobileApi,
  MobileUser,
  RatingHistoryItem,
  RecentMatchItem,
} from './src/services/api';
import {
  AppColorMode,
  AppThemeContext,
  buildThemeTokens,
  getBoardThemeById,
  getCardThemeById,
  PALETTE,
} from './src/theme';

type MainTab = 'play' | 'bots' | 'friends' | 'leaderboard' | 'profile';
type AuthEntryMode = 'guest' | 'google' | null;

const KEY_ENTRY_MODE = 'orbclash_mobile_entry_mode';
const KEY_ONBOARDED = 'orbclash_mobile_onboarded';
const KEY_GUEST = 'orbclash_mobile_guest';
const KEY_TOKEN = 'orbclash_mobile_token';
const KEY_OFFLINE_USER = 'orbclash_mobile_offline_user';
const KEY_COLOR_MODE = 'orbclash_mobile_color_mode';
const KEY_BOARD_THEME = 'orbclash_mobile_board_theme';
const KEY_CARD_THEME = 'orbclash_mobile_card_theme';
const KEY_CUSTOM_BOARD_COLOR = 'orbclash_mobile_custom_board_color';
const KEY_CUSTOM_WALL_COLOR = 'orbclash_mobile_custom_wall_color';
const KEY_DAILY_SOLVES = 'orbclash_mobile_daily_solves';

const FALLBACK_LEADERBOARD: MobileUser[] = [
  { id: 'lb-1', username: 'ALICEONACID', email: null, role: 'USER', rating: 2340, peakRating: 2390, weeklyPoints: 1985, monthlyPoints: 4120, wins: 96, losses: 18, gamesPlayed: 114, coins: 1200, flameSaves: 5, isPremium: true, streak: 14, countryCode: 'US', equippedOrb1: 'orb-classic-blue', equippedOrb2: 'orb-classic-red', equippedWall: 'wall-classic', equippedBoard: 'board-ivory', equippedCard: 'card-ivory', equippedAvatar: 'avatar-default', equippedFrame: 'frame-s1-gold', createdAt: new Date().toISOString() },
  { id: 'lb-2', username: 'Qairy2015', email: null, role: 'USER', rating: 2185, peakRating: 2220, weeklyPoints: 1924, monthlyPoints: 3890, wins: 82, losses: 24, gamesPlayed: 106, coins: 900, flameSaves: 3, isPremium: false, streak: 9, countryCode: 'MY', equippedOrb1: 'orb-classic-blue', equippedOrb2: 'orb-classic-red', equippedWall: 'wall-classic', equippedBoard: 'board-ivory', equippedCard: 'card-ivory', equippedAvatar: 'avatar-default', equippedFrame: 'frame-none', createdAt: new Date().toISOString() },
  { id: 'lb-3', username: 'AgvaanD', email: null, role: 'USER', rating: 1941, peakRating: 1990, weeklyPoints: 1887, monthlyPoints: 3520, wins: 61, losses: 26, gamesPlayed: 87, coins: 740, flameSaves: 3, isPremium: false, streak: 5, countryCode: 'MN', equippedOrb1: 'orb-classic-blue', equippedOrb2: 'orb-classic-red', equippedWall: 'wall-classic', equippedBoard: 'board-ivory', equippedCard: 'card-ivory', equippedAvatar: 'avatar-default', equippedFrame: 'frame-none', createdAt: new Date().toISOString() },
  { id: 'lb-4', username: 'ItsmeVikash', email: null, role: 'USER', rating: 2266, peakRating: 2310, weeklyPoints: 1869, monthlyPoints: 3910, wins: 89, losses: 20, gamesPlayed: 109, coins: 1400, flameSaves: 5, isPremium: true, streak: 11, countryCode: 'IN', equippedOrb1: 'orb-classic-blue', equippedOrb2: 'orb-classic-red', equippedWall: 'wall-classic', equippedBoard: 'board-ivory', equippedCard: 'card-ivory', equippedAvatar: 'avatar-default', equippedFrame: 'frame-diamond', createdAt: new Date().toISOString() },
  { id: 'lb-5', username: 'Mohamad', email: null, role: 'USER', rating: 1388, peakRating: 1440, weeklyPoints: 1843, monthlyPoints: 3340, wins: 49, losses: 31, gamesPlayed: 80, coins: 510, flameSaves: 2, isPremium: false, streak: 3, countryCode: 'EG', equippedOrb1: 'orb-classic-blue', equippedOrb2: 'orb-classic-red', equippedWall: 'wall-classic', equippedBoard: 'board-ivory', equippedCard: 'card-ivory', equippedAvatar: 'avatar-default', equippedFrame: 'frame-none', createdAt: new Date().toISOString() },
  { id: 'lb-6', username: 'Salim', email: null, role: 'USER', rating: 1287, peakRating: 1360, weeklyPoints: 1810, monthlyPoints: 3200, wins: 52, losses: 30, gamesPlayed: 82, coins: 620, flameSaves: 3, isPremium: false, streak: 4, countryCode: 'SA', equippedOrb1: 'orb-classic-blue', equippedOrb2: 'orb-classic-red', equippedWall: 'wall-classic', equippedBoard: 'board-ivory', equippedCard: 'card-ivory', equippedAvatar: 'avatar-default', equippedFrame: 'frame-none', createdAt: new Date().toISOString() },
];

function OrbClashRoot() {
  const safe = useSafePadding();
  const [ready, setReady] = useState(false);
  const [entryMode, setEntryMode] = useState<AuthEntryMode>(null);
  const [onboarded, setOnboarded] = useState(false);
  const [guestName, setGuestName] = useState(
    () => `LunarTactician${Math.floor(10 + Math.random() * 89)}`
  );
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<MobileUser | null>(null);

  const [tab, setTab] = useState<MainTab>('play');
  const [config, setConfig] = useState<AppConfig>(() => createDefaultAppConfig());
  const [onlineCount, setOnlineCount] = useState(1);
  const [serverConnected, setServerConnected] = useState(false);
  const [bots, setBots] = useState<BotProfile[]>(DEFAULT_BOTS);
  const [puzzleDateKey, setPuzzleDateKey] = useState<string>(() => getDailyDateKey());
  const [puzzles, setPuzzles] = useState<DailyPuzzle[]>(() =>
    createDefaultDailyPuzzles(getDailyDateKey())
  );
  const [solvedPuzzleIds, setSolvedPuzzleIds] = useState<string[]>([]);
  const [shopItems, setShopItems] = useState<ShopItem[]>(DEFAULT_SHOP_ITEMS);
  const [ownedIds, setOwnedIds] = useState<string[]>([
    'orb-classic-blue',
    'orb-classic-red',
    'wall-classic',
    'board-ivory',
    'board-wood-oak',
    'card-ivory',
    'card-slate',
    'avatar-default',
    'frame-none',
  ]);
  const [premiumPricing, setPremiumPricing] = useState({
    monthlyPriceInr: 450,
    yearlyPriceInr: 2850,
    monthlyOrbsGrant: 1000,
    monthlyFlameSaves: 5,
  });

  const [colorMode, setColorModeState] = useState<AppColorMode>('light');
  const [boardThemeId, setBoardThemeIdState] = useState<string>('board-ivory');
  const [cardThemeId, setCardThemeIdState] = useState<string>('card-ivory');
  const [customBoardColor, setCustomBoardColorState] = useState<string | null>(null);
  const [customWallColor, setCustomWallColorState] = useState<string | null>(null);

  const [lbPeriod, setLbPeriod] = useState<LeaderboardPeriod>('weekly');
  const [lbPlayers, setLbPlayers] = useState<MobileUser[]>(FALLBACK_LEADERBOARD);
  const [lbSeasonName, setLbSeasonName] = useState('Season 1 · Weekly Sprint');
  const [lbSeasonEndsAt, setLbSeasonEndsAt] = useState<string | undefined>(undefined);
  const [lbPrizePool, setLbPrizePool] = useState(50000);
  const [publicRooms, setPublicRooms] = useState<PublicRoomListing[]>([]);
  const [friends, setFriends] = useState<FriendRecord[]>([]);
  const [ratingHistory, setRatingHistory] = useState<RatingHistoryItem[]>([]);
  const [recentMatches, setRecentMatches] = useState<RecentMatchItem[]>([]);

  const [isSearching, setIsSearching] = useState(false);
  const [queueStatus, setQueueStatus] = useState<{
    queueSize: number;
    neededPlayers: number;
    label: string;
  } | null>(null);
  const [activeMatch, setActiveMatch] = useState<MobileActiveMatch | null>(null);
  const [dailyPuzzlesOpen, setDailyPuzzlesOpen] = useState(false);
  const [themeStudioOpen, setThemeStudioOpen] = useState(false);
  const [incomingEmoji, setIncomingEmoji] = useState<{ username: string; emoji: string } | null>(null);

  const [shopOpen, setShopOpen] = useState(false);
  const [shopInitialTab, setShopInitialTab] = useState<'inventory' | 'shop' | 'premium'>('shop');
  const [googleModalOpen, setGoogleModalOpen] = useState(false);

  const setColorMode = useCallback((mode: AppColorMode) => {
    setColorModeState(mode);
    void AsyncStorage.setItem(KEY_COLOR_MODE, mode);
  }, []);

  const toggleColorMode = useCallback(() => {
    setColorModeState((prev) => {
      const next: AppColorMode = prev === 'dark' ? 'light' : 'dark';
      void AsyncStorage.setItem(KEY_COLOR_MODE, next);
      return next;
    });
  }, []);

  const activeBoardThemeId = user?.equippedBoard ?? boardThemeId;
  const activeCardThemeId = user?.equippedCard ?? cardThemeId;

  const themeCtxValue = useMemo(
    () => ({
      colorMode,
      tokens: buildThemeTokens(colorMode, activeCardThemeId),
      boardTheme: getBoardThemeById(activeBoardThemeId),
      cardTheme: getCardThemeById(activeCardThemeId),
      customBoardColor,
      customWallColor,
      setColorMode,
      toggleColorMode,
    }),
    [
      colorMode,
      activeBoardThemeId,
      activeCardThemeId,
      customBoardColor,
      customWallColor,
      setColorMode,
      toggleColorMode,
    ]
  );

  const tokenRef = useRef(token);
  tokenRef.current = token;
  const lbPeriodRef = useRef(lbPeriod);
  lbPeriodRef.current = lbPeriod;

  const syncRemote = useCallback(async (authToken: string | null) => {
    const today = getDailyDateKey();
    setPuzzleDateKey(today);
    try {
      const [cfgRes, botRes, pzRes, shopRes] = await Promise.all([
        mobileApi.getConfig(),
        mobileApi.getBots(),
        mobileApi.getPuzzles(authToken, today),
        mobileApi.getShop(authToken),
      ]);
      setConfig(cfgRes.config);
      setOnlineCount(cfgRes.stats.onlinePlayers);
      if (botRes.bots.length) setBots(botRes.bots);
      if (pzRes.puzzles.length) {
        setPuzzles(pzRes.puzzles);
        setPuzzleDateKey(pzRes.dateKey || today);
      }
      if (authToken) {
        setSolvedPuzzleIds(pzRes.solvedIds);
      } else {
        const localRaw = await AsyncStorage.getItem(KEY_DAILY_SOLVES);
        if (localRaw) {
          try {
            const parsed = JSON.parse(localRaw) as { date?: string; ids?: string[] };
            setSolvedPuzzleIds(parsed.date === today ? parsed.ids ?? [] : []);
          } catch {
            setSolvedPuzzleIds([]);
          }
        }
      }
      if (shopRes.items.length) setShopItems(shopRes.items);
      setOwnedIds(shopRes.ownedIds);
      setPremiumPricing(shopRes.premium);

      if (authToken) {
        const [me, fr, hist] = await Promise.all([
          mobileApi.getMe(authToken),
          mobileApi.getFriends(authToken),
          mobileApi.getMyHistory(authToken).catch(() => ({ ratingHistory: [], recentMatches: [] })),
        ]);
        setUser(me.user);
        setFriends(fr.friends);
        setRatingHistory(hist.ratingHistory);
        setRecentMatches(hist.recentMatches);
      } else {
        setFriends([]);
        setRatingHistory([]);
        setRecentMatches([]);
      }
    } catch {
      // Offline graceful mode — always rotate local puzzles cleanly to today's date
      setPuzzles(createDefaultDailyPuzzles(today));
    }
  }, []);

  const loadLeaderboard = useCallback(async (period: LeaderboardPeriod) => {
    try {
      const res = await mobileApi.getLeaderboard(period);
      if (res.players.length) setLbPlayers(res.players);
      setLbSeasonName(res.seasonName);
      setLbSeasonEndsAt(res.seasonEndsAt);
      setLbPrizePool(res.prizePoolOrbs);
    } catch {
      // Offline graceful fallback already seeded
    }
  }, []);

  useEffect(() => {
    (async () => {
      const [
        savedMode,
        ob,
        savedGuest,
        savedTok,
        savedOfflineUser,
        savedColorMode,
        savedBoardTheme,
        savedCardTheme,
        savedCustomBoard,
        savedCustomWall,
        savedDailySolves,
      ] = await Promise.all([
        AsyncStorage.getItem(KEY_ENTRY_MODE),
        AsyncStorage.getItem(KEY_ONBOARDED),
        AsyncStorage.getItem(KEY_GUEST),
        AsyncStorage.getItem(KEY_TOKEN),
        AsyncStorage.getItem(KEY_OFFLINE_USER),
        AsyncStorage.getItem(KEY_COLOR_MODE),
        AsyncStorage.getItem(KEY_BOARD_THEME),
        AsyncStorage.getItem(KEY_CARD_THEME),
        AsyncStorage.getItem(KEY_CUSTOM_BOARD_COLOR),
        AsyncStorage.getItem(KEY_CUSTOM_WALL_COLOR),
        AsyncStorage.getItem(KEY_DAILY_SOLVES),
      ]);
      const today = getDailyDateKey();
      setPuzzleDateKey(today);
      setPuzzles(createDefaultDailyPuzzles(today));
      if (savedDailySolves) {
        try {
          const parsed = JSON.parse(savedDailySolves) as { date?: string; ids?: string[] };
          if (parsed.date === today && Array.isArray(parsed.ids)) {
            setSolvedPuzzleIds(parsed.ids);
          }
        } catch {
          // ignore
        }
      }
      if (savedMode === 'guest' || savedMode === 'google') setEntryMode(savedMode);
      if (ob === '1') setOnboarded(true);
      if (savedGuest) setGuestName(savedGuest);
      if (savedTok) setToken(savedTok);
      if (savedColorMode === 'light' || savedColorMode === 'dark') setColorModeState(savedColorMode);
      if (savedBoardTheme) setBoardThemeIdState(savedBoardTheme);
      if (savedCardTheme) setCardThemeIdState(savedCardTheme);
      if (savedCustomBoard) setCustomBoardColorState(savedCustomBoard);
      if (savedCustomWall) setCustomWallColorState(savedCustomWall);
      if (savedOfflineUser) {
        try {
          setUser(JSON.parse(savedOfflineUser) as MobileUser);
        } catch {
          // ignore
        }
      }
      setReady(true);
      await Promise.all([syncRemote(savedTok), loadLeaderboard('weekly')]);
    })();
  }, [syncRemote, loadLeaderboard]);

  useEffect(() => {
    const socket = getMobileSocket();

    socket.on('connect', () => {
      setServerConnected(true);
      void syncRemote(tokenRef.current);
      void loadLeaderboard(lbPeriodRef.current);
    });
    socket.on('disconnect', () => {
      setServerConnected(false);
      setIsSearching(false);
      setQueueStatus(null);
    });
    if (socket.connected) setServerConnected(true);

    socket.on('stats:online', (s) => setOnlineCount(s.onlinePlayers));
    socket.on('rooms:public_updated', (rooms) => setPublicRooms(rooms));
    socket.on('system:config_updated', (cfg) => setConfig(cfg));
    socket.on('system:announcement', (ann) => {
      setConfig((prev) => ({
        ...prev,
        announcementBanner: ann.message,
        announcementActive: ann.active,
      }));
    });
    socket.on('matchmaking:status', (st) => {
      if (!st.queued) return;
      const modeName =
        st.gameMode === 'center_rush'
          ? 'Center King Box'
          : st.gameMode === 'race_mode'
          ? 'Race Mode'
          : 'Classic 1v1';
      const needed = st.neededPlayers ?? 2;
      const tcLabel = st.timeControlId ? TIME_CONTROLS[st.timeControlId]?.label ?? '' : '';
      setQueueStatus({
        queueSize: st.queueSize,
        neededPlayers: needed,
        label: `${modeName} (${needed}P)${tcLabel ? ` · ${tcLabel}` : ''}`,
      });
    });
    socket.on('matchmaking:matched', (payload) => {
      setIsSearching(false);
      setQueueStatus(null);
      setActiveMatch({
        kind: 'online',
        room: payload.room,
        playerIndex: payload.playerIndex,
      });
    });
    socket.on('room:state', (room) => {
      setActiveMatch((prev) =>
        prev && prev.kind === 'online' && prev.room.code === room.code
          ? { ...prev, room }
          : prev
      );
    });
    socket.on('room:force_closed', () => setActiveMatch(null));
    socket.on('game:emoji', (ev) => {
      setIncomingEmoji({ username: ev.username, emoji: ev.emoji });
      setTimeout(() => setIncomingEmoji(null), 2600);
    });

    return () => {
      socket.removeAllListeners();
    };
  }, []);

  useEffect(() => {
    if (!activeMatch || activeMatch.kind !== 'bot') return;
    if (activeMatch.game.winner !== null || activeMatch.game.currentTurn !== 1) return;

    const t = setTimeout(() => {
      setActiveMatch((prev) => {
        if (!prev || prev.kind !== 'bot' || prev.game.winner !== null || prev.game.currentTurn !== 1) {
          return prev;
        }
        const act = chooseBotAction(prev.game, prev.bot.difficulty);
        if (!act) return prev;
        const res = applyAction(prev.game, 1, act);
        return res.ok ? { ...prev, game: res.state } : prev;
      });
    }, 360);

    return () => clearTimeout(t);
  }, [activeMatch]);

  const handleGoogleSignIn = async (email: string, name: string) => {
    try {
      const res = await mobileApi.googleSignIn({
        email,
        name,
        preferredUsername: entryMode === 'guest' ? guestName : name,
      });
      await AsyncStorage.multiSet([
        [KEY_TOKEN, res.token],
        [KEY_ENTRY_MODE, 'google'],
        [KEY_OFFLINE_USER, JSON.stringify(res.user)],
      ]);
      setToken(res.token);
      setUser(res.user);
      setEntryMode('google');
      void syncRemote(res.token);
    } catch {
      // Offline-friendly local Google profile fallback when backend isn't reachable on phone LAN
      const offlineUser: MobileUser = {
        id: `google_${Date.now()}`,
        username: name.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 18) || 'GooglePlayer',
        email,
        role: 'USER',
        rating: 1200,
        peakRating: 1200,
        weeklyPoints: 1000,
        monthlyPoints: 1000,
        wins: 0,
        losses: 0,
        gamesPlayed: 0,
        coins: config.economy.startingCoins,
        flameSaves: config.economy.startingFlameSaves,
        isPremium: false,
        streak: 1,
        countryCode: null,
        equippedOrb1: 'orb-classic-blue',
        equippedOrb2: 'orb-classic-red',
        equippedWall: 'wall-classic',
        equippedBoard: boardThemeId,
        equippedCard: cardThemeId,
        equippedAvatar: 'avatar-default',
        equippedFrame: 'frame-none',
        createdAt: new Date().toISOString(),
      };
      await AsyncStorage.multiSet([
        [KEY_ENTRY_MODE, 'google'],
        [KEY_OFFLINE_USER, JSON.stringify(offlineUser)],
      ]);
      setUser(offlineUser);
      setEntryMode('google');
    }
  };

  const identity = () => ({ username: user?.username ?? guestName, token });

  const handleAction = (action: GameAction) => {
    if (!activeMatch) return;
    if (activeMatch.kind === 'online') {
      getMobileSocket().emit('game:action', { code: activeMatch.room.code, action }, () => {});
      return;
    }
    const res = applyAction(activeMatch.game, activeMatch.game.currentTurn, action);
    if (res.ok) setActiveMatch({ ...activeMatch, game: res.state });
  };

  if (!ready) return null;

  const statusBarStyle = colorMode === 'dark' ? 'light' : 'dark';

  const handleSolvePuzzle = async (puzzleId: string, notation: string) => {
    const today = getDailyDateKey();
    try {
      const res = await mobileApi.solvePuzzle(puzzleId, notation, token, today);
      if (res.solved) {
        setSolvedPuzzleIds((prev) => {
          const next = prev.includes(puzzleId) ? prev : [...prev, puzzleId];
          void AsyncStorage.setItem(KEY_DAILY_SOLVES, JSON.stringify({ date: today, ids: next }));
          return next;
        });
        void syncRemote(token);
      }
      return res;
    } catch {
      const pz = puzzles.find((p) => p.id === puzzleId);
      const ok = Boolean(
        pz?.solutionNotations.some((s) => s.toLowerCase() === notation.toLowerCase())
      );
      if (ok) {
        setSolvedPuzzleIds((prev) => {
          const next = prev.includes(puzzleId) ? prev : [...prev, puzzleId];
          void AsyncStorage.setItem(KEY_DAILY_SOLVES, JSON.stringify({ date: today, ids: next }));
          return next;
        });
      }
      return { solved: ok, rewardCoins: ok ? pz?.rewardCoins ?? 50 : 0 };
    }
  };

  let screenContent: React.ReactNode;

  // 1. Entry Screen: Strictly Continue with Google OR Continue as Guest
  if (!entryMode) {
    screenContent = (
      <>
        <WelcomeAuthScreen
          appName={config.appName}
          onContinueGoogle={() => setGoogleModalOpen(true)}
          onContinueGuest={async () => {
            await AsyncStorage.setItem(KEY_ENTRY_MODE, 'guest');
            setEntryMode('guest');
          }}
        />
      </>
    );
  } else if (!onboarded) {
    // 2. Interactive 4-step Onboarding Tutorial
    screenContent = (
      <OnboardingScreen
        initialUsername={user?.username ?? guestName}
        onComplete={async (name) => {
          setGuestName(name);
          setOnboarded(true);
          await AsyncStorage.multiSet([
            [KEY_GUEST, name],
            [KEY_ONBOARDED, '1'],
          ]);
        }}
      />
    );
  } else if (activeMatch) {
    // 3. Active Match Arena
    screenContent = (
      <GameScreen
        match={activeMatch}
        boardSkinId={activeBoardThemeId}
        customBoardColor={customBoardColor}
        customWallColor={customWallColor}
        allowEmojis={config.rules.allowEmojiReactions}
        incomingEmoji={incomingEmoji}
        onAction={handleAction}
        onLocalTimeout={(winner: PlayerIndex) => {
          setActiveMatch((prev) => {
            if (!prev || prev.kind === 'online' || prev.game.winner !== null) return prev;
            return {
              ...prev,
              game: { ...prev.game, winner, winReason: 'timeout' },
            };
          });
        }}
        onSendEmoji={(emoji) => {
          if (activeMatch.kind === 'online') {
            getMobileSocket().emit('game:emoji', { code: activeMatch.room.code, emoji });
          } else {
            setIncomingEmoji({ username: user?.username ?? guestName, emoji });
            setTimeout(() => setIncomingEmoji(null), 2000);
          }
        }}
        onResign={() => {
          if (activeMatch.kind === 'online') {
            getMobileSocket().emit('game:resign', { code: activeMatch.room.code });
          } else {
            setActiveMatch((prev) => {
              if (!prev || prev.kind === 'online') return prev;
              const winner: PlayerIndex = prev.game.currentTurn === 0 ? 1 : 0;
              return {
                ...prev,
                game: { ...prev.game, winner, winReason: 'resign' },
              };
            });
          }
        }}
        onOpenPremium={() => {
          setActiveMatch(null);
          setShopInitialTab('premium');
          setShopOpen(true);
        }}
        onOpenThemes={() => setThemeStudioOpen(true)}
        onRematch={() => {
          if (activeMatch.kind === 'online') {
            getMobileSocket().emit('game:rematch_offer', { code: activeMatch.room.code });
          } else if (activeMatch.kind === 'bot') {
            setActiveMatch({
              ...activeMatch,
              game: createInitialGameState(activeMatch.game.wallsPerPlayer),
            });
          } else {
            setActiveMatch({
              ...activeMatch,
              game: createInitialGameState(
                activeMatch.game.wallsPerPlayer,
                activeMatch.game.gameMode,
                activeMatch.playerCount
              ),
            });
          }
        }}
        onLeave={() => {
          if (activeMatch.kind === 'online') {
            getMobileSocket().emit('room:leave', { code: activeMatch.room.code });
          }
          setActiveMatch(null);
          void syncRemote(token);
          void loadLeaderboard(lbPeriod);
        }}
      />
    );
  } else if (dailyPuzzlesOpen) {
    // 4. Dedicated Full-Page Daily Puzzles Screen
    screenContent = (
      <DailyPuzzlesScreen
        puzzles={puzzles}
        solvedIds={solvedPuzzleIds}
        dateKey={puzzleDateKey}
        userCoins={user?.coins ?? 250}
        boardThemeId={activeBoardThemeId}
        customBoardColor={customBoardColor}
        customWallColor={customWallColor}
        onSolve={handleSolvePuzzle}
        onRefreshDaily={() => {
          const curDay = getDailyDateKey();
          if (curDay !== puzzleDateKey || serverConnected) {
            void syncRemote(token);
          }
        }}
        onBack={() => setDailyPuzzlesOpen(false)}
      />
    );
  } else {
    // 5. Main 5-Tab App Shell (Top protected from status bar + Bottom Tab Bar protected from phone buttons!)
    screenContent = (
      <ScreenContainer
        top
        bottom={false}
        style={[styles.root, { backgroundColor: themeCtxValue.tokens.bg }]}
      >
        <View style={{ flex: 1 }}>
          {tab === 'play' && (
            <PlayTab
              config={config}
              onlineCount={onlineCount}
              serverConnected={serverConnected}
              puzzles={puzzles}
              solvedPuzzleIds={solvedPuzzleIds}
              publicRooms={publicRooms}
              isSearching={isSearching}
              queueStatus={queueStatus}
              onQuickMatch={(opts) => {
                if (!serverConnected) {
                  Alert.alert(
                    'Server Offline',
                    'Start the OrbClash backend ("npm run dev" in d:\\Game Apps\\OrbClash) on the same Wi-Fi to play real-time online matches!'
                  );
                  return;
                }
                const modeLabel =
                  opts.mode === 'center_rush'
                    ? 'Center King Box'
                    : opts.mode === 'race_mode'
                    ? 'Race Mode'
                    : 'Classic 1v1';
                setQueueStatus({
                  queueSize: 1,
                  neededPlayers: opts.maxPlayers,
                  label: `${modeLabel} (${opts.maxPlayers}P) · ${TIME_CONTROLS[opts.tc]?.label ?? opts.tc}`,
                });
                setIsSearching(true);
                getMobileSocket().emit(
                  'matchmaking:join',
                  {
                    identity: identity(),
                    timeControlId: opts.tc,
                    gameMode: opts.mode,
                    maxPlayers: opts.maxPlayers,
                    wallsPerPlayer: opts.walls,
                  },
                  (res) => {
                    if (!res.ok) {
                      setIsSearching(false);
                      setQueueStatus(null);
                      if (res.error) Alert.alert('Matchmaking', res.error);
                    }
                  }
                );
              }}
              onCancelSearch={() => {
                setIsSearching(false);
                setQueueStatus(null);
                getMobileSocket().emit('matchmaking:cancel');
              }}
              onCreateRoom={(opts) => {
                if (!serverConnected) {
                  Alert.alert(
                    'Server Offline',
                    'Start the OrbClash backend ("npm run dev" in d:\\Game Apps\\OrbClash) on the same Wi-Fi to create live rooms!'
                  );
                  return;
                }
                getMobileSocket().emit(
                  'room:create',
                  {
                    identity: identity(),
                    timeControlId: opts.tc,
                    wallsPerPlayer: opts.walls,
                    gameMode: opts.gameMode,
                    maxPlayers: opts.maxPlayers,
                    isPublic: opts.isPublic,
                  },
                  (res) => {
                    if (res.ok) {
                      setActiveMatch({
                        kind: 'online',
                        room: res.room,
                        playerIndex: res.playerIndex,
                      });
                    } else {
                      Alert.alert('Room Error', res.error);
                    }
                  }
                );
              }}
              onJoinRoom={(code) => {
                if (!serverConnected) {
                  Alert.alert(
                    'Server Offline',
                    'Start the OrbClash backend ("npm run dev") on the same Wi-Fi to join rooms!'
                  );
                  return;
                }
                getMobileSocket().emit('room:join', { code, identity: identity() }, (res) => {
                  if (res.ok) {
                    setActiveMatch({
                      kind: 'online',
                      room: res.room,
                      playerIndex: res.playerIndex,
                    });
                  } else {
                    Alert.alert('Cannot Join Room', res.error);
                  }
                });
              }}
              onStartLocal={(mode, playerCount, walls, tc) => {
                setActiveMatch({
                  kind: 'local',
                  game: createInitialGameState(walls, mode, playerCount),
                  playerCount,
                  timeControl: TIME_CONTROLS[tc] ?? TIME_CONTROLS.blitz_3_0,
                });
              }}
              onGoBots={() => setTab('bots')}
              onOpenDailyPuzzles={() => setDailyPuzzlesOpen(true)}
              onOpenThemes={() => setThemeStudioOpen(true)}
              onOpenShop={(initialTab) => {
                setShopInitialTab(initialTab);
                setShopOpen(true);
              }}
              onRefreshPublicRooms={async () => {
                try {
                  const r = await mobileApi.getPublicRooms();
                  setPublicRooms(r.rooms);
                } catch {
                  // offline ignore
                }
              }}
            />
          )}

          {tab === 'bots' && (
            <BotsTab
              bots={bots}
              isPremiumUser={Boolean(user?.isPremium)}
              onPlayBot={(bot, walls) => {
                setActiveMatch({
                  kind: 'bot',
                  game: createInitialGameState(walls, 'classic_1v1', 2),
                  bot,
                  username: user?.username ?? guestName,
                  timeControl: TIME_CONTROLS.blitz_5_0,
                });
              }}
              onOpenPremium={() => {
                setShopInitialTab('premium');
                setShopOpen(true);
              }}
            />
          )}

          {tab === 'friends' && (
            <FriendsTab
              isSignedIn={Boolean(user)}
              friends={friends}
              onOpenAuth={() => setGoogleModalOpen(true)}
              onAddFriend={async (uname) => {
                if (!token) return;
                await mobileApi.sendFriendRequest(uname, token);
                await syncRemote(token);
              }}
              onRespondFriend={async (id, accept) => {
                if (!token) return;
                await mobileApi.respondFriend(id, accept, token);
                await syncRemote(token);
              }}
              onChallengeFriend={() => {
                getMobileSocket().emit(
                  'room:create',
                  {
                    identity: identity(),
                    timeControlId: config.rules.defaultTimeControl,
                    wallsPerPlayer: 10,
                  },
                  (res) => {
                    if (res.ok) {
                      setActiveMatch({ kind: 'online', room: res.room, playerIndex: res.playerIndex });
                    }
                  }
                );
              }}
            />
          )}

          {tab === 'leaderboard' && (
            <LeaderboardTab
              period={lbPeriod}
              seasonName={lbSeasonName}
              seasonEndsAt={lbSeasonEndsAt}
              prizePoolOrbs={lbPrizePool}
              players={lbPlayers}
              currentUsername={user?.username ?? guestName}
              onChangePeriod={(p) => {
                setLbPeriod(p);
                void loadLeaderboard(p);
              }}
            />
          )}

          {tab === 'profile' && (
            <ProfileTab
              user={user}
              guestName={guestName}
              ratingHistory={ratingHistory}
              recentMatches={recentMatches}
              onOpenAuth={() => setGoogleModalOpen(true)}
              onLogout={async () => {
                await AsyncStorage.multiRemove([KEY_TOKEN, KEY_ENTRY_MODE, KEY_OFFLINE_USER]);
                setToken(null);
                setUser(null);
                setFriends([]);
                setRatingHistory([]);
                setRecentMatches([]);
                setEntryMode(null);
              }}
              onOpenShop={(t) => {
                setShopInitialTab(t);
                setShopOpen(true);
              }}
              onReplayTutorial={() => setOnboarded(false)}
              onOpenThemes={() => setThemeStudioOpen(true)}
            />
          )}
        </View>

        {/* Bottom 5-Tab Bar with Crisp Vector Icons & Safe Bottom Inset */}
        <View
          style={[
            styles.tabBar,
            {
              paddingBottom: safe.bottom + 8,
              backgroundColor: themeCtxValue.tokens.tabBarBg,
              borderTopColor: themeCtxValue.tokens.divider,
            },
          ]}
        >
          {(
            [
              ['play', 'Play', HomeIcon],
              ['bots', 'Bots', BotIcon],
              ['friends', 'Friends', FriendsIcon],
              ['leaderboard', 'Leaderboard', TrophyIcon],
              ['profile', 'Profile', UserIcon],
            ] as const
          ).map(([id, label, IconComp]) => {
            const active = tab === id;
            return (
              <TouchableOpacity
                key={id}
                style={styles.tabItem}
                onPress={() => setTab(id)}
                activeOpacity={0.75}
              >
                <IconComp
                  size={22}
                  color={active ? PALETTE.green : themeCtxValue.tokens.muted}
                />
                <Text
                  style={[
                    styles.tabLbl,
                    { color: themeCtxValue.tokens.muted },
                    active && styles.tabLblActive,
                  ]}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScreenContainer>
    );
  }

  return (
    <AppThemeContext.Provider value={themeCtxValue}>
      <StatusBar style={statusBarStyle} />
      {screenContent}

      {/* Appearance & Themes Studio Modal (Light/Dark, Board Themes, Card Themes, Custom Colors) */}
      <ThemeStudioModal
        visible={themeStudioOpen}
        userRating={user?.rating ?? 1200}
        isPremium={Boolean(user?.isPremium)}
        ownedIds={ownedIds}
        activeBoardThemeId={activeBoardThemeId}
        activeCardThemeId={activeCardThemeId}
        customBoardColor={customBoardColor}
        customWallColor={customWallColor}
        onChangeColorMode={setColorMode}
        onSelectBoardTheme={async (id) => {
          setBoardThemeIdState(id);
          await AsyncStorage.setItem(KEY_BOARD_THEME, id);
          if (user) {
            setUser((prev) => (prev ? { ...prev, equippedBoard: id } : prev));
          }
          if (token) {
            try {
              const res = await mobileApi.equipItem(id, '1st', token);
              setUser(res.user);
            } catch {
              // Offline or unlocked by ELO/guest local override
            }
          }
        }}
        onSelectCardTheme={async (id) => {
          setCardThemeIdState(id);
          await AsyncStorage.setItem(KEY_CARD_THEME, id);
          if (user) {
            setUser((prev) => (prev ? { ...prev, equippedCard: id } : prev));
          }
          if (token) {
            try {
              const res = await mobileApi.equipItem(id, '1st', token);
              setUser(res.user);
            } catch {
              // Offline or unlocked by ELO/guest local override
            }
          }
        }}
        onSelectCustomBoardColor={async (color) => {
          setCustomBoardColorState(color);
          if (color) await AsyncStorage.setItem(KEY_CUSTOM_BOARD_COLOR, color);
          else await AsyncStorage.removeItem(KEY_CUSTOM_BOARD_COLOR);
        }}
        onSelectCustomWallColor={async (color) => {
          setCustomWallColorState(color);
          if (color) await AsyncStorage.setItem(KEY_CUSTOM_WALL_COLOR, color);
          else await AsyncStorage.removeItem(KEY_CUSTOM_WALL_COLOR);
        }}
        onOpenPremium={() => {
          setThemeStudioOpen(false);
          setActiveMatch(null);
          setShopInitialTab('premium');
          setShopOpen(true);
        }}
        onClose={() => setThemeStudioOpen(false)}
      />

      {/* Shop / Inventory / Premium Modal */}
      <ShopModal
        visible={shopOpen}
        initialTab={shopInitialTab}
        user={user}
        items={shopItems}
        ownedIds={ownedIds}
        premiumPricing={premiumPricing}
        onClose={() => setShopOpen(false)}
        onBuy={async (itemId) => {
          if (!token) return;
          const res = await mobileApi.buyItem(itemId, token);
          setUser(res.user);
          setOwnedIds(res.ownedIds);
        }}
        onEquip={async (itemId, slot) => {
          if (!token) return;
          const res = await mobileApi.equipItem(itemId, slot, token);
          setUser(res.user);
          if (res.user.equippedBoard) {
            setBoardThemeIdState(res.user.equippedBoard);
            void AsyncStorage.setItem(KEY_BOARD_THEME, res.user.equippedBoard);
          }
          if (res.user.equippedCard) {
            setCardThemeIdState(res.user.equippedCard);
            void AsyncStorage.setItem(KEY_CARD_THEME, res.user.equippedCard);
          }
        }}
        onSubscribe={async () => {
          if (!token) return;
          const res = await mobileApi.subscribePremium(token);
          setUser(res.user);
        }}
        onRequireAuth={() => {
          setShopOpen(false);
          setGoogleModalOpen(true);
        }}
      />

      {/* Continue with Google Modal */}
      <GoogleSignInModal
        visible={googleModalOpen}
        defaultName={user?.username ?? guestName}
        onClose={() => setGoogleModalOpen(false)}
        onConfirm={handleGoogleSignIn}
      />
    </AppThemeContext.Provider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <OrbClashRoot />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.bg },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FBFBF8',
    borderTopWidth: 1,
    borderTopColor: PALETTE.divider,
    paddingTop: 10,
  },
  tabItem: { flex: 1, alignItems: 'center', gap: 4 },
  tabLbl: { fontSize: 11, fontWeight: '700', color: PALETTE.muted },
  tabLblActive: { color: PALETTE.green },
});
