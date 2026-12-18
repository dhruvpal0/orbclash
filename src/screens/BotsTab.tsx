import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { type BotProfile, UNLIMITED_WALLS } from '@orbclash/shared';
import { BotIcon, DiamondIcon, LockIcon, SlidersIcon } from '../components/Icons';
import { cardSurfaceStyle, PALETTE, SPACING, TACTILE_CARD, TACTILE_PILL, useAppTheme } from '../theme';

interface BotsTabProps {
  bots: BotProfile[];
  isPremiumUser: boolean;
  onPlayBot: (bot: BotProfile, walls: number) => void;
  onOpenPremium: () => void;
}

export const BotsTab: React.FC<BotsTabProps> = ({
  bots,
  isPremiumUser,
  onPlayBot,
  onOpenPremium,
}) => {
  const { tokens, colorMode } = useAppTheme();
  const themedCard = cardSurfaceStyle(tokens);
  const [selectedId, setSelectedId] = useState<string>(bots[0]?.id ?? 'bot-martin');
  const [walls, setWalls] = useState(10);

  const selected = useMemo(
    () => bots.find((b) => b.id === selectedId) ?? bots[0],
    [bots, selectedId]
  );

  const groups = useMemo(
    () => [
      { label: 'Beginner', items: bots.filter((b) => b.tier === 'beginner') },
      { label: 'Intermediate', items: bots.filter((b) => b.tier === 'intermediate') },
      { label: 'Master', items: bots.filter((b) => b.tier === 'master') },
    ],
    [bots]
  );

  const locked = selected ? selected.isPremium && !isPremiumUser : false;

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      <View style={[styles.header, { borderBottomColor: tokens.divider }]}>
        <BotIcon size={24} color={PALETTE.green} />
        <Text style={[styles.title, { color: tokens.text }]}>Bots</Text>
      </View>

      {/* Selected Bot Hero Banner with Speech Bubble */}
      {selected && (
        <View style={styles.heroBox}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={[styles.bigAvatar, { backgroundColor: selected.avatarColor }]}>
              <Text style={{ fontSize: 32 }}>{selected.avatarEmoji}</Text>
            </View>
            <View style={[styles.speechBubble, themedCard]}>
              <Text style={[styles.quoteTxt, { color: tokens.textSoft }]}>{selected.quote}</Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
              <Text style={[styles.botName, { color: tokens.text }]}>{selected.name}</Text>
              <Text style={[styles.botElo, { color: tokens.muted }]}>{selected.elo}</Text>
              <Text style={[styles.botTitle, { color: tokens.muted }]}>{selected.title}</Text>
            </View>
            <Text style={{ fontSize: 16, color: tokens.muted }}>☆☆☆</Text>
          </View>
        </View>
      )}

      {/* Tiered Bot Grids */}
      <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
        {groups.map((grp) => (
          <View key={grp.label} style={{ marginBottom: 18 }}>
            <Text style={[styles.tierHeading, { color: tokens.text }]}>
              {grp.label} <Text style={{ color: tokens.dim, fontWeight: '600' }}>{grp.items.length}</Text>
            </Text>
            <View style={styles.grid}>
              {grp.items.map((bot) => {
                const isSelected = bot.id === selected?.id;
                const isPremLock = bot.isPremium && !isPremiumUser;
                return (
                  <TouchableOpacity
                    key={bot.id}
                    style={[
                      styles.botCell,
                      { backgroundColor: tokens.card, borderColor: tokens.border },
                      isSelected && {
                        borderColor: PALETTE.green,
                        backgroundColor: colorMode === 'dark' ? '#132C1C' : PALETTE.greenSoft,
                      },
                    ]}
                    onPress={() => setSelectedId(bot.id)}
                  >
                    <View style={[styles.smallAvatar, { backgroundColor: bot.avatarColor }]}>
                      <Text style={{ fontSize: 22 }}>{bot.avatarEmoji}</Text>
                    </View>
                    <Text style={[styles.cellName, { color: tokens.text }]} numberOfLines={1}>
                      {bot.name}
                    </Text>
                    {isPremLock && (
                      <View style={[styles.badgeCorner, { backgroundColor: '#1E293B', borderColor: tokens.card }]}>
                        <DiamondIcon size={11} />
                      </View>
                    )}
                    {!bot.isPremium && bot.isLockedByDefault && (
                      <View style={[styles.badgeCorner, { backgroundColor: '#475569', borderColor: tokens.card }]}>
                        <LockIcon size={10} color="#FFFFFF" />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Bottom Rule Pill + Green Play Button */}
      <View
        style={[
          styles.bottomDock,
          { borderTopColor: tokens.divider, backgroundColor: tokens.bg },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.rulePill,
            { backgroundColor: tokens.card, borderColor: tokens.border },
          ]}
          activeOpacity={0.8}
          onPress={() =>
            setWalls((w) => (w === 10 ? 15 : w === 15 ? UNLIMITED_WALLS : 10))
          }
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
            <SlidersIcon size={17} color={PALETTE.green} />
            <Text style={{ fontWeight: '800', color: tokens.text, fontSize: 14 }}>
              Classic · {walls === UNLIMITED_WALLS ? 'Unlimited Walls' : `${walls} Walls`}
            </Text>
          </View>
          <Text style={{ color: tokens.muted, fontWeight: '700', fontSize: 15 }}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.playCta, locked && { backgroundColor: PALETTE.blue, borderBottomColor: '#1D4ED8' }]}
          activeOpacity={0.85}
          onPress={() => {
            if (!selected) return;
            if (locked) onOpenPremium();
            else onPlayBot(selected, walls);
          }}
        >
          <Text style={styles.playCtaTxt}>
            {locked ? `Unlock ${selected?.name} with Premium` : `Play ${selected?.name}`}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: SPACING.gutter,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: PALETTE.divider,
  },
  title: { fontSize: 23, fontWeight: '900', color: PALETTE.text, letterSpacing: -0.4 },
  heroBox: { paddingHorizontal: SPACING.gutter, paddingTop: 14, paddingBottom: 12 },
  bigAvatar: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speechBubble: {
    ...TACTILE_CARD,
    flex: 1,
    borderRadius: 14,
    padding: 12,
    borderBottomWidth: 2,
  },
  quoteTxt: { fontSize: 13, fontWeight: '600', color: PALETTE.textSoft, lineHeight: 19 },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  botName: { fontSize: 19, fontWeight: '900', color: PALETTE.text },
  botElo: { fontSize: 14, fontWeight: '800', color: PALETTE.muted },
  botTitle: { fontSize: 13, color: PALETTE.muted },
  scrollBody: { paddingHorizontal: SPACING.gutter, paddingTop: 4, paddingBottom: 18 },
  tierHeading: { fontSize: 16, fontWeight: '800', color: PALETTE.text, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  botCell: {
    width: '18%',
    minWidth: 60,
    alignItems: 'center',
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: PALETTE.border,
    position: 'relative',
  },
  botCellActive: { borderColor: PALETTE.green, backgroundColor: PALETTE.greenSoft },
  smallAvatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellName: { fontSize: 10, fontWeight: '700', color: PALETTE.text, marginTop: 5 },
  badgeCorner: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomDock: {
    paddingHorizontal: SPACING.gutter,
    paddingTop: 12,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: PALETTE.divider,
    backgroundColor: PALETTE.bg,
    gap: 10,
  },
  rulePill: {
    ...TACTILE_PILL,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  playCta: {
    backgroundColor: PALETTE.green,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: PALETTE.greenDark,
  },
  playCtaTxt: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
