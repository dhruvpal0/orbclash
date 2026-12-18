import React, { useMemo, useRef } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import type { LeaderboardPeriod } from '@orbclash/shared';
import {
  CalendarIcon,
  DarkAvatarTile,
  DiamondIcon,
  InfoIcon,
  RibbonIcon,
  TargetIcon,
  TrophyIcon,
  TrophyMedalGraphic,
} from '../components/Icons';
import type { MobileUser } from '../services/api';
import { PALETTE, SPACING, TACTILE_PILL, useAppTheme } from '../theme';

interface LeaderboardTabProps {
  period: LeaderboardPeriod;
  seasonName: string;
  seasonEndsAt?: string;
  prizePoolOrbs: number;
  players: MobileUser[];
  currentUsername?: string;
  onChangePeriod: (p: LeaderboardPeriod) => void;
}

const FLAG_MAP: Record<string, string> = {
  IN: '🇮🇳',
  US: '🇺🇸',
  MY: '🇲🇾',
  TR: '🇹🇷',
  MN: '🇲🇳',
  EG: '🇪🇬',
  SA: '🇸🇦',
  DE: '🇩🇪',
  UZ: '🇺🇿',
  KR: '🇰🇷',
  BR: '🇧🇷',
  JP: '🇯🇵',
};

function formatTimeLeft(endsAt?: string): string {
  if (!endsAt) return 'Resets in 5d 16h';
  const diff = Math.max(0, new Date(endsAt).getTime() - Date.now());
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  return `Resets in ${days}d ${hours}h`;
}

