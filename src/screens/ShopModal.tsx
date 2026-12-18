import React, { useMemo, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Svg, { Circle, Rect } from 'react-native-svg';
import type { ShopCategory, ShopItem } from '@orbclash/shared';
import {
  BackArrowIcon,
  BagIcon,
  BoxIcon,
  CoinIcon,
  DiamondIcon,
  EyeIcon,
  FlameIcon,
  GlossyOrbGraphic,
  MembersDesignPreviews,
  PaletteIcon,
  PerkBadge,
  RibbonIcon,
} from '../components/Icons';
import { ScreenContainer } from '../components/ScreenContainer';
import type { MobileUser } from '../services/api';
import { cardSurfaceStyle, PALETTE, SPACING, TACTILE_CARD, useAppTheme } from '../theme';

interface ShopModalProps {
  visible: boolean;
  initialTab: 'inventory' | 'shop' | 'premium';
  user: MobileUser | null;
  items: ShopItem[];
  ownedIds: string[];
  premiumPricing: {
    monthlyPriceInr: number;
    yearlyPriceInr: number;
    monthlyOrbsGrant: number;
    monthlyFlameSaves: number;
  };
  onClose: () => void;
  onBuy: (itemId: string) => Promise<void>;
  onEquip: (itemId: string, slot: '1st' | '2nd') => Promise<void>;
  onSubscribe: () => Promise<void>;
  onRequireAuth: () => void;
}

const SHOP_CATS: Array<{ id: ShopCategory; label: string }> = [
  { id: 'orbs', label: 'Orbs' },
  { id: 'walls', label: 'Walls' },
  { id: 'boards', label: 'Boards' },
  { id: 'cards', label: 'Cards' },
  { id: 'avatars', label: 'Avatars' },
  { id: 'frames', label: 'Frames' },
  { id: 'saves', label: 'Saves' },
];

const INV_CATS: Array<{ id: ShopCategory; label: string }> = [
  { id: 'orbs', label: 'Orbs' },
  { id: 'walls', label: 'Walls' },
  { id: 'boards', label: 'Boards' },
  { id: 'cards', label: 'Cards' },
  { id: 'avatars', label: 'Avatars' },
  { id: 'frames', label: 'Frames' },
];

const CategoryGlyph: React.FC<{ id: ShopCategory; active: boolean }> = ({ id, active }) => {
  if (id === 'orbs') {
    return <GlossyOrbGraphic color="#2563EB" secondary="#93C5FD" size={22} />;
  }
  if (id === 'walls') {
    return (
      <View style={{ height: 22, justifyContent: 'center' }}>
        <View
          style={{
            width: 20,
            height: 6,
            borderRadius: 3,
            backgroundColor: active ? '#D97706' : '#9A653D',
          }}
        />
      </View>
    );
  }
  if (id === 'boards') {
    return (
      <Svg width={20} height={20} viewBox="0 0 24 24">
        <Rect x="3" y="3" width="8" height="8" rx="2" fill={active ? '#E2C9A2' : '#B79C77'} />
        <Rect x="13" y="3" width="8" height="8" rx="2" fill={active ? '#C9AD82' : '#9F8460'} />
        <Rect x="3" y="13" width="8" height="8" rx="2" fill={active ? '#C9AD82' : '#9F8460'} />
        <Rect x="13" y="13" width="8" height="8" rx="2" fill={active ? '#E2C9A2' : '#B79C77'} />
      </Svg>
    );
  }
  if (id === 'cards') {
    return <PaletteIcon size={19} color={active ? '#FBBF24' : '#78716C'} />;
  }
  if (id === 'avatars') {
    return (
      <View
        style={{
          width: 20,
          height: 20,
          borderRadius: 5,
          backgroundColor: '#1E293B',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ color: '#38BDF8', fontSize: 10, fontWeight: '900' }}>P</Text>
      </View>
    );
  }
  if (id === 'frames') {
    return (
      <Svg width={20} height={20} viewBox="0 0 24 24" fill="none">
        <Circle cx="12" cy="12" r="8" stroke={active ? '#E2E8F0' : '#78716C'} strokeWidth={2.2} />
      </Svg>
    );
  }
  return <FlameIcon size={20} />;
};

const ItemArtwork: React.FC<{ item: ShopItem }> = ({ item }) => {
  if (item.category === 'orbs') {
    return (
      <GlossyOrbGraphic
        color={item.previewColor}
        secondary={item.previewSecondary}
        size={48}
        emoji={item.previewEmoji}
      />
    );
  }
  if (item.category === 'walls') {
    return (
      <View style={{ height: 48, justifyContent: 'center', alignItems: 'center' }}>
        <View
          style={{
            width: 58,
            height: 12,
            borderRadius: 6,
            backgroundColor: item.previewColor,
            borderWidth: 1.5,
            borderColor: item.previewSecondary ?? 'rgba(0,0,0,0.16)',
          }}
        />
      </View>
    );
  }
  if (item.category === 'boards' || item.category === 'cards') {
    return (
      <Svg width={48} height={48} viewBox="0 0 48 48">
        <Rect width="48" height="48" rx="10" fill={item.previewColor} stroke={PALETTE.borderStrong} strokeWidth="1.5" />
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => (
            <Rect
              key={`${r}-${c}`}
              x={6 + c * 13}
              y={6 + r * 13}
              width="10"
              height="10"
              rx="2.5"
              fill={item.previewSecondary ?? '#E5E2D9'}
            />
          ))
        )}
      </Svg>
    );
  }
  if (item.category === 'frames') {
    return (
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          borderWidth: 3.5,
          borderColor: item.previewColor,
          backgroundColor: '#1E293B',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ color: '#38BDF8', fontWeight: '900', fontSize: 16 }}>O</Text>
      </View>
    );
  }
  if (item.category === 'saves') {
    return <FlameIcon size={40} />;
  }
  return (
    <View
      style={{
        width: 46,
        height: 46,
        borderRadius: 12,
        backgroundColor: item.previewColor,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ fontSize: 22 }}>{item.previewEmoji ?? '⚡'}</Text>
    </View>
  );
};

