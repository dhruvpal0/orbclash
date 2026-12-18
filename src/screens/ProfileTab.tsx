import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Polygon,
  Polyline,
  Stop,
} from 'react-native-svg';
import { GoogleLogo } from '../components/GoogleSignInModal';
import {
  CoinIcon,
  DarkAvatarTile,
  DiamondIcon,
  FlameIcon,
  MoonIcon,
  PaletteIcon,
  SettingsIcon,
  SunIcon,
  TrophyMedalGraphic,
} from '../components/Icons';
import type { MobileUser, RatingHistoryItem, RecentMatchItem } from '../services/api';
import { cardSurfaceStyle, PALETTE, SPACING, TACTILE_CARD, TACTILE_PILL, useAppTheme } from '../theme';

interface ProfileTabProps {
  user: MobileUser | null;
  guestName: string;
  ratingHistory?: RatingHistoryItem[];
  recentMatches?: RecentMatchItem[];
  onOpenAuth: () => void;
  onLogout: () => void;
  onOpenShop: (tab: 'inventory' | 'shop' | 'premium') => void;
  onReplayTutorial: () => void;
  onOpenThemes: () => void;
}

const CHART_W = 248;
const CHART_H = 104;
const CHART_PAD_X = 8;
const CHART_PAD_Y = 12;

interface RatingChartProps {
  currentRating: number;
  points: RatingHistoryItem[];
  isDark: boolean;
  mutedColor: string;
  borderColor: string;
  cardBg: string;
}

/**
 * Compact area sparkline showing rating progression over completed matches.
 */
const RatingHistoryChart: React.FC<RatingChartProps> = ({
  currentRating,
  points,
  isDark,
  mutedColor,
  borderColor,
  cardBg,
}) => {
  const normalized: RatingHistoryItem[] =
    points.length >= 2
      ? points
      : points.length === 1
        ? [
            {
              rating: points[0].rating - points[0].delta,
              delta: 0,
              createdAt: points[0].createdAt,
            },
            points[0],
          ]
        : [
            { rating: currentRating, delta: 0, createdAt: new Date().toISOString() },
            { rating: currentRating, delta: 0, createdAt: new Date().toISOString() },
          ];

  const vals = normalized.map((p) => p.rating);
  const rawMin = Math.min(...vals);
  const rawMax = Math.max(...vals);
  const span = Math.max(20, rawMax - rawMin);
  const minVal = Math.floor((rawMin - span * 0.2) / 5) * 5;
  const maxVal = Math.ceil((rawMax + span * 0.2) / 5) * 5;
  const midVal = Math.round((minVal + maxVal) / 2);

  const coords = normalized.map((pt, i) => {
    const x =
      CHART_PAD_X + (i / Math.max(1, normalized.length - 1)) * (CHART_W - CHART_PAD_X * 2);
    const ratio = (pt.rating - minVal) / Math.max(1, maxVal - minVal);
    const y = CHART_H - CHART_PAD_Y - ratio * (CHART_H - CHART_PAD_Y * 2);
    return { x, y, pt };
  });

  const polylineStr = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaStr = [
    polylineStr,
    `${coords[coords.length - 1].x.toFixed(1)},${(CHART_H - CHART_PAD_Y + 6).toFixed(1)}`,
    `${coords[0].x.toFixed(1)},${(CHART_H - CHART_PAD_Y + 6).toFixed(1)}`,
  ].join(' ');

  const formatMonth = (iso: string): string => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime())
      ? 'Start'
      : d.toLocaleDateString('en-US', { month: 'short' });
  };
  const firstPoint = coords[0];
  const midPoint = coords[Math.floor(coords.length / 2)];
  const lastPoint = coords[coords.length - 1];
  const lineColor = '#52A92C';

  return (
    <View style={[styles.chartInnerBox, { backgroundColor: cardBg, borderColor }]}>
      <View style={styles.chartRow}>
        <View style={styles.chartYAxis}>
          <Text style={[styles.chartAxisTxt, { color: mutedColor }]}>{maxVal}</Text>
          <Text style={[styles.chartAxisTxt, { color: mutedColor }]}>{midVal}</Text>
          <Text style={[styles.chartAxisTxt, { color: mutedColor }]}>{minVal}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Svg width="100%" height={CHART_H} viewBox={`0 0 ${CHART_W} ${CHART_H}`}>
            <Defs>
              <LinearGradient id="ratingAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0" stopColor={lineColor} stopOpacity={isDark ? 0.34 : 0.24} />
                <Stop offset="1" stopColor={lineColor} stopOpacity={0.02} />
              </LinearGradient>
            </Defs>
            {[0.15, 0.5, 0.85].map((pct) => (
              <Line
                key={pct}
                x1={CHART_PAD_X}
                y1={CHART_H * pct}
                x2={CHART_W - CHART_PAD_X}
                y2={CHART_H * pct}
                stroke={isDark ? 'rgba(255,255,255,0.1)' : 'rgba(24,24,22,0.1)'}
                strokeDasharray="3,3"
                strokeWidth={1}
              />
            ))}
            <Polygon points={areaStr} fill="url(#ratingAreaGrad)" />
            <Polyline
              points={polylineStr}
              fill="none"
              stroke={lineColor}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {coords.map((c, idx) => (
              <Circle
                key={`${c.pt.createdAt}-${idx}`}
                cx={c.x}
                cy={c.y}
                r={idx === coords.length - 1 ? 4.2 : 3.2}
                fill={isDark ? '#1B1E1A' : '#FFFFFF'}
                stroke={lineColor}
                strokeWidth={2.2}
              />
            ))}
          </Svg>
          <View style={styles.chartStartEndRow}>
            <Text style={[styles.chartPointBadge, { color: mutedColor }]}>
              {firstPoint.pt.rating.toLocaleString()}
            </Text>
            <Text style={[styles.chartPointBadge, { color: lineColor }]}>
              {lastPoint.pt.rating.toLocaleString()}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.chartXAxis}>
        <Text style={[styles.chartAxisTxt, { color: mutedColor }]}>
          {formatMonth(firstPoint.pt.createdAt)}
        </Text>
        <Text style={[styles.chartAxisTxt, { color: mutedColor }]}>
          {formatMonth(midPoint.pt.createdAt)}
        </Text>
        <Text style={[styles.chartAxisTxt, { color: lineColor, fontWeight: '800' }]}>Now</Text>
      </View>
    </View>
  );
};

