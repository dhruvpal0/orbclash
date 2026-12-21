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
      ? '1v1'
      : opts.maxPlayers === 4 && opts.timeControlId === 'blitz_3_0'
      ? '1v3 King Box'
      : `King Box (${opts.maxPlayers}P)`;
  const wallLabel =
    opts.wallsPerPlayer === UNLIMITED_WALLS
      ? 'Unlimited Walls'
      : `${opts.wallsPerPlayer} Walls`;
  return `${tcLabel} · ${modeLabel} (${wallLabel})`;
}

interface TimeOptionsModalProps {
  visible: boolean;
  value: MatchOptionsValue;
  modeScope?: 'online' | 'offline';
  title?: string;
  submitLabel?: string;
  onClose: () => void;
  onDone: (next: MatchOptionsValue) => void;
}

export const TimeOptionsModal: React.FC<TimeOptionsModalProps> = ({
  visible,
  value,
  modeScope = 'online',
  title = 'Match Options',
  submitLabel = 'Done',
  onClose,
  onDone,
}) => {
  const { tokens, colorMode } = useAppTheme();
  const [draft, setDraft] = useState<MatchOptionsValue>(value);
  const subSurfaceBg = colorMode === 'dark' ? tokens.pillBg : '#E7E4DC';

  useEffect(() => {
    if (visible) {
      if (modeScope === 'online') {
        setDraft({
          gameMode: value.gameMode === 'center_rush' ? 'center_rush' : 'classic_1v1',
          maxPlayers: value.gameMode === 'center_rush' ? 4 : 2,
          timeControlId: 'blitz_3_0',
          wallsPerPlayer: value.wallsPerPlayer === 15 ? 15 : 10,
        });
      } else {
        setDraft({
          gameMode: value.gameMode === 'center_rush' ? 'center_rush' : 'classic_1v1',
          maxPlayers: value.gameMode === 'center_rush' ? Math.max(2, Math.min(4, value.maxPlayers)) : 2,
          timeControlId: value.timeControlId === 'untimed' ? 'untimed' : 'blitz_3_0',
          wallsPerPlayer: value.wallsPerPlayer === 15 ? 15 : 10,
        });
      }
    }
  }, [visible, value, modeScope]);

  const setOfflineMode = (gameMode: 'classic_1v1' | 'center_rush') => {
    setDraft((prev) => ({
      ...prev,
      gameMode,
      maxPlayers: gameMode === 'classic_1v1' ? 2 : Math.max(2, Math.min(4, prev.maxPlayers || 4)),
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
            {/* Section 1: Match Type */}
            <View style={styles.section}>
              <View style={styles.secHead}>
                <FlagIcon size={18} color={PALETTE.green} />
                <Text style={[styles.secTitle, { color: tokens.text }]}>Match Type</Text>
              </View>

              {modeScope === 'online' ? (
                <View style={[styles.track, { backgroundColor: tokens.pillBg, borderColor: tokens.border }]}>
                  {(
                    [
                      { id: 'classic_1v1', maxPlayers: 2, label: '3 min · 1v1' },
                      { id: 'center_rush', maxPlayers: 4, label: '3 min · 1v3 (King Box)' },
                    ] as const
                  ).map((opt) => {
                    const active = draft.gameMode === opt.id;
                    return (
                      <TouchableOpacity
                        key={opt.id}
                        style={[styles.trackBtn, active && styles.trackBtnActive]}
                        onPress={() =>
                          setDraft((prev) => ({
                            ...prev,
                            gameMode: opt.id,
                            maxPlayers: opt.maxPlayers,
                            timeControlId: 'blitz_3_0',
                          }))
                        }
                        activeOpacity={0.85}
                      >
                        <Text
                          style={[
                            styles.trackTxt,
                            { color: tokens.textSoft },
                            active && styles.trackTxtActive,
                          ]}
                        >
                          {opt.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ) : (
                <View style={[styles.track, { backgroundColor: tokens.pillBg, borderColor: tokens.border }]}>
                  {(
                    [
                      ['classic_1v1', 'Classic 1v1 (2P)'],
                      ['center_rush', 'King Box (2–4P)'],
                    ] as const
                  ).map(([id, label]) => {
                    const active = draft.gameMode === id;
                    return (
                      <TouchableOpacity
                        key={id}
                        style={[styles.trackBtn, active && styles.trackBtnActive]}
                        onPress={() => setOfflineMode(id)}
                        activeOpacity={0.85}
                      >
                        <Text
                          style={[
                            styles.trackTxt,
                            { color: tokens.textSoft },
                            active && styles.trackTxtActive,
                          ]}
                        >
                          {label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>

            {/* Manual 2, 3, or 4 Players for Offline King Box */}
            {modeScope === 'offline' && draft.gameMode === 'center_rush' && (
              <View style={styles.section}>
                <View style={styles.secHead}>
                  <FriendsIcon size={18} color={PALETTE.green} />
                  <Text style={[styles.secTitle, { color: tokens.text }]}>Players (King Box)</Text>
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
                        <Text
                          style={[
                            styles.trackTxt,
                            { color: tokens.textSoft },
                            active && styles.trackTxtActive,
                          ]}
                        >
                          {count} Players
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Section 2: Walls */}
            <View style={styles.section}>
              <View style={styles.secHead}>
                <GridSquaresIcon size={18} color={PALETTE.green} />
                <Text style={[styles.secTitle, { color: tokens.text }]}>Walls per Player</Text>
              </View>
              <View style={[styles.track, { backgroundColor: tokens.pillBg, borderColor: tokens.border }]}>
                {(
                  [
                    [10, '10 Walls'],
                    [15, '15 Walls'],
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
                      <Text
                        style={[
                          styles.trackTxt,
                          { color: tokens.textSoft },
                          active && styles.trackTxtActive,
                        ]}
                      >
                        {label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Section 3: Time Control (Offline optional toggle; Online locked cleanly to 3 min) */}
            {modeScope === 'offline' ? (
              <View style={styles.section}>
                <View style={styles.secHead}>
                  <ClockIcon size={18} color={PALETTE.green} />
                  <Text style={[styles.secTitle, { color: tokens.text }]}>Timer</Text>
                </View>
                <View style={[styles.track, { backgroundColor: tokens.pillBg, borderColor: tokens.border }]}>
                  <TouchableOpacity
                    style={[styles.trackBtn, draft.timeControlId === 'untimed' && styles.trackBtnActive]}
                    onPress={() => setDraft((prev) => ({ ...prev, timeControlId: 'untimed' }))}
                    activeOpacity={0.85}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <NoTimerIcon
                        size={16}
                        color={draft.timeControlId === 'untimed' ? '#FFFFFF' : tokens.textSoft}
                      />
                      <Text
                        style={[
                          styles.trackTxt,
                          { color: tokens.textSoft },
                          draft.timeControlId === 'untimed' && styles.trackTxtActive,
                        ]}
                      >
                        No Timer
                      </Text>
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.trackBtn, draft.timeControlId === 'blitz_3_0' && styles.trackBtnActive]}
                    onPress={() => setDraft((prev) => ({ ...prev, timeControlId: 'blitz_3_0' }))}
                    activeOpacity={0.85}
                  >
                    <Text
                      style={[
                        styles.trackTxt,
                        { color: tokens.textSoft },
                        draft.timeControlId === 'blitz_3_0' && styles.trackTxtActive,
                      ]}
                    >
                      3 min
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={[styles.noTimerBtn, { backgroundColor: subSurfaceBg, borderColor: tokens.border }]}>
                <ClockIcon size={17} color={PALETTE.green} />
                <Text style={[styles.noTimerTxt, { color: tokens.text }]}>
                  Standard Clock: 3 min per player
                </Text>
              </View>
            )}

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