export const ShopModal: React.FC<ShopModalProps> = ({
  visible,
  initialTab,
  user,
  items,
  ownedIds,
  premiumPricing,
  onClose,
  onBuy,
  onEquip,
  onSubscribe,
  onRequireAuth,
}) => {
  const { tokens, colorMode } = useAppTheme();
  const themedCard = cardSurfaceStyle(tokens);
  const [tab, setTab] = useState<'inventory' | 'shop' | 'premium'>(initialTab);
  const [cat, setCat] = useState<ShopCategory>('orbs');
  const [hideOwned, setHideOwned] = useState(false);
  const [plan, setPlan] = useState<'monthly' | 'yearly'>('yearly');
  const [feedback, setFeedback] = useState<string | null>(null);

  React.useEffect(() => {
    setTab(initialTab);
    setFeedback(null);
  }, [initialTab, visible]);

  const activeCats = tab === 'inventory' ? INV_CATS : SHOP_CATS;

  React.useEffect(() => {
    if (tab === 'inventory' && cat === 'saves') setCat('orbs');
  }, [tab, cat]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (item.category !== cat) return false;
      const owned = ownedIds.includes(item.id);
      if (tab === 'inventory') return owned;
      if (hideOwned && owned) return false;
      return true;
    });
  }, [items, cat, tab, ownedIds, hideOwned]);

  // Group items cleanly by subGroup (STANDARD DUO, COUNTRY FLAGS, ELEMENTAL, etc.)
  const groupedSections = useMemo(() => {
    const map = new Map<string, ShopItem[]>();
    for (const item of filteredItems) {
      const list = map.get(item.subGroup) ?? [];
      list.push(item);
      map.set(item.subGroup, list);
    }
    return Array.from(map.entries());
  }, [filteredItems]);

  const handleBuy = async (item: ShopItem) => {
    if (!user) {
      onRequireAuth();
      return;
    }
    try {
      await onBuy(item.id);
      setFeedback(`Purchased ${item.name}!`);
    } catch (e) {
      setFeedback(e instanceof Error ? e.message : 'Purchase failed.');
    }
  };

  const handleEquip = async (item: ShopItem) => {
    if (!user) {
      onRequireAuth();
      return;
    }
    const slot = item.category === 'orbs' && user.equippedOrb1 === item.id ? '2nd' : '1st';
    try {
      await onEquip(item.id, slot);
      setFeedback(`Equipped ${item.name}!`);
    } catch (e) {
      setFeedback(e instanceof Error ? e.message : 'Unable to equip.');
    }
  };

  const perMonthYearly = (premiumPricing.yearlyPriceInr / 12).toFixed(2);

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent>
      <SafeAreaProvider>
        <ScreenContainer top bottom style={[styles.root, { backgroundColor: tokens.bg }]}>
          {/* Top Header: Back Arrow + Coins + Flame Saves */}
          <View style={styles.topRow}>
            <TouchableOpacity onPress={onClose} style={styles.backHit} activeOpacity={0.7}>
              <BackArrowIcon size={23} color={tokens.text} />
            </TouchableOpacity>
            <View style={styles.currencyRow}>
              <View style={styles.currBadge}>
                <CoinIcon size={19} />
                <Text style={[styles.currVal, { color: tokens.text }]}>{user?.coins ?? 0}</Text>
              </View>
              <View style={styles.currBadge}>
                <FlameIcon size={19} />
                <Text style={[styles.currVal, { color: tokens.text }]}>{user?.flameSaves ?? 3}</Text>
              </View>
            </View>
          </View>

          {/* 3-Tab Pill Switcher: Inventory | Shop | Premium */}
          <View
            style={[
              styles.mainTabs,
              { backgroundColor: tokens.pillBg, borderColor: tokens.border },
            ]}
          >
            <TouchableOpacity
              style={[styles.mainTab, tab === 'inventory' && styles.mainTabActive]}
              onPress={() => {
                setTab('inventory');
                setFeedback(null);
              }}
              activeOpacity={0.85}
            >
              <BoxIcon size={16} color={tab === 'inventory' ? '#FFFFFF' : tokens.textSoft} />
              <Text
                style={[
                  styles.mainTabTxt,
                  { color: tokens.textSoft },
                  tab === 'inventory' && styles.mainTabTxtActive,
                ]}
              >
                Inventory
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.mainTab, tab === 'shop' && styles.mainTabActive]}
              onPress={() => {
                setTab('shop');
                setFeedback(null);
              }}
              activeOpacity={0.85}
            >
              <BagIcon size={16} color={tab === 'shop' ? '#FFFFFF' : tokens.textSoft} />
              <Text
                style={[
                  styles.mainTabTxt,
                  { color: tokens.textSoft },
                  tab === 'shop' && styles.mainTabTxtActive,
                ]}
              >
                Shop
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.mainTab, tab === 'premium' && styles.mainTabActive]}
              onPress={() => {
                setTab('premium');
                setFeedback(null);
              }}
              activeOpacity={0.85}
            >
              <RibbonIcon size={16} color={tab === 'premium' ? '#FFFFFF' : tokens.textSoft} />
              <Text
                style={[
                  styles.mainTabTxt,
                  { color: tokens.textSoft },
                  tab === 'premium' && styles.mainTabTxtActive,
                ]}
              >
                Premium
              </Text>
            </TouchableOpacity>
          </View>

          {feedback && (
            <View style={styles.feedbackBar}>
              <Text style={styles.feedbackTxt}>{feedback}</Text>
            </View>
          )}

          {tab !== 'premium' ? (
            <>
              {/* Single-Row Full-Width Category Pill Dock */}
              <View
                style={[
                  styles.catDock,
                  { backgroundColor: tokens.pillBg, borderColor: tokens.border },
                ]}
              >
                {activeCats.map((c) => {
                  const active = cat === c.id;
                  return (
                    <TouchableOpacity
                      key={c.id}
                      style={[styles.catTile, active && styles.catTileActive]}
                      onPress={() => setCat(c.id)}
                      activeOpacity={0.8}
                    >
                      <CategoryGlyph id={c.id} active={active} />
                      <Text
                        style={[
                          styles.catLbl,
                          { color: tokens.textSoft },
                          active && styles.catLblActive,
                        ]}
                        numberOfLines={1}
                      >
                        {c.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Filter / Count Row */}
              <View style={styles.metaRow}>
                {tab === 'shop' ? (
                  <TouchableOpacity
                    style={[
                      styles.hidePill,
                      {
                        backgroundColor: tokens.card,
                        borderColor: tokens.border,
                        borderBottomColor: tokens.borderStrong,
                      },
                      hideOwned && {
                        backgroundColor: colorMode === 'dark' ? '#132C1C' : PALETTE.greenSoft,
                        borderColor: PALETTE.green,
                      },
                    ]}
                    onPress={() => setHideOwned((v) => !v)}
                    activeOpacity={0.8}
                  >
                    <EyeIcon size={14} color={tokens.text} />
                    <Text style={[styles.hideTxt, { color: tokens.text }]}>Hide owned</Text>
                  </TouchableOpacity>
                ) : (
                  <Text style={[styles.metaNote, { color: tokens.muted }]}>Tap to set 1st or 2nd</Text>
                )}
                <Text style={[styles.metaCount, { color: tokens.muted }]}>{filteredItems.length} items</Text>
              </View>

              {/* Grouped 3-Column Shop / Inventory Grid */}
              <ScrollView
                contentContainerStyle={styles.scrollGrid}
                showsVerticalScrollIndicator={false}
              >
                {groupedSections.map(([sectionTitle, sectionItems]) => (
                  <View key={sectionTitle} style={styles.sectionBlock}>
                    <Text style={[styles.sectionTitle, { color: tokens.muted }]}>{sectionTitle}</Text>
                    <View style={styles.threeColGrid}>
                      {sectionItems.map((item) => {
                        const owned = ownedIds.includes(item.id);
                        const isFirst =
                          user?.equippedOrb1 === item.id ||
                          user?.equippedBoard === item.id ||
                          user?.equippedCard === item.id ||
                          user?.equippedWall === item.id ||
                          user?.equippedAvatar === item.id ||
                          user?.equippedFrame === item.id;
                        const isSecond = user?.equippedOrb2 === item.id;

                        return (
                          <TouchableOpacity
                            key={item.id}
                            style={[
                              styles.itemTile,
                              themedCard,
                              (isFirst || isSecond) && {
                                borderColor: PALETTE.green,
                                backgroundColor: colorMode === 'dark' ? '#132C1C' : '#FBFDF9',
                              },
                            ]}
                            onPress={() =>
                              owned ? void handleEquip(item) : void handleBuy(item)
                            }
                            activeOpacity={0.82}
                          >
                            <ItemArtwork item={item} />
                            <Text style={[styles.itemName, { color: tokens.text }]} numberOfLines={1}>
                              {item.name}
                            </Text>

                            {tab === 'inventory' || owned ? (
                              <View
                                style={[
                                  styles.pickChip,
                                  isFirst && styles.pickChipFirst,
                                  !isFirst && !isSecond && { backgroundColor: tokens.pillBg },
                                ]}
                              >
                                <Text
                                  style={[
                                    styles.pickChipTxt,
                                    !isFirst && !isSecond && { color: tokens.textSoft },
                                  ]}
                                >
                                  {isFirst ? '✓ 1st Pick' : isSecond ? '2nd Pick' : 'Equip'}
                                </Text>
                              </View>
                            ) : (
                              <View style={styles.priceRow}>
                                {item.isPremiumOnly && <DiamondIcon size={13} />}
                                <CoinIcon size={14} />
                                <Text style={[styles.priceVal, { color: tokens.textSoft }]}>
                                  {item.priceCoins}
                                </Text>
                              </View>
                            )}
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                ))}
              </ScrollView>
            </>
          ) : (
            /* Premium Tab */
            <ScrollView
              contentContainerStyle={styles.premScroll}
              showsVerticalScrollIndicator={false}
            >
              {/* Premium Hero Card */}
              <View style={[styles.premHeroCard, themedCard]}>
                <View
                  style={[
                    styles.diamondTile,
                    { backgroundColor: colorMode === 'dark' ? tokens.pillBg : '#F4F4F0' },
                  ]}
                >
                  <DiamondIcon size={32} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.premTitle, { color: tokens.text }]}>OrbClash Premium</Text>
                  <Text style={[styles.premSub, { color: tokens.muted }]}>
                    Ad-free play, every bot, board &amp; card theme unlocked
                  </Text>
                </View>
              </View>

              {/* What You Get Card */}
              <View style={[styles.premCard, themedCard]}>
                <Text style={[styles.premSectionHead, { color: tokens.text }]}>What you get</Text>
                <View style={{ gap: 13 }}>
                  {(
                    [
                      ['#EF4444', 'noads', 'No ads, anywhere'],
                      ['#8B5CF6', 'bot', 'Every bot unlocked'],
                      ['#3B82F6', 'chart', 'Unlimited game analysis'],
                      ['#14B8A6', 'hint', '6 hints and 4 undos every match'],
                      ['#EC4899', 'gift', `${premiumPricing.monthlyOrbsGrant} Orbs every month`],
                      [
                        '#F97316',
                        'shield',
                        `${premiumPricing.monthlyFlameSaves} free Flame Saves every month`,
                      ],
                      ['#F59E0B', 'design', 'All animated boards & premium card themes'],
                      ['#EAB308', 'crown', 'Diamond badge next to your name'],
                    ] as const
                  ).map(([bg, kind, label]) => (
                    <View key={label} style={styles.perkRow}>
                      <PerkBadge bg={bg} kind={kind} />
                      <Text style={[styles.perkTxt, { color: tokens.textSoft }]}>{label}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Members-Only Designs Showcase Card */}
              <View style={[styles.premCard, themedCard]}>
                <Text style={[styles.premSectionHead, { color: tokens.text }]}>Members-only designs</Text>
                <MembersDesignPreviews />
              </View>

              {/* Monthly / Yearly Plan Card */}
              <View style={[styles.premCard, themedCard]}>
                <View style={{ flexDirection: 'row', gap: 12, marginBottom: 14 }}>
                  <TouchableOpacity
                    style={[
                      styles.planTile,
                      { backgroundColor: tokens.pillBg, borderColor: tokens.border },
                      plan === 'monthly' && {
                        borderColor: PALETTE.green,
                        backgroundColor: colorMode === 'dark' ? '#132C1C' : '#F4FAF0',
                      },
                    ]}
                    onPress={() => setPlan('monthly')}
                    activeOpacity={0.85}
                  >
                    <Text style={[styles.planLabel, { color: tokens.textSoft }]}>Monthly</Text>
                    <Text style={[styles.planPrice, { color: tokens.text }]}>
                      ₹{premiumPricing.monthlyPriceInr}.00/mo
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.planTile,
                      { backgroundColor: tokens.pillBg, borderColor: tokens.border },
                      plan === 'yearly' && {
                        borderColor: PALETTE.green,
                        backgroundColor: colorMode === 'dark' ? '#132C1C' : '#F4FAF0',
                      },
                    ]}
                    onPress={() => setPlan('yearly')}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.bestValue}>BEST VALUE</Text>
                    <Text style={[styles.planLabel, { color: tokens.textSoft }]}>Yearly</Text>
                    <Text style={[styles.planPrice, { color: tokens.text }]}>
                      ₹{premiumPricing.yearlyPriceInr.toLocaleString()}.00/yr
                    </Text>
                    <Text style={[styles.planPerMo, { color: tokens.muted }]}>₹{perMonthYearly}/mo</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={styles.subscribeBtn}
                  activeOpacity={0.85}
                  onPress={async () => {
                    if (!user) {
                      onRequireAuth();
                      return;
                    }
                    await onSubscribe();
                    setFeedback('Welcome to OrbClash Premium! Monthly Orbs & Flame Saves added.');
                  }}
                >
                  <Text style={styles.subscribeBtnTxt}>
                    {user?.isPremium ? '✓ Premium Active' : 'Continue with Premium'}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}
        </ScreenContainer>
      </SafeAreaProvider>
    </Modal>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.bg },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.gutter,
    paddingTop: 10,
    paddingBottom: 14,
  },
  backHit: { padding: 4, marginLeft: -4 },
  currencyRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  currBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  currVal: { fontSize: 16, fontWeight: '800', color: PALETTE.text },
  mainTabs: {
    flexDirection: 'row',
    marginHorizontal: SPACING.gutter,
    padding: 5,
    borderRadius: 16,
    backgroundColor: PALETTE.pillBg,
    borderWidth: 1,
    borderColor: PALETTE.border,
  },
  mainTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 11,
    borderRadius: 12,
  },
  mainTabActive: {
    backgroundColor: PALETTE.green,
    borderBottomWidth: 3,
    borderBottomColor: PALETTE.greenDark,
  },
  mainTabTxt: { fontSize: 14, fontWeight: '800', color: PALETTE.textSoft },
  mainTabTxtActive: { color: '#FFFFFF' },
  feedbackBar: {
    marginHorizontal: SPACING.gutter,
    marginTop: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: PALETTE.greenSoft,
    borderWidth: 1,
    borderColor: PALETTE.greenBorder,
  },
  feedbackTxt: { fontSize: 13, fontWeight: '700', color: PALETTE.greenDark },
  catDock: {
    flexDirection: 'row',
    marginHorizontal: SPACING.gutter,
    marginTop: 12,
    padding: 5,
    borderRadius: 16,
    backgroundColor: PALETTE.pillBg,
    borderWidth: 1,
    borderColor: PALETTE.border,
    gap: 2,
  },
  catTile: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 12,
    gap: 4,
  },
  catTileActive: {
    backgroundColor: PALETTE.charcoal,
  },
  catLbl: { fontSize: 11, fontWeight: '700', color: PALETTE.textSoft },
  catLblActive: { color: '#FFFFFF' },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.gutter,
    marginTop: 14,
    marginBottom: 12,
  },
  hidePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: PALETTE.border,
    borderBottomWidth: 2,
    borderBottomColor: '#DFDCD2',
  },
  hidePillActive: {
    backgroundColor: PALETTE.greenSoft,
    borderColor: PALETTE.green,
  },
  hideTxt: { fontSize: 12, fontWeight: '700', color: PALETTE.text },
  metaNote: { fontSize: 13, fontWeight: '600', color: PALETTE.muted },
  metaCount: { fontSize: 13, fontWeight: '700', color: PALETTE.muted },
  scrollGrid: {
    paddingHorizontal: SPACING.gutter,
    paddingBottom: 28,
  },
  sectionBlock: { marginBottom: 18 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.9,
    color: PALETTE.muted,
    marginBottom: 10,
  },
  threeColGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  itemTile: {
    width: '31.5%',
    ...TACTILE_CARD,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  itemTileEquipped: {
    borderColor: PALETTE.green,
    backgroundColor: '#FBFDF9',
  },
  itemName: {
    fontSize: 13,
    fontWeight: '800',
    color: PALETTE.text,
    marginTop: 8,
    marginBottom: 6,
  },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  priceVal: { fontSize: 13, fontWeight: '800', color: PALETTE.textSoft },
  pickChip: {
    backgroundColor: PALETTE.charcoal,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  pickChipFirst: { backgroundColor: PALETTE.green },
  pickChipNeutral: { backgroundColor: PALETTE.pillBg },
  pickChipTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },

  /* Premium Styles */
  premScroll: {
    paddingHorizontal: SPACING.gutter,
    paddingTop: 14,
    paddingBottom: 28,
    gap: 14,
  },
  premHeroCard: {
    ...TACTILE_CARD,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 16,
  },
  diamondTile: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: '#F4F4F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  premTitle: { fontSize: 19, fontWeight: '900', color: PALETTE.text },
  premSub: { fontSize: 13, color: PALETTE.muted, marginTop: 3 },
  premCard: {
    ...TACTILE_CARD,
    padding: 18,
  },
  premSectionHead: {
    fontSize: 16,
    fontWeight: '900',
    color: PALETTE.text,
    marginBottom: 14,
  },
  perkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  perkTxt: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: PALETTE.textSoft,
  },
  planTile: {
    flex: 1,
    backgroundColor: '#FAF9F6',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: PALETTE.border,
  },
  planTileActive: {
    borderColor: PALETTE.green,
    backgroundColor: '#F4FAF0',
  },
  bestValue: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: PALETTE.green,
    marginBottom: 4,
  },
  planLabel: { fontSize: 14, fontWeight: '700', color: PALETTE.textSoft },
  planPrice: { fontSize: 17, fontWeight: '900', color: PALETTE.text, marginTop: 4 },
  planPerMo: { fontSize: 12, color: PALETTE.muted, marginTop: 3 },
  subscribeBtn: {
    backgroundColor: PALETTE.green,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: PALETTE.greenDark,
  },
  subscribeBtnTxt: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
});