export const ProfileTab: React.FC<ProfileTabProps> = ({
  user,
  guestName,
  ratingHistory = [],
  recentMatches = [],
  onOpenAuth,
  onLogout,
  onOpenShop,
  onReplayTutorial,
  onOpenThemes,
}) => {
  const { tokens, colorMode, toggleColorMode, boardTheme, cardTheme } = useAppTheme();
  const [matchFilter, setMatchFilter] = useState<'all' | 'wins' | 'losses'>('all');
  const displayName = user?.username ?? guestName;
  const rating = user?.rating ?? 1200;
  const wins = user?.wins ?? 0;
  const losses = user?.losses ?? 0;
  const games = user?.gamesPlayed ?? 0;
  const winRate = games > 0 ? Math.round((wins / games) * 100) : 0;
  const streak = user?.streak ?? 1;
  const themedCard = cardSurfaceStyle(tokens);
  const softTileBg = colorMode === 'dark' ? tokens.pillBg : '#F2F0EA';
  const statTileBg = colorMode === 'dark' ? tokens.pillBg : '#F5F3EE';

  const netMonthDelta =
    ratingHistory.length >= 2
      ? ratingHistory[ratingHistory.length - 1].rating - ratingHistory[0].rating
      : ratingHistory.reduce((acc, item) => acc + item.delta, 0);
  const winMatches = recentMatches.filter((m) => m.won);
  const lossMatches = recentMatches.filter((m) => !m.won);
  const visibleMatches =
    matchFilter === 'wins'
      ? winMatches
      : matchFilter === 'losses'
        ? lossMatches
        : recentMatches;

  return (
    <View style={[styles.root, { backgroundColor: tokens.bg }]}>
      {/* Clean Header matching DuoOrb Profile */}
      <View style={[styles.header, { borderBottomColor: tokens.divider }]}>
        <Text style={[styles.title, { color: tokens.text }]}>Profile</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <TouchableOpacity
            onPress={toggleColorMode}
            style={[
              styles.headerIconPill,
              { backgroundColor: tokens.pillBg, borderColor: tokens.border },
            ]}
            activeOpacity={0.7}
          >
            {colorMode === 'dark' ? (
              <SunIcon size={17} color="#FBBF24" />
            ) : (
              <MoonIcon size={17} color={tokens.textSoft} />
            )}
          </TouchableOpacity>
          <TouchableOpacity onPress={onReplayTutorial} style={styles.settingsHit} activeOpacity={0.7}>
            <SettingsIcon size={22} color={tokens.textSoft} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Main Tactile Profile Card */}
        <View style={[styles.card, themedCard]}>
          <View style={styles.identityRow}>
            <DarkAvatarTile
              letter={displayName[0] ?? 'O'}
              size={72}
              frame={user?.isPremium ? 'gold' : 'none'}
            />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={[styles.name, { color: tokens.text }]} numberOfLines={1}>
                  {displayName}
                </Text>
                {user?.isPremium && <DiamondIcon size={16} />}
              </View>
              <Text style={[styles.handle, { color: tokens.muted }]}>
                @{displayName.toLowerCase()} · Joined{' '}
                {user
                  ? new Date(user.createdAt).toLocaleDateString(undefined, {
                      month: 'long',
                      year: 'numeric',
                    })
                  : 'Today'}
              </Text>
              <View style={styles.streakRow}>
                <FlameIcon size={15} />
                <Text style={styles.streakTxt}>{streak}-day streak</Text>
              </View>
            </View>
          </View>

          {/* Trophy Showcase Row */}
          <View style={styles.trophyRow}>
            {(['bronze', 'silver', 'emerald', 'gold'] as const).map((variant, i) => (
              <View
                key={variant}
                style={[
                  styles.trophySlot,
                  { backgroundColor: softTileBg, borderColor: tokens.borderStrong },
                ]}
              >
                <View style={{ opacity: wins > i * 3 ? 1 : 0.35 }}>
                  <TrophyMedalGraphic variant={variant} size={32} />
                </View>
              </View>
            ))}
          </View>

          {/* Rating / Win Rate / Games Stat Tiles */}
          <View style={styles.statGrid}>
            <View
              style={[
                styles.statTile,
                { backgroundColor: statTileBg, borderColor: tokens.border },
              ]}
            >
              <Text style={[styles.statVal, { color: tokens.text }]}>{rating}</Text>
              <Text style={[styles.statLbl, { color: tokens.muted }]}>RATING</Text>
            </View>
            <View
              style={[
                styles.statTile,
                { backgroundColor: statTileBg, borderColor: tokens.border },
              ]}
            >
              <Text style={[styles.statVal, { color: PALETTE.green }]}>{winRate}%</Text>
              <Text style={[styles.statLbl, { color: tokens.muted }]}>WIN RATE</Text>
            </View>
            <View
              style={[
                styles.statTile,
                { backgroundColor: statTileBg, borderColor: tokens.border },
              ]}
            >
              <Text style={[styles.statVal, { color: tokens.text }]}>{games}</Text>
              <Text style={[styles.statLbl, { color: tokens.muted }]}>
                {wins}W · {losses}L
              </Text>
            </View>
          </View>

          {/* Orbs & Flame Saves */}
          <View style={styles.econRow}>
            <TouchableOpacity
              style={[
                styles.econPill,
                colorMode === 'dark' && { backgroundColor: '#2B2214', borderColor: '#6D4B1D' },
              ]}
              onPress={() => onOpenShop('shop')}
              activeOpacity={0.8}
            >
              <CoinIcon size={17} />
              <Text style={[styles.econTxt, colorMode === 'dark' && { color: '#FDE68A' }]}>
                {user?.coins ?? 250} Orbs
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.econPill,
                colorMode === 'dark' && { backgroundColor: '#2B2214', borderColor: '#6D4B1D' },
              ]}
              onPress={() => onOpenShop('inventory')}
              activeOpacity={0.8}
            >
              <FlameIcon size={17} />
              <Text style={[styles.econTxt, colorMode === 'dark' && { color: '#FDE68A' }]}>
                {user?.flameSaves ?? 3} Flame Saves
              </Text>
            </TouchableOpacity>
          </View>

          {/* Achievements */}
          <View style={styles.achHead}>
            <Text style={[styles.achLbl, { color: tokens.muted }]}>ACHIEVEMENTS</Text>
            <Text style={[styles.achCount, { color: tokens.textSoft }]}>
              {Math.min(55, wins)}/55 earned ›
            </Text>
          </View>
          <View style={styles.achSlots}>
            {['Slot 1', 'Slot 2', 'Slot 3'].map((slot) => (
              <View
                key={slot}
                style={[
                  styles.achSlot,
                  { backgroundColor: softTileBg, borderColor: tokens.borderStrong },
                ]}
              >
                <View style={[styles.achCircle, { borderColor: tokens.dim }]} />
                <Text style={[styles.achSlotTxt, { color: tokens.muted }]}>{slot}</Text>
              </View>
            ))}
          </View>

          {!user && (
            <View style={[styles.guestBadge, { backgroundColor: tokens.pillBg }]}>
              <Text style={[styles.guestBadgeTxt, { color: tokens.muted }]}>UNSAVED GUEST</Text>
            </View>
          )}
        </View>

        {/* Appearance & Themes Studio Card */}
        <View style={[styles.card, themedCard]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.saveHeading, { fontSize: 16, color: tokens.text }]}>
                Appearance &amp; Themes
              </Text>
              <Text style={{ fontSize: 12, color: tokens.muted, marginTop: 3 }}>
                Board: {boardTheme.name} · Card: {cardTheme.name}
              </Text>
            </View>
            <TouchableOpacity
              style={[
                styles.themeQuickBtn,
                { backgroundColor: tokens.pillBg, borderColor: tokens.border },
              ]}
              onPress={toggleColorMode}
              activeOpacity={0.8}
            >
              {colorMode === 'dark' ? (
                <SunIcon size={15} color="#FBBF24" />
              ) : (
                <MoonIcon size={15} color={tokens.textSoft} />
              )}
              <Text style={{ fontSize: 12, fontWeight: '800', color: tokens.text }}>
                {colorMode === 'dark' ? 'Light' : 'Dark'}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.studioBtn,
              {
                backgroundColor: colorMode === 'dark' ? tokens.pillBg : '#F6F4EF',
                borderColor: tokens.borderStrong,
              },
            ]}
            onPress={onOpenThemes}
            activeOpacity={0.85}
          >
            <PaletteIcon size={18} color={PALETTE.green} />
            <Text style={{ color: tokens.text, fontWeight: '800', fontSize: 14 }}>
              Customize Board, Card &amp; Colors ›
            </Text>
          </TouchableOpacity>
        </View>

        {/* Rating History Chart Card */}
        <View style={[styles.card, themedCard]}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionEyebrow, { color: tokens.text }]}>RATING HISTORY</Text>
            <Text
              style={[
                styles.deltaBadgeTxt,
                { color: netMonthDelta >= 0 ? '#4D9E2B' : PALETTE.red },
              ]}
            >
              {netMonthDelta >= 0 ? `+${netMonthDelta}` : netMonthDelta} pts recent
            </Text>
          </View>
          <RatingHistoryChart
            currentRating={rating}
            points={ratingHistory}
            isDark={colorMode === 'dark'}
            mutedColor={tokens.muted}
            borderColor={tokens.border}
            cardBg={colorMode === 'dark' ? tokens.pillBg : '#FAF9F5'}
          />
          {ratingHistory.length === 0 && (
            <Text style={[styles.chartEmptyNote, { color: tokens.muted }]}>
              Play ranked online or AI bot matches to chart your rating movement.
            </Text>
          )}
        </View>

        {/* Recent Matches Card (All / Wins / Losses) */}
        <View style={[styles.card, themedCard]}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionEyebrow, { color: tokens.text }]}>RECENT MATCHES</Text>
            <Text style={[styles.latestCountTxt, { color: tokens.muted }]}>
              Latest {recentMatches.length} {recentMatches.length === 1 ? 'game' : 'games'}
            </Text>
          </View>

          <View style={[styles.matchFilterTrack, { backgroundColor: softTileBg }]}>
            {(
              [
                { key: 'all', label: `All (${recentMatches.length})` },
                { key: 'wins', label: `Wins (${winMatches.length})` },
                { key: 'losses', label: `Losses (${lossMatches.length})` },
              ] as const
            ).map((opt) => {
              const active = matchFilter === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  style={[
                    styles.matchFilterTab,
                    active && {
                      backgroundColor: colorMode === 'dark' ? PALETTE.green : '#222521',
                    },
                  ]}
                  onPress={() => setMatchFilter(opt.key)}
                  activeOpacity={0.85}
                >
                  <Text
                    style={[
                      styles.matchFilterTxt,
                      { color: active ? '#FFFFFF' : tokens.muted },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {visibleMatches.length === 0 ? (
            <View style={[styles.matchEmptyBox, { borderColor: tokens.border }]}>
              <Text style={{ fontSize: 13, color: tokens.muted, fontWeight: '600' }}>
                {user
                  ? 'No completed matches in this category yet.'
                  : 'Sign in with Google or play rated matches to record match history.'}
              </Text>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {visibleMatches.slice(0, 8).map((m) => (
                <View
                  key={m.id}
                  style={[
                    styles.matchRow,
                    {
                      backgroundColor: colorMode === 'dark' ? tokens.pillBg : '#FAF9F5',
                      borderColor: tokens.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.resultBadge,
                      { backgroundColor: m.won ? '#52A92C' : PALETTE.red },
                    ]}
                  >
                    <Text style={styles.resultBadgeTxt}>{m.won ? 'W' : 'L'}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 5 }}>
                      <Text style={[styles.matchOppTxt, { color: tokens.text }]}>
                        vs {m.opponentName}
                      </Text>
                      <Text style={styles.matchOppRating}>({m.opponentRating})</Text>
                    </View>
                    <Text style={[styles.matchMetaTxt, { color: tokens.muted }]}>
                      {m.gameMode} · {m.delta >= 0 ? `+${m.delta}` : m.delta} pts
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Keep Every Match / Cloud Sync Card */}
        {!user ? (
          <View style={[styles.card, themedCard, { alignItems: 'center' }]}>
            <Text style={[styles.saveHeading, { color: tokens.text }]}>Keep every match</Text>
            <Text style={[styles.saveCopy, { color: tokens.muted }]}>
              Link Google to save rating, friends, history &amp; head-to-head.
            </Text>
            <TouchableOpacity
              style={[
                styles.saveBtn,
                {
                  backgroundColor: colorMode === 'dark' ? tokens.pillBg : '#FAF9F5',
                  borderColor: tokens.border,
                },
              ]}
              onPress={onOpenAuth}
              activeOpacity={0.85}
            >
              <GoogleLogo size={18} />
              <Text style={[styles.saveBtnTxt, { color: tokens.text }]}>Save with Google</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.card, themedCard]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={{ fontWeight: '800', fontSize: 15, color: tokens.text }}>
                  Peak Rating: {user.peakRating}
                </Text>
                <Text style={{ fontSize: 12, color: tokens.muted, marginTop: 2 }}>
                  Synced with Google ({user.email})
                </Text>
              </View>
              <TouchableOpacity style={styles.logoutBtn} onPress={onLogout} activeOpacity={0.8}>
                <Text style={{ color: PALETTE.red, fontWeight: '800', fontSize: 13 }}>Sign Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.bg },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.gutter,
    paddingTop: 10,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: PALETTE.divider,
  },
  title: { fontSize: 23, fontWeight: '900', color: PALETTE.text, letterSpacing: -0.4 },
  settingsHit: { padding: 4 },
  scroll: {
    paddingHorizontal: SPACING.gutter,
    paddingTop: 16,
    paddingBottom: 28,
    gap: 16,
  },
  card: {
    ...TACTILE_CARD,
    padding: 18,
  },
  identityRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  name: { fontSize: 20, fontWeight: '900', color: PALETTE.text },
  handle: { fontSize: 12, color: PALETTE.muted, marginTop: 3 },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  streakTxt: { fontSize: 13, fontWeight: '800', color: '#C2410C' },
  trophyRow: { flexDirection: 'row', gap: 10, marginTop: 18 },
  trophySlot: {
    flex: 1,
    height: 70,
    borderRadius: 14,
    backgroundColor: '#F2F0EA',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: PALETTE.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statGrid: { flexDirection: 'row', gap: 10, marginTop: 14 },
  statTile: {
    ...TACTILE_PILL,
    flex: 1,
    backgroundColor: '#F5F3EE',
    paddingVertical: 13,
    alignItems: 'center',
  },
  statVal: { fontSize: 20, fontWeight: '900', color: PALETTE.text },
  statLbl: { fontSize: 10, fontWeight: '800', color: PALETTE.muted, marginTop: 3, letterSpacing: 0.4 },
  econRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  econPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#FAF4E4',
    borderWidth: 1,
    borderColor: '#EFE1BC',
  },
  econTxt: { fontSize: 13, fontWeight: '800', color: '#78350F' },
  achHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
    marginBottom: 10,
  },
  achLbl: { fontSize: 11, fontWeight: '800', color: PALETTE.muted, letterSpacing: 0.8 },
  achCount: { fontSize: 12, fontWeight: '800', color: PALETTE.textSoft },
  achSlots: { flexDirection: 'row', gap: 10 },
  achSlot: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    backgroundColor: '#F2F0EA',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: PALETTE.borderStrong,
    alignItems: 'center',
    gap: 6,
  },
  achCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: PALETTE.dim,
  },
  achSlotTxt: { fontSize: 11, fontWeight: '700', color: PALETTE.muted },
  guestBadge: {
    alignSelf: 'flex-start',
    marginTop: 16,
    backgroundColor: PALETTE.pillBg,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  guestBadgeTxt: { fontSize: 10, fontWeight: '800', color: PALETTE.muted, letterSpacing: 0.6 },
  saveHeading: { fontSize: 18, fontWeight: '900', color: PALETTE.text },
  saveCopy: {
    fontSize: 13,
    color: PALETTE.muted,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 16,
    maxWidth: 270,
  },
  saveBtn: {
    ...TACTILE_PILL,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#FAF9F5',
    paddingVertical: 14,
    borderRadius: 14,
  },
  saveBtnTxt: { color: PALETTE.text, fontWeight: '800', fontSize: 15 },
  logoutBtn: {
    backgroundColor: PALETTE.redSoft,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 11,
  },
  headerIconPill: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeQuickBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 11,
    borderWidth: 1,
  },
  studioBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionEyebrow: {
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  deltaBadgeTxt: {
    fontSize: 12,
    fontWeight: '800',
  },
  latestCountTxt: {
    fontSize: 12,
    fontWeight: '700',
  },
  chartInnerBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 8,
  },
  chartYAxis: {
    justifyContent: 'space-between',
    paddingVertical: 8,
    width: 34,
  },
  chartAxisTxt: {
    fontSize: 10,
    fontWeight: '700',
  },
  chartStartEndRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    marginTop: -6,
  },
  chartPointBadge: {
    fontSize: 10,
    fontWeight: '800',
  },
  chartXAxis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: 42,
    paddingRight: 4,
    marginTop: 6,
  },
  chartEmptyNote: {
    fontSize: 11,
    marginTop: 10,
    fontWeight: '600',
  },
  matchFilterTrack: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    gap: 4,
    marginBottom: 12,
  },
  matchFilterTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  matchFilterTxt: {
    fontSize: 12,
    fontWeight: '800',
  },
  matchEmptyBox: {
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    padding: 14,
    alignItems: 'center',
  },
  matchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  resultBadge: {
    width: 34,
    height: 34,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultBadgeTxt: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },
  matchOppTxt: {
    fontSize: 14,
    fontWeight: '800',
  },
  matchOppRating: {
    fontSize: 13,
    fontWeight: '800',
    color: '#52A92C',
  },
  matchMetaTxt: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '600',
  },
});