export const LeaderboardTab: React.FC<LeaderboardTabProps> = ({
  period,
  seasonName,
  seasonEndsAt,
  prizePoolOrbs,
  players,
  currentUsername,
  onChangePeriod,
}) => {
  const { tokens, colorMode } = useAppTheme();
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const segActiveBg = colorMode === 'dark' ? PALETTE.green : PALETTE.charcoal;

  const scoreFor = (u: MobileUser) =>
    period === 'weekly' ? u.weeklyPoints : period === 'monthly' ? u.monthlyPoints : u.rating;
  const suffix = period === 'alltime' ? 'elo' : 'pts';

  const top3 = [players[1], players[0], players[2]]; // Left #2 Silver, Center #1 Gold, Right #3 Bronze
  const rest = players.slice(3);

  const myIndex = useMemo(
    () =>
      currentUsername
        ? players.findIndex((p) => p.username.toLowerCase() === currentUsername.toLowerCase())
        : -1,
    [players, currentUsername]
  );

  const countdown = useMemo(() => formatTimeLeft(seasonEndsAt), [seasonEndsAt]);

  return (
    <View style={[styles.root, { backgroundColor: tokens.bg }]}>
      {/* Clean Header matching Screenshot 2 */}
      <View style={[styles.header, { borderBottomColor: tokens.divider }]}>
        <View style={styles.headerLeft}>
          <Text style={[styles.title, { color: tokens.text }]}>Leaderboard</Text>
          <InfoIcon size={18} color={tokens.muted} />
        </View>
        <TouchableOpacity
          style={[
            styles.myRankBtn,
            { backgroundColor: tokens.card, borderColor: tokens.border },
          ]}
          activeOpacity={0.8}
          onPress={() => {
            if (myIndex > 2) {
              scrollRef.current?.scrollTo({ y: 260 + (myIndex - 3) * 68, animated: true });
            } else {
              scrollRef.current?.scrollTo({ y: 0, animated: true });
            }
          }}
        >
          <TargetIcon size={15} color={PALETTE.green} />
          <Text style={[styles.myRankTxt, { color: tokens.text }]}>
            {myIndex >= 0 ? `Rank #${myIndex + 1}` : 'My Rank'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Weekly / Monthly / All-Time Pill Track */}
      <View
        style={[
          styles.segTrack,
          { backgroundColor: tokens.pillBg, borderColor: tokens.border },
        ]}
      >
        <TouchableOpacity
          style={[styles.segBtn, period === 'weekly' && { backgroundColor: segActiveBg }]}
          onPress={() => onChangePeriod('weekly')}
          activeOpacity={0.85}
        >
          <CalendarIcon size={15} color={period === 'weekly' ? '#FFFFFF' : tokens.textSoft} />
          <Text
            style={[
              styles.segTxt,
              { color: tokens.textSoft },
              period === 'weekly' && styles.segTxtActive,
            ]}
          >
            Weekly
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segBtn, period === 'monthly' && { backgroundColor: segActiveBg }]}
          onPress={() => onChangePeriod('monthly')}
          activeOpacity={0.85}
        >
          <RibbonIcon size={15} color={period === 'monthly' ? '#FFFFFF' : tokens.textSoft} />
          <Text
            style={[
              styles.segTxt,
              { color: tokens.textSoft },
              period === 'monthly' && styles.segTxtActive,
            ]}
          >
            Monthly
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.segBtn, period === 'alltime' && { backgroundColor: segActiveBg }]}
          onPress={() => onChangePeriod('alltime')}
          activeOpacity={0.85}
        >
          <TrophyIcon size={15} color={period === 'alltime' ? '#FFFFFF' : tokens.textSoft} />
          <Text
            style={[
              styles.segTxt,
              { color: tokens.textSoft },
              period === 'alltime' && styles.segTxtActive,
            ]}
          >
            All-Time
          </Text>
        </TouchableOpacity>
      </View>

      {/* Sprint Sub-row */}
      <View style={styles.sprintRow}>
        <Text style={[styles.sprintTxt, { color: tokens.muted }]}>
          {period === 'weekly'
            ? `Weekly Sprint · ${countdown}`
            : period === 'monthly'
            ? `Monthly Cup · ${prizePoolOrbs.toLocaleString()} Orbs Pool`
            : `${seasonName} · Global ELO`}
        </Text>
      </View>

      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.scrollBody}
        showsVerticalScrollIndicator={false}
      >
        {/* Elevated Top 3 Podium */}
        {players.length >= 3 && (
          <View style={styles.podiumRow}>
            {top3.map((p, idx) => {
              if (!p) return null;
              const rank = idx === 0 ? 2 : idx === 1 ? 1 : 3;
              const isGold = rank === 1;
              const badgeColor = rank === 1 ? '#EAB308' : rank === 2 ? '#9CA3AF' : '#C2783B';
              const trophyVariant = rank === 1 ? 'gold' : rank === 2 ? 'silver' : 'bronze';
              const flag = p.countryCode ? FLAG_MAP[p.countryCode] ?? '' : '';

              return (
                <View key={p.id} style={styles.podiumCol}>
                  <View style={styles.avatarWrap}>
                    <DarkAvatarTile
                      letter={p.username[0] ?? 'O'}
                      size={isGold ? 74 : 62}
                      frame={rank === 2 || p.isPremium ? 'gold' : 'none'}
                      seasonTag={rank === 2 ? 'S1' : undefined}
                    />
                    <View
                      style={[
                        styles.rankBadge,
                        { backgroundColor: badgeColor, borderColor: tokens.bg },
                      ]}
                    >
                      <Text style={styles.rankBadgeTxt}>{rank}</Text>
                    </View>
                  </View>

                  <View style={styles.podNameRow}>
                    <Text style={[styles.podName, { color: tokens.text }]} numberOfLines={1}>
                      {p.username}
                    </Text>
                    {flag ? <Text style={{ fontSize: 12 }}>{flag}</Text> : null}
                    {p.isPremium && <DiamondIcon size={13} />}
                  </View>

                  <View
                    style={[
                      styles.ptsPill,
                      { backgroundColor: tokens.card, borderColor: tokens.border },
                    ]}
                  >
                    <Text style={[styles.ptsPillTxt, { color: tokens.text }]}>
                      {scoreFor(p).toLocaleString()} {suffix}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.pedestal,
                      {
                        height: isGold ? 104 : rank === 2 ? 84 : 70,
                        backgroundColor: colorMode === 'dark' ? tokens.card : '#ECEAE1',
                        borderTopColor: tokens.borderStrong,
                      },
                    ]}
                  >
                    <TrophyMedalGraphic variant={trophyVariant} size={isGold ? 50 : 40} />
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Rank 4+ Clean Flat List with Hairline Dividers */}
        <View style={styles.listSection}>
          {rest.map((p, idx) => {
            const flag = p.countryCode ? FLAG_MAP[p.countryCode] ?? '' : '';
            const isMe =
              currentUsername &&
              p.username.toLowerCase() === currentUsername.toLowerCase();

            return (
              <View
                key={p.id}
                style={[
                  styles.rankRow,
                  { borderBottomColor: tokens.divider },
                  isMe && {
                    backgroundColor: colorMode === 'dark' ? '#132C1C' : PALETTE.greenSoft,
                    marginHorizontal: -10,
                    paddingHorizontal: 10,
                    borderRadius: 12,
                  },
                ]}
              >
                <View style={styles.rankLeft}>
                  <TrophyMedalGraphic variant="emerald" size={24} />
                  <Text style={[styles.rankNum, { color: tokens.textSoft }]}>{idx + 4}</Text>
                </View>

                <DarkAvatarTile
                  letter={p.username[0] ?? 'O'}
                  size={44}
                  frame={p.isPremium ? 'gold' : 'none'}
                />

                <View style={styles.rankMid}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <Text style={[styles.rowName, { color: tokens.text }]} numberOfLines={1}>
                      {p.username}
                    </Text>
                    {flag ? <Text style={{ fontSize: 13 }}>{flag}</Text> : null}
                    {p.isPremium && <DiamondIcon size={13} />}
                  </View>
                  <Text style={[styles.rowElo, { color: tokens.muted }]}>
                    Elo {p.rating.toLocaleString()}
                  </Text>
                </View>

                <View style={styles.rankRight}>
                  <Text style={[styles.rowPts, { color: tokens.text }]}>
                    {scoreFor(p).toLocaleString()}
                  </Text>
                  <Text style={[styles.rowSuffix, { color: tokens.muted }]}>{suffix}</Text>
                </View>
              </View>
            );
          })}
        </View>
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
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 23, fontWeight: '900', color: PALETTE.text, letterSpacing: -0.4 },
  myRankBtn: {
    ...TACTILE_PILL,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 12,
  },
  myRankTxt: { fontSize: 13, fontWeight: '800', color: PALETTE.text },
  segTrack: {
    flexDirection: 'row',
    marginHorizontal: SPACING.gutter,
    marginTop: 14,
    padding: 5,
    borderRadius: 16,
    backgroundColor: PALETTE.pillBg,
    borderWidth: 1,
    borderColor: PALETTE.border,
  },
  segBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
  },
  segBtnActive: { backgroundColor: PALETTE.charcoal },
  segTxt: { fontSize: 13, fontWeight: '800', color: PALETTE.textSoft },
  segTxtActive: { color: '#FFFFFF' },
  sprintRow: {
    paddingHorizontal: SPACING.gutter,
    paddingTop: 12,
    paddingBottom: 6,
  },
  sprintTxt: { fontSize: 13, fontWeight: '600', color: PALETTE.muted },
  scrollBody: {
    paddingHorizontal: SPACING.gutter,
    paddingTop: 12,
    paddingBottom: 28,
  },
  podiumRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 16,
  },
  podiumCol: { flex: 1, alignItems: 'center' },
  avatarWrap: { position: 'relative', marginBottom: 8 },
  rankBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankBadgeTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '900' },
  podNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    maxWidth: '100%',
  },
  podName: { fontSize: 13, fontWeight: '800', color: PALETTE.text },
  ptsPill: {
    ...TACTILE_PILL,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 4,
    marginTop: 6,
    marginBottom: 10,
  },
  ptsPillTxt: { fontSize: 12, fontWeight: '800', color: PALETTE.text },
  pedestal: {
    width: '100%',
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
    backgroundColor: '#ECEAE1',
    borderTopWidth: 2,
    borderTopColor: '#DFDCD2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  listSection: {
    marginTop: 4,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: PALETTE.divider,
  },
  rankRowHighlight: {
    backgroundColor: PALETTE.greenSoft,
    marginHorizontal: -10,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  rankLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: 52,
  },
  rankNum: { fontSize: 14, fontWeight: '800', color: PALETTE.textSoft },
  rankMid: { flex: 1 },
  rowName: { fontSize: 15, fontWeight: '800', color: PALETTE.text },
  rowElo: { fontSize: 12, fontWeight: '600', color: PALETTE.muted, marginTop: 2 },
  rankRight: { alignItems: 'flex-end' },
  rowPts: { fontSize: 16, fontWeight: '900', color: PALETTE.text },
  rowSuffix: { fontSize: 11, fontWeight: '600', color: PALETTE.muted },
});
