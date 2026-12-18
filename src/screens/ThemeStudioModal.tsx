import React, { useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  BOARD_THEMES,
  CARD_THEMES,
  isThemeUnlocked,
} from '@orbclash/shared';
import {
  BackArrowIcon,
  DiamondIcon,
  LockIcon,
  MoonIcon,
  SunIcon,
} from '../components/Icons';
import { ScreenContainer } from '../components/ScreenContainer';
import {
  AppColorMode,
  cardSurfaceStyle,
  CUSTOM_BOARD_COLORS,
  CUSTOM_WALL_COLORS,
  SPACING,
  useAppTheme,
} from '../theme';

interface ThemeStudioModalProps {
  visible: boolean;
  userRating: number;
  isPremium: boolean;
  ownedIds: string[];
  activeBoardThemeId: string;
  activeCardThemeId: string;
  customBoardColor: string | null;
  customWallColor: string | null;
  onChangeColorMode: (mode: AppColorMode) => void;
  onSelectBoardTheme: (id: string) => void;
  onSelectCardTheme: (id: string) => void;
  onSelectCustomBoardColor: (color: string | null) => void;
  onSelectCustomWallColor: (color: string | null) => void;
  onOpenPremium: () => void;
  onClose: () => void;
}

export const ThemeStudioModal: React.FC<ThemeStudioModalProps> = ({
  visible,
  userRating,
  isPremium,
  ownedIds,
  activeBoardThemeId,
  activeCardThemeId,
  customBoardColor,
  customWallColor,
  onChangeColorMode,
  onSelectBoardTheme,
  onSelectCardTheme,
  onSelectCustomBoardColor,
  onSelectCustomWallColor,
  onOpenPremium,
  onClose,
}) => {
  const { tokens, colorMode } = useAppTheme();
  const [tab, setTab] = useState<'boards' | 'cards' | 'colors'>('boards');
  const cardStyle = cardSurfaceStyle(tokens);

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent>
      <SafeAreaProvider>
        <ScreenContainer top bottom style={{ backgroundColor: tokens.bg }}>
          <View style={[styles.header, { borderBottomColor: tokens.divider }]}>
            <TouchableOpacity onPress={onClose} style={{ padding: 4 }} activeOpacity={0.7}>
              <BackArrowIcon size={22} color={tokens.text} />
            </TouchableOpacity>
            <Text style={[styles.title, { color: tokens.text }]}>Themes &amp; Appearance</Text>
            <View style={{ width: 28 }} />
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            {/* Global Light / Dark App Mode Card */}
            <View style={[cardStyle, { padding: 16 }]}>
              <Text style={[styles.secKicker, { color: tokens.muted }]}>APP APPEARANCE</Text>
              <View style={[styles.modeSwitch, { backgroundColor: tokens.pillBg, borderColor: tokens.border }]}>
                <TouchableOpacity
                  style={[
                    styles.modeBtn,
                    colorMode === 'light' && { backgroundColor: tokens.charcoal },
                  ]}
                  onPress={() => onChangeColorMode('light')}
                >
                  <SunIcon size={16} color={colorMode === 'light' ? '#FBBF24' : tokens.muted} />
                  <Text
                    style={{
                      fontWeight: '800',
                      fontSize: 13,
                      color: colorMode === 'light' ? '#FFFFFF' : tokens.textSoft,
                    }}
                  >
                    Light Mode
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.modeBtn,
                    colorMode === 'dark' && { backgroundColor: tokens.charcoal },
                  ]}
                  onPress={() => onChangeColorMode('dark')}
                >
                  <MoonIcon size={16} color={colorMode === 'dark' ? '#60A5FA' : tokens.muted} />
                  <Text
                    style={{
                      fontWeight: '800',
                      fontSize: 13,
                      color: colorMode === 'dark' ? '#FFFFFF' : tokens.textSoft,
                    }}
                  >
                    Dark Mode
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Quick 1-Tap Signature Combinations */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, paddingVertical: 2 }}
            >
              {[
                {
                  id: 'vibe-ivory',
                  label: '☀️ Ivory Classic',
                  mode: 'light' as AppColorMode,
                  boardId: 'board-ivory',
                  cardId: 'card-ivory',
                  dot: '#4F9E24',
                },
                {
                  id: 'vibe-oak',
                  label: '🪵 Warm Oak',
                  mode: 'light' as AppColorMode,
                  boardId: 'board-wood-oak',
                  cardId: 'card-slate',
                  dot: '#B45309',
                },
                {
                  id: 'vibe-coffee',
                  label: '☕ Espresso Lounge',
                  mode: 'dark' as AppColorMode,
                  boardId: 'board-coffee',
                  cardId: 'card-coffee',
                  dot: '#C26D2D',
                },
                {
                  id: 'vibe-cyber',
                  label: '🌌 Cyber Neon',
                  mode: 'dark' as AppColorMode,
                  boardId: 'board-cyber-neon',
                  cardId: 'card-aurora',
                  dot: '#EC4899',
                },
              ].map((vibe) => {
                const bt = BOARD_THEMES.find((b) => b.id === vibe.boardId);
                const ct = CARD_THEMES.find((c) => c.id === vibe.cardId);
                const unlocked =
                  (!bt || isThemeUnlocked(bt, userRating, isPremium, ownedIds)) &&
                  (!ct || isThemeUnlocked(ct, userRating, isPremium, ownedIds));
                return (
                  <TouchableOpacity
                    key={vibe.id}
                    style={[
                      styles.vibeChip,
                      {
                        backgroundColor: tokens.card,
                        borderColor:
                          activeBoardThemeId === vibe.boardId &&
                          activeCardThemeId === vibe.cardId &&
                          colorMode === vibe.mode
                            ? tokens.green
                            : tokens.border,
                      },
                    ]}
                    activeOpacity={0.82}
                    onPress={() => {
                      if (!unlocked) {
                        onOpenPremium();
                        return;
                      }
                      onChangeColorMode(vibe.mode);
                      onSelectBoardTheme(vibe.boardId);
                      onSelectCardTheme(vibe.cardId);
                    }}
                  >
                    <View style={[styles.vibeDot, { backgroundColor: vibe.dot }]} />
                    <Text style={{ fontSize: 12, fontWeight: '800', color: tokens.text }}>
                      {vibe.label}
                    </Text>
                    {!unlocked && <LockIcon size={10} color={tokens.amberDark} />}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Sub-Tabs: Board Themes | Card Themes | Custom Colors */}
            <View style={[styles.modeSwitch, { backgroundColor: tokens.pillBg, borderColor: tokens.border }]}>
              {(
                [
                  ['boards', `Boards (${BOARD_THEMES.length})`],
                  ['cards', `Cards (${CARD_THEMES.length})`],
                  ['colors', 'Custom Colors'],
                ] as const
              ).map(([id, lbl]) => {
                const active = tab === id;
                return (
                  <TouchableOpacity
                    key={id}
                    style={[styles.modeBtn, active && { backgroundColor: tokens.green }]}
                    onPress={() => setTab(id)}
                  >
                    <Text
                      style={{
                        fontWeight: '800',
                        fontSize: 12,
                        color: active ? '#FFFFFF' : tokens.textSoft,
                      }}
                    >
                      {lbl}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* ELO Progress Banner */}
            <View style={[styles.infoPill, { backgroundColor: tokens.blueSoft }]}>
              <Text style={{ fontSize: 12, fontWeight: '700', color: tokens.blue }}>
                Your Rating: {userRating} ELO · First 2 themes are FREE! Unlock more by raising ELO or with Premium.
              </Text>
            </View>

            {tab === 'boards' && (
              <View style={styles.grid}>
                {BOARD_THEMES.map((bt) => {
                  const unlocked = isThemeUnlocked(bt, userRating, isPremium, ownedIds);
                  const active = activeBoardThemeId === bt.id;
                  return (
                    <TouchableOpacity
                      key={bt.id}
                      style={[
                        cardStyle,
                        styles.themeCard,
                        active && { borderColor: tokens.green, borderBottomColor: tokens.green },
                        !unlocked && { opacity: 0.78 },
                      ]}
                      activeOpacity={0.85}
                      onPress={() => {
                        if (unlocked) onSelectBoardTheme(bt.id);
                        else onOpenPremium();
                      }}
                    >
                      {/* Mini 3x3 Board Checkerboard + Top/Bottom Goal Strips Preview */}
                      <View
                        style={[
                          styles.boardSwatch,
                          {
                            backgroundColor: bt.frameBg,
                            borderColor: bt.animated ? bt.accentGlow ?? '#38BDF8' : bt.cellStroke,
                          },
                        ]}
                      >
                        <View
                          style={{
                            width: 44,
                            height: 3,
                            borderRadius: 2,
                            backgroundColor: bt.topGoalBg,
                            marginBottom: 3,
                          }}
                        />
                        <View style={styles.miniGrid}>
                          {Array.from({ length: 9 }).map((_, i) => (
                            <View
                              key={i}
                              style={{
                                width: 12,
                                height: 12,
                                borderRadius: 3,
                                backgroundColor:
                                  i === 4 && bt.kingBoxBg
                                    ? bt.kingBoxBg
                                    : i % 2 === 1 && bt.cellAltBg
                                    ? bt.cellAltBg
                                    : bt.cellBg,
                              }}
                            />
                          ))}
                        </View>
                        <View
                          style={{
                            width: 44,
                            height: 3,
                            borderRadius: 2,
                            backgroundColor: bt.bottomGoalBg,
                            marginTop: 3,
                          }}
                        />
                        {bt.animated && (
                          <View style={styles.animBadge}>
                            <Text style={{ fontSize: 9, fontWeight: '900', color: '#fff' }}>ANIM</Text>
                          </View>
                        )}
                      </View>

                      <Text style={{ fontSize: 14, fontWeight: '800', color: tokens.text, marginTop: 8 }}>
                        {bt.name}
                      </Text>
                      <Text style={{ fontSize: 11, color: tokens.muted, marginTop: 2 }} numberOfLines={1}>
                        {bt.subtitle}
                      </Text>

                      <View style={{ marginTop: 8 }}>
                        {active ? (
                          <View style={[styles.statusChip, { backgroundColor: tokens.green }]}>
                            <Text style={styles.statusChipTxt}>✓ Equipped</Text>
                          </View>
                        ) : unlocked ? (
                          <View style={[styles.statusChip, { backgroundColor: tokens.pillBg }]}>
                            <Text style={[styles.statusChipTxt, { color: tokens.textSoft }]}>
                              {bt.isFree ? 'FREE · Tap to Use' : 'Unlocked · Use'}
                            </Text>
                          </View>
                        ) : (
                          <View style={[styles.statusChip, { backgroundColor: tokens.amberSoft }]}>
                            {bt.isPremiumOnly ? (
                              <DiamondIcon size={11} />
                            ) : (
                              <LockIcon size={10} color={tokens.amberDark} />
                            )}
                            <Text style={[styles.statusChipTxt, { color: tokens.amberDark }]}>
                              {bt.isPremiumOnly
                                ? 'Premium Only'
                                : `${bt.requiredElo} ELO or Premium`}
                            </Text>
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {tab === 'cards' && (
              <View style={styles.grid}>
                {CARD_THEMES.map((ct) => {
                  const unlocked = isThemeUnlocked(ct, userRating, isPremium, ownedIds);
                  const active = activeCardThemeId === ct.id;
                  const previewBg = colorMode === 'dark' ? ct.darkCardBg : ct.lightCardBg;
                  const previewPageBg =
                    colorMode === 'dark' ? (ct.darkBg ?? previewBg) : (ct.lightBg ?? previewBg);
                  const previewBorder = colorMode === 'dark' ? ct.darkBorder : ct.lightBorder;
                  const previewBottom =
                    colorMode === 'dark' ? ct.darkBottomBorder : ct.lightBottomBorder;
                  const previewText = colorMode === 'dark' ? '#F8FAFC' : '#1C1B18';
                  const previewMuted = colorMode === 'dark' ? '#94A3B8' : '#64748B';

                  return (
                    <TouchableOpacity
                      key={ct.id}
                      style={[
                        styles.themeCard,
                        {
                          backgroundColor: previewBg,
                          borderRadius: 18,
                          borderWidth: 1.5,
                          borderColor: active ? tokens.green : previewBorder,
                          borderBottomWidth: 3.5,
                          borderBottomColor: active ? tokens.green : previewBottom,
                        },
                        !unlocked && { opacity: 0.78 },
                      ]}
                      activeOpacity={0.85}
                      onPress={() => {
                        if (unlocked) onSelectCardTheme(ct.id);
                        else onOpenPremium();
                      }}
                    >
                      {/* 4-Dot Full Palette Swatch Strip */}
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <View style={{ flexDirection: 'row', gap: 4 }}>
                          <View style={[styles.swatchDot, { backgroundColor: previewPageBg, borderColor: previewBorder }]} />
                          <View style={[styles.swatchDot, { backgroundColor: previewBg, borderColor: previewBorder }]} />
                          <View style={[styles.swatchDot, { backgroundColor: ct.primaryBtn ?? ct.accentColor }]} />
                          <View style={[styles.swatchDot, { backgroundColor: ct.accentColor }]} />
                        </View>
                        <Text style={{ fontSize: 10, fontWeight: '800', color: ct.accentColor }}>
                          {ct.isFree ? 'FREE' : ct.animated ? 'ANIM' : ct.category.toUpperCase()}
                        </Text>
                      </View>

                      <Text style={{ fontSize: 15, fontWeight: '900', color: previewText, marginTop: 9 }}>
                        {ct.name}
                      </Text>
                      <Text style={{ fontSize: 11, color: previewMuted, marginTop: 2 }} numberOfLines={1}>
                        {ct.subtitle}
                      </Text>

                      <View style={{ marginTop: 10 }}>
                        {active ? (
                          <View style={[styles.statusChip, { backgroundColor: ct.primaryBtn ?? tokens.green }]}>
                            <Text style={styles.statusChipTxt}>✓ Active Theme</Text>
                          </View>
                        ) : unlocked ? (
                          <View style={[styles.statusChip, { backgroundColor: previewPageBg }]}>
                            <Text style={[styles.statusChipTxt, { color: previewText }]}>
                              Apply Theme
                            </Text>
                          </View>
                        ) : (
                          <View style={[styles.statusChip, { backgroundColor: ct.badgeBg }]}>
                            {ct.isPremiumOnly ? (
                              <DiamondIcon size={11} />
                            ) : (
                              <LockIcon size={10} color={ct.badgeText} />
                            )}
                            <Text style={[styles.statusChipTxt, { color: ct.badgeText }]}>
                              {ct.isPremiumOnly
                                ? 'Premium Only'
                                : `${ct.requiredElo} ELO or Premium`}
                            </Text>
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {tab === 'colors' && (
              <View style={{ gap: 14 }}>
                <View style={[cardStyle, { padding: 16 }]}>
                  <Text style={[styles.secKicker, { color: tokens.muted }]}>
                    CUSTOM BOARD FRAME COLOR
                  </Text>
                  <View style={styles.colorWrap}>
                    {CUSTOM_BOARD_COLORS.map((c) => {
                      const active = customBoardColor === c.color;
                      return (
                        <TouchableOpacity
                          key={c.label}
                          style={[
                            styles.colorChip,
                            { backgroundColor: tokens.pillBg, borderColor: active ? tokens.green : tokens.border },
                          ]}
                          onPress={() => onSelectCustomBoardColor(c.color)}
                        >
                          <View
                            style={{
                              width: 18,
                              height: 18,
                              borderRadius: 9,
                              backgroundColor: c.color ?? '#E6E2D8',
                              borderWidth: 1,
                              borderColor: '#94A3B8',
                            }}
                          />
                          <Text style={{ fontSize: 12, fontWeight: '700', color: tokens.text }}>
                            {c.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>

                <View style={[cardStyle, { padding: 16 }]}>
                  <Text style={[styles.secKicker, { color: tokens.muted }]}>
                    CUSTOM WALL ENERGY COLOR
                  </Text>
                  <View style={styles.colorWrap}>
                    {CUSTOM_WALL_COLORS.map((c) => {
                      const active = customWallColor === c.color;
                      return (
                        <TouchableOpacity
                          key={c.label}
                          style={[
                            styles.colorChip,
                            { backgroundColor: tokens.pillBg, borderColor: active ? tokens.green : tokens.border },
                          ]}
                          onPress={() => onSelectCustomWallColor(c.color)}
                        >
                          <View
                            style={{
                              width: 18,
                              height: 18,
                              borderRadius: 9,
                              backgroundColor: c.color ?? '#2563EB',
                            }}
                          />
                          <Text style={{ fontSize: 12, fontWeight: '700', color: tokens.text }}>
                            {c.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </View>
            )}
          </ScrollView>
        </ScreenContainer>
      </SafeAreaProvider>
    </Modal>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.gutter,
    paddingTop: 10,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  title: { fontSize: 19, fontWeight: '900' },
  body: { paddingHorizontal: SPACING.gutter, paddingTop: 16, paddingBottom: 32, gap: 14 },
  secKicker: { fontSize: 11, fontWeight: '800', letterSpacing: 0.8, marginBottom: 10 },
  modeSwitch: {
    flexDirection: 'row',
    padding: 5,
    borderRadius: 15,
    borderWidth: 1,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 11,
  },
  infoPill: { paddingHorizontal: 13, paddingVertical: 10, borderRadius: 12 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  themeCard: {
    width: '48.5%',
    padding: 13,
  },
  boardSwatch: {
    height: 76,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  miniGrid: {
    width: 42,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
  },
  vibeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  vibeDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  swatchDot: {
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  animBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#0284C7',
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 5,
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 5,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  statusChipTxt: { fontSize: 11, fontWeight: '800', color: '#FFFFFF' },
  colorWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  colorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 11,
    borderWidth: 1.5,
  },
});
