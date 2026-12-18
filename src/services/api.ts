import { Platform } from 'react-native';
import Constants from 'expo-constants';
import { io, type Socket } from 'socket.io-client';
import type {
  AppConfig,
  BotProfile,
  ClientToServerEvents,
  DailyPuzzle,
  LeaderboardPeriod,
  PublicRoomListing,
  ServerToClientEvents,
  ShopItem,
} from '@orbclash/shared';

declare const process: { env?: Record<string, string | undefined> } | undefined;

function resolveApiUrl(): string {
  if (process?.env?.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }
  // Auto-detect developer PC LAN IP from Expo Go / Metro hostUri so physical phones connect in real time with ZERO manual config!
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as unknown as { manifest2?: { extra?: { expoGo?: { debuggerHost?: string } } } })
      .manifest2?.extra?.expoGo?.debuggerHost;
  const lanIp = hostUri?.split(':')[0];
  if (lanIp && lanIp !== 'localhost' && lanIp !== '127.0.0.1') {
    return `http://${lanIp}:4000`;
  }
  return Platform.OS === 'android' ? 'http://10.0.2.2:4000' : 'http://localhost:4000';
}

export const API_URL = resolveApiUrl();

export interface MobileUser {
  id: string;
  username: string;
  email: string | null;
  role: 'USER' | 'ADMIN';
  rating: number;
  peakRating: number;
  weeklyPoints: number;
  monthlyPoints: number;
  wins: number;
  losses: number;
  gamesPlayed: number;
  coins: number;
  flameSaves: number;
  isPremium: boolean;
  streak: number;
  countryCode: string | null;
  equippedOrb1: string;
  equippedOrb2: string;
  equippedWall: string;
  equippedBoard: string;
  equippedCard: string;
  equippedAvatar: string;
  equippedFrame: string;
  createdAt: string;
}

export interface FriendRecord {
  id: string;
  status: 'pending' | 'accepted';
  direction: 'incoming' | 'outgoing';
  friend: MobileUser;
}

export interface RatingHistoryItem {
  rating: number;
  delta: number;
  createdAt: string;
}

export interface RecentMatchItem {
  id: string;
  gameMode: string;
  opponentName: string;
  opponentRating: number;
  won: boolean;
  delta: number;
  finishedAt: string;
}

export type MobileSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

let socketRef: MobileSocket | null = null;
export function getMobileSocket(): MobileSocket {
  if (!socketRef) {
    socketRef = io(API_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
    });
  }
  return socketRef;
}

async function fetchJson<T>(path: string, token?: string | null, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? `API Error ${res.status}`);
  return data as T;
}

export const mobileApi = {
  getConfig: () => fetchJson<{ config: AppConfig; stats: { onlinePlayers: number; activeRooms: number } }>('/api/config'),
  getBots: () => fetchJson<{ bots: BotProfile[] }>('/api/bots'),
  getPuzzles: (token?: string | null, dateKey?: string) =>
    fetchJson<{
      dateKey: string;
      nextResetAt: string;
      totalPoolCount: number;
      puzzles: DailyPuzzle[];
      solvedIds: string[];
    }>(`/api/puzzles${dateKey ? `?date=${encodeURIComponent(dateKey)}` : ''}`, token),
  solvePuzzle: (puzzleId: string, notation: string, token?: string | null, dateKey?: string) =>
    fetchJson<{ solved: boolean; alreadySolved: boolean; rewardCoins: number; dateKey?: string }>(
      `/api/puzzles/${encodeURIComponent(puzzleId)}/solve`,
      token,
      { method: 'POST', body: JSON.stringify({ notation, date: dateKey }) }
    ),
  getShop: (token?: string | null) =>
    fetchJson<{
      items: ShopItem[];
      ownedIds: string[];
      premium: {
        monthlyPriceInr: number;
        yearlyPriceInr: number;
        monthlyOrbsGrant: number;
        monthlyFlameSaves: number;
      };
    }>('/api/shop', token),
  getThemes: (token?: string | null) =>
    fetchJson<{
      boardThemes: import('@orbclash/shared').BoardThemeSpec[];
      cardThemes: import('@orbclash/shared').CardThemeSpec[];
      ownedIds: string[];
    }>('/api/themes', token),
  buyItem: (itemId: string, token: string) =>
    fetchJson<{ user: MobileUser; ownedIds: string[] }>('/api/shop/buy', token, {
      method: 'POST',
      body: JSON.stringify({ itemId }),
    }),
  equipItem: (itemId: string, slot: '1st' | '2nd', token: string) =>
    fetchJson<{ user: MobileUser }>('/api/shop/equip', token, {
      method: 'POST',
      body: JSON.stringify({ itemId, slot }),
    }),
  subscribePremium: (token: string) =>
    fetchJson<{ user: MobileUser }>('/api/shop/subscribe', token, { method: 'POST' }),
  getLeaderboard: (period: LeaderboardPeriod) =>
    fetchJson<{
      period: LeaderboardPeriod;
      seasonName: string;
      seasonEndsAt: string;
      prizePoolOrbs: number;
      players: MobileUser[];
    }>(`/api/leaderboard?period=${period}&limit=30`),
  getPublicRooms: () => fetchJson<{ rooms: PublicRoomListing[] }>('/api/rooms/public'),
  googleSignIn: (payload: {
    email?: string;
    name?: string;
    preferredUsername?: string;
    idToken?: string;
    accessToken?: string;
  }) =>
    fetchJson<{ user: MobileUser; token: string; isNewUser: boolean }>(
      '/api/auth/google',
      null,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),
  login: (username: string, password: string) =>
    fetchJson<{ user: MobileUser; token: string }>('/api/auth/login', null, {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  register: (username: string, password: string, email?: string) =>
    fetchJson<{ user: MobileUser; token: string }>('/api/auth/register', null, {
      method: 'POST',
      body: JSON.stringify({ username, password, email: email ?? '' }),
    }),
  getMe: (token: string) => fetchJson<{ user: MobileUser }>('/api/auth/me', token),
  getMyHistory: (token: string) =>
    fetchJson<{
      ratingHistory: RatingHistoryItem[];
      recentMatches: RecentMatchItem[];
    }>('/api/auth/me/history', token),
  getFriends: (token: string) => fetchJson<{ friends: FriendRecord[] }>('/api/friends', token),
  sendFriendRequest: (username: string, token: string) =>
    fetchJson<{ ok: boolean }>('/api/friends/request', token, {
      method: 'POST',
      body: JSON.stringify({ username }),
    }),
  respondFriend: (friendshipId: string, accept: boolean, token: string) =>
    fetchJson<{ ok: boolean }>('/api/friends/respond', token, {
      method: 'POST',
      body: JSON.stringify({ friendshipId, accept }),
    }),
};
