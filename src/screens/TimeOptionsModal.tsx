import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  GameModeId,
  TIME_CONTROLS,
  TimeControlId,
  UNLIMITED_WALLS,
} from '@orbclash/shared';
import {
  BackArrowIcon,
  BoltIcon,
  ClockIcon,
  FlagIcon,
  FriendsIcon,
  GridSquaresIcon,
  NoTimerIcon,
} from '../components/Icons';
import { ScreenContainer } from '../components/ScreenContainer';
import { PALETTE, SPACING, useAppTheme } from '../theme';

export interface MatchOptionsValue {
  gameMode: GameModeId;
  wallsPerPlayer: number; // 10 | 15 | UNLIMITED_WALLS (-1)
  timeControlId: TimeControlId;
  maxPlayers: number; // 2 | 3 | 4
}

export function formatMatchOptionsSummary(opts: MatchOptionsValue): string {
  const tcLabel = TIME_CONTROLS[opts.timeControlId]?.label ?? '3 min';
  const modeLabel =
    opts.gameMode === 'classic_1v1'
      ? 'Classic 1v1'
      : opts.gameMode === 'center_rush'
      ? `Center King (${opts.maxPlayers}P)`
      : `Race (${opts.maxPlayers}P)`;
  const wallLabel =
    opts.wallsPerPlayer === UNLIMITED_WALLS
      ? 'Unlimited Walls'
      : `${opts.wallsPerPlayer} Walls`;
  return `${tcLabel} · ${modeLabel} (${wallLabel})`;
}

interface TimeOptionsModalProps {
  visible: boolean;
  value: MatchOptionsValue;
  title?: string;
  submitLabel?: string;
  onClose: () => void;
  onDone: (next: MatchOptionsValue) => void;
}

export const TimeOptionsModal: React.FC<TimeOptionsModalProps> = ({
  visible,
  value,
  title = 'Time & Options',
  submitLabel = 'Done',
  onClose,
  onDone,
}) => {
  const { tokens, colorMode } = useAppTheme();
  const [draft, setDraft] = useState<MatchOptionsValue>(value);
  const subSurfaceBg = colorMode === 'dark' ? tokens.pillBg : '#E7E4DC';
  const timeBoxBg = colorMode === 'dark' ? tokens.card : '#EFEDE6';

  useEffect(() => {
    if (visible) setDraft(value);
  }, [visible, value]);

  const setMode = (gameMode: GameModeId) => {
    setDraft((prev) => ({
      ...prev,
      gameMode,
      maxPlayers: gameMode === 'classic_1v1' ? 2 : Math.max(2, prev.maxPlayers),
    }));
  };

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent>
      <SafeAreaProvider>
        <ScreenContainer top bottom style={[styles.root, { backgroundColor: tokens.bg }]}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.backHit} activeOpacity={0.7}>
              <BackArrowIcon size={22} color={tokens.text} />
            </TouchableOpacity>
            <Text style={[styles.title, { color: tokens.text }]}>{title}</Text>
            <View style={{ width: 30 }} />
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            {/* Section 1: Match Mode */}
            <View style={styles.section}>
              <View style={styles.secHead}>
                <FlagIcon size={18} color={PALETTE.green} />
                <Text style={[styles.secTitle, { color: tokens.text }]}>Match Mode</Text>
              </View>
              <View style={[styles.track, { backgroundColor: tokens.pillBg, borderColor: tokens.border }]}>
                {(
                  [
                    ['classic_1v1', 'Classic 1v1'],
                    ['center_rush', 'Center King'],
                    ['race_mode', 'Race'],
                  ] as const
                ).map(([id, label]) => {
                  const active = draft.gameMode === id;
                  return (
                    <TouchableOpacity
                      key={id}
                      style={[styles.trackBtn, active && styles.trackBtnActive]}
                      onPress={() => setMode(id)}
                      activeOpacity={0.85}
                    >
                      <Text style={[styles.trackTxt, { color: tokens.textSoft }, active && styles.trackTxtActive]}>
                        {label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Players Count (shown cleanly for 2–4P modes Center Rush & Race) */}
            {draft.gameMode !== 'classic_1v1' && (
              <View style={styles.section}>
                <View style={styles.secHead}>
                  <FriendsIcon size={18} color={PALETTE.green} />
                  <Text style={[styles.secTitle, { color: tokens.text }]}>Players</Text>
                </View>
                <View style={[styles.track, { backgroundColor: tokens.pillBg, borderColor: tokens.border }]}>
                  {[2, 3, 4].map((count) => {
                    const active = draft.maxPlayers === count;
                    return (
                      <TouchableOpacity
                        key={count}
                        style={[styles.trackBtn, active && styles.trackBtnActive]}
                        onPress={() => setDraft((prev) => ({ ...prev, maxPlayers: count }))}
                        activeOpacity={0.85}
                      >
                        <Text style={[styles.trackTxt, { color: tokens.textSoft }, active && styles.trackTxtActive]}>
                          {count} Players
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Section 2: Walls (10 Walls | 15 Walls | Unlimited) */}
            <View style={styles.section}>
              <View style={styles.secHead}>
                <GridSquaresIcon size={18} color={PALETTE.green} />
                <Text style={[styles.secTitle, { color: tokens.text }]}>Walls</Text>
              </View>
              <View style={[styles.track, { backgroundColor: tokens.pillBg, borderColor: tokens.border }]}>
                {(
                  [
                    [10, '10 Walls'],
                    [15, '15 Walls'],
                    [UNLIMITED_WALLS, 'Unlimited'],
                  ] as const
                ).map(([val, label]) => {
                  const active = draft.wallsPerPlayer === val;
                  return (
                    <TouchableOpacity
                      key={label}
                      style={[styles.trackBtn, active && styles.trackBtnActive]}
                      onPress={() => setDraft((prev) => ({ ...prev, wallsPerPlayer: val }))}
                      activeOpacity={0.85}
                    >
                      <Text style={[styles.trackTxt, { color: tokens.textSoft }, active && styles.trackTxtActive]}>
                        {label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Section 3: Time Control */}
            <View style={styles.section}>
              <View style={styles.secHead}>
                <ClockIcon size={18} color={PALETTE.green} />
                <Text style={[styles.secTitle, { color: tokens.text }]}>Time Control</Text>
              </View>

              <View style={[styles.timeBox, { backgroundColor: timeBoxBg, borderColor: tokens.border }]}>
                <View style={styles.timeCols}>
                  {/* BULLET Group */}
                  <View style={{ flex: 1 }}>
                    <View style={styles.groupHead}>
                      <BoltIcon size={14} color="#D97706" />
                      <Text style={[styles.groupLbl, { color: tokens.muted }]}>BULLET</Text>
                    </View>
                    <View style={[styles.miniTrack, { backgroundColor: subSurfaceBg, borderColor: tokens.borderStrong }]}>
                      {(
                        [
                          ['bullet_1_0', '1 min'],
                          ['bullet_1_1', '1 + 1'],
                        ] as const
                      ).map(([id, label]) => {
                        const active = draft.timeControlId === id;
                        return (
                          <TouchableOpacity
                            key={id}
                            style={[styles.miniBtn, active && styles.trackBtnActive]}
                            onPress={() => setDraft((prev) => ({ ...prev, timeControlId: id }))}
                            activeOpacity={0.85}
                          >
                            <Text style={[styles.miniTxt, { color: tokens.textSoft }, active && styles.trackTxtActive]}>
                              {label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  {/* RAPID Group */}
                  <View style={{ flex: 1 }}>
                    <View style={styles.groupHead}>
                      <ClockIcon size={14} color={PALETTE.green} />
                      <Text style={[styles.groupLbl, { color: tokens.muted }]}>RAPID</Text>
                    </View>
                    <View style={[styles.miniTrack, { backgroundColor: subSurfaceBg, borderColor: tokens.borderStrong }]}>
                      {(
                        [
                          ['blitz_3_0', '3 min'],
                          ['blitz_5_0', '5 min'],
                        ] as const
                      ).map(([id, label]) => {
                        const active = draft.timeControlId === id;
                        return (
                          <TouchableOpacity
                            key={id}
                            style={[styles.miniBtn, active && styles.trackBtnActive]}
                            onPress={() => setDraft((prev) => ({ ...prev, timeControlId: id }))}
                            activeOpacity={0.85}
                          >
                            <Text style={[styles.miniTxt, { color: tokens.textSoft }, active && styles.trackTxtActive]}>
                              {label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                </View>

                {/* No Timer Full-Width Option */}
                <TouchableOpacity
                  style={[
                    styles.noTimerBtn,
                    { backgroundColor: subSurfaceBg, borderColor: tokens.borderStrong },
                    draft.timeControlId === 'untimed' && styles.noTimerActive,
                  ]}
                  onPress={() => setDraft((prev) => ({ ...prev, timeControlId: 'untimed' }))}
                  activeOpacity={0.85}
                >
                  <NoTimerIcon
                    size={17}
                    color={draft.timeControlId === 'untimed' ? '#FFFFFF' : tokens.textSoft}
                  />
                  <Text
                    style={[
                      styles.noTimerTxt,
                      { color: tokens.textSoft },
                      draft.timeControlId === 'untimed' && { color: '#FFFFFF' },
                    ]}
                  >
                    No Timer
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Primary Green Done CTA */}
            <TouchableOpacity
              style={styles.doneBtn}
              activeOpacity={0.85}
              onPress={() => onDone(draft)}
            >
              <Text style={styles.doneBtnTxt}>{submitLabel}</Text>
            </TouchableOpacity>
          </ScrollView>
        </ScreenContainer>
      </SafeAreaProvider>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.gutter,
    paddingTop: 10,
    paddingBottom: 14,
  },
  backHit: { padding: 4, marginLeft: -4 },
  title: { fontSize: 19, fontWeight: '900', color: PALETTE.text, letterSpacing: -0.3 },
  body: {
    paddingHorizontal: SPACING.gutter,
    paddingTop: 8,
    paddingBottom: 32,
    gap: 20,
  },
  section: { gap: 10 },
  secHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  secTitle: { fontSize: 15, fontWeight: '800', color: PALETTE.text },
  track: {
    flexDirection: 'row',
    padding: 5,
    borderRadius: 16,
    backgroundColor: PALETTE.pillBg,
    borderWidth: 1,
    borderColor: PALETTE.border,
  },
  trackBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackBtnActive: {
    backgroundColor: PALETTE.charcoal,
  },
  trackTxt: { fontSize: 14, fontWeight: '800', color: PALETTE.textSoft },
  trackTxtActive: { color: '#FFFFFF' },
  timeBox: {
    backgroundColor: '#EFEDE6',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: PALETTE.border,
    padding: 14,
    gap: 12,
  },
  timeCols: {
    flexDirection: 'row',
    gap: 10,
  },
  groupHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 8,
    paddingLeft: 2,
  },
  groupLbl: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
    color: PALETTE.muted,
  },
  miniTrack: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    backgroundColor: '#E7E4DC',
    borderWidth: 1,
    borderColor: PALETTE.borderStrong,
  },
  miniBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniTxt: { fontSize: 13, fontWeight: '800', color: PALETTE.textSoft },
  noTimerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
    backgroundColor: '#E7E4DC',
    borderWidth: 1,
    borderColor: PALETTE.borderStrong,
  },
  noTimerActive: {
    backgroundColor: PALETTE.charcoal,
    borderColor: PALETTE.charcoal,
  },
  noTimerTxt: { fontSize: 14, fontWeight: '800', color: PALETTE.textSoft },
  doneBtn: {
    backgroundColor: PALETTE.green,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: PALETTE.greenDark,
    marginTop: 4,
  },
  doneBtnTxt: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
});
