import React, { useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import {
  AppConfig,
  DailyPuzzle,
  GameModeId,
  PublicRoomListing,
  TimeControlId,
} from '@orbclash/shared';
import {
  BackArrowIcon,
  BagIcon,
  CalendarIcon,
  ChevronDownIcon,
  ChipIcon,
  ClockIcon,
  DiamondIcon,
  FriendsIcon,
  GlobeIcon,
  PaletteIcon,
} from '../components/Icons';
import { ScreenContainer, useSafePadding } from '../components/ScreenContainer';
import {
  cardSurfaceStyle,
  PALETTE,
  SPACING,
  TACTILE_CARD,
  TACTILE_PILL,
  useAppTheme,
} from '../theme';
import { RoomsModal } from './RoomsModal';
import {
  formatMatchOptionsSummary,
  MatchOptionsValue,
  TimeOptionsModal,
} from './TimeOptionsModal';

interface PlayTabProps {
  config: AppConfig;
  onlineCount: number;
  serverConnected: boolean;
  puzzles: DailyPuzzle[];
  solvedPuzzleIds: string[];
  publicRooms: PublicRoomListing[];
  isSearching: boolean;
  queueStatus?: {
    queueSize: number;
    neededPlayers: number;
    label: string;
  } | null;
  onQuickMatch: (opts: {
    tc: TimeControlId;
    mode: GameModeId;
    maxPlayers: number;
    walls: number;
  }) => void;
  onCancelSearch: () => void;
  onCreateRoom: (opts: {
    tc: TimeControlId;
    walls: number;
    gameMode: GameModeId;
    maxPlayers: number;
    isPublic: boolean;
  }) => void;
  onJoinRoom: (code: string) => void;
  onStartLocal: (mode: GameModeId, playerCount: number, walls: number, tc: TimeControlId) => void;
  onGoBots: () => void;
  onOpenDailyPuzzles: () => void;
  onOpenThemes: () => void;
  onOpenShop: (initialTab: 'inventory' | 'shop' | 'premium') => void;
  onRefreshPublicRooms: () => void;
}

const MiniThumb: React.FC<{ variant: 'online' | 'rooms' | 'puzzle' | 'pass' | 'king' }> = ({
  variant,
}) => (
  <View style={styles.thumbFrame}>
    <Svg width={78} height={78} viewBox="0 0 80 80">
      <Rect width={80} height={80} rx={10} fill="#E6E2D8" />
      {Array.from({ length: 5 }).map((_, r) =>
        Array.from({ length: 5 }).map((__, c) => {
          const isKing = variant === 'king' && r === 2 && c === 2;
          return (
            <Rect
              key={`${r}-${c}`}
              x={6 + c * 14}
              y={6 + r * 14}
              width={11}
              height={11}
              rx={2.5}
              fill={
                isKing
                  ? '#FDE047'
                  : r === 0
                  ? '#DDE7F4'
                  : r === 4
                  ? '#F3DFDA'
                  : '#F6F4EE'
              }
            />
          );
        })
      )}
      <Rect x={20} y={31} width={28} height={3} rx={1.5} fill="#6B665D" />
      <Rect x={46} y={18} width={3} height={28} rx={1.5} fill="#6B665D" />
      {variant === 'king' ? (
        <>
          <Path d="M36 42l1.5-5 2.5 2 2.5-2 1.5 5H36Z" fill="#92400E" />
          <Circle cx={40} cy={12} r={4} fill="#EF4444" />
          <Circle cx={40} cy={67} r={4} fill="#2563EB" />
          <Circle cx={12} cy={40} r={4} fill="#10B981" />
          <Circle cx={67} cy={40} r={4} fill="#F59E0B" />
        </>
      ) : (
        <>
          <Circle cx={25} cy={25} r={4.5} fill="#2563EB" />
          <Circle cx={54} cy={54} r={4.5} fill="#EF4444" />
          {(variant === 'rooms' || variant === 'pass') && (
            <>
              <Circle cx={12} cy={54} r={4} fill="#10B981" />
              <Circle cx={67} cy={40} r={4} fill="#F59E0B" />
            </>
          )}
          {variant === 'puzzle' && <Rect x={19} y={59} width={28} height={3} rx={1.5} fill="#EF4444" />}
        </>
      )}
    </Svg>
  </View>
);

export const PlayTab: React.FC<PlayTabProps> = ({
  config,
  onlineCount,
  serverConnected,
  puzzles,
  solvedPuzzleIds,
  publicRooms,
  isSearching,
  queueStatus,
  onQuickMatch,
  onCancelSearch,
  onCreateRoom,
  onJoinRoom,
  onStartLocal,
  onGoBots,
  onOpenDailyPuzzles,
  onOpenThemes,
  onOpenShop,
  onRefreshPublicRooms,
}) => {
  const { tokens } = useAppTheme();
  const [selectedCard, setSelectedCard] = useState<'online' | 'offline' | 'rooms' | 'puzzles'>(
    'online'
  );
  const [roomsModal, setRoomsModal] = useState(false);
  const [roomsInitialTab, setRoomsInitialTab] = useState<'public' | 'friend'>('public');
  const [setupSheet, setSetupSheet] = useState<'online' | 'offline' | null>(null);
  const [timeOptionsOpen, setTimeOptionsOpen] = useState(false);

  const [matchOptions, setMatchOptions] = useState<MatchOptionsValue>({
    gameMode: 'classic_1v1',
    wallsPerPlayer: config.rules.defaultWalls || 10,
    timeControlId: config.rules.defaultTimeControl || 'blitz_3_0',
    maxPlayers: 2,
  });

  const safe = useSafePadding();
  const cardStyle = cardSurfaceStyle(tokens);

  const openRooms = (tab: 'public' | 'friend' = 'public') => {
    setRoomsInitialTab(tab);
    onRefreshPublicRooms();
    setRoomsModal(true);
  };

  const handlePrimaryPlay = () => {
    if (selectedCard === 'online') {
      setSetupSheet('online');
    } else if (selectedCard === 'offline') {
      setSetupSheet('offline');
    } else if (selectedCard === 'rooms') {
      openRooms('public');
    } else if (selectedCard === 'puzzles') {
      onOpenDailyPuzzles();
    }
  };

  const modePresets = [
    {
      id: 'classic_2p',
      title: 'Classic 1v1',
      sub: '2 Players · Cross to far edge',
      gameMode: 'classic_1v1' as GameModeId,
      maxPlayers: 2,
      enabled: config.enabledModes.classic_1v1,
      badge: '1v1',
    },
    {
      id: 'king_2p',
      title: 'Center King Box (2P)',
      sub: '2 Players · Claim Center Crown',
      gameMode: 'center_rush' as GameModeId,
      maxPlayers: 2,
      enabled: config.enabledModes.center_rush,
      badge: '👑 2P',
    },
    {
      id: 'king_4p',
      title: 'Center King Box (4P)',
      sub: '4 Players · 4-Corner Battle',
      gameMode: 'center_rush' as GameModeId,
      maxPlayers: 4,
      enabled: config.enabledModes.center_rush,
      badge: '👑 4P',
    },
    {
      id: 'race_4p',
      title: 'Race Mode (4P)',
      sub: '4 Players · Sprint to top edge',
      gameMode: 'race_mode' as GameModeId,
      maxPlayers: 4,
      enabled: config.enabledModes.race_mode,
      badge: '⚡ 4P',
    },
  ].filter((m) => m.enabled);

  return (
    <View style={{ flex: 1, backgroundColor: tokens.bg }}>
      {/* Top DuoOrb Header */}
      <View style={[styles.header, { borderBottomColor: tokens.divider }]}>
        <View style={[styles.onlinePill, { backgroundColor: tokens.pillBg }]}>
          <View
            style={[
              styles.onlineDot,
              { backgroundColor: serverConnected ? tokens.green : tokens.amber },
            ]}
          />
          <Text style={[styles.onlineTxt, { color: tokens.text }]}>
            {serverConnected ? `${Math.max(1, onlineCount)} Online` : 'Offline'}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <View style={{ flexDirection: 'row' }}>
            <View style={[styles.miniOrb, { backgroundColor: PALETTE.blue }]} />
            <View style={[styles.miniOrb, { backgroundColor: PALETTE.red, marginLeft: -5 }]} />
          </View>
          <Text style={[styles.logoTitle, { color: tokens.text }]}>{config.appName}</Text>
        </View>

        <View style={{ flexDirection: 'row', gap: 6 }}>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: tokens.pillBg, borderColor: tokens.border }]}
            onPress={onOpenDailyPuzzles}
            activeOpacity={0.75}
          >
            <CalendarIcon size={17} color={tokens.green} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: tokens.pillBg, borderColor: tokens.border }]}
            onPress={onOpenThemes}
            activeOpacity={0.75}
          >
            <PaletteIcon size={17} color={tokens.accent} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: tokens.pillBg, borderColor: tokens.border }]}
            onPress={() => onOpenShop('shop')}
            activeOpacity={0.75}
          >
            <BagIcon size={17} color="#B45309" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.iconBtn, { backgroundColor: tokens.pillBg, borderColor: tokens.border }]}
            onPress={() => onOpenShop('premium')}
            activeOpacity={0.75}
          >
            <DiamondIcon size={18} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Live Admin Announcement Banner */}
      {config.announcementActive && !!config.announcementBanner && (
        <View
          style={[
            styles.banner,
            { backgroundColor: tokens.greenSoft, borderColor: tokens.greenBorder },
          ]}
        >
          <Text style={[styles.bannerTxt, { color: tokens.green }]}>
            📢 {config.announcementBanner}
          </Text>
        </View>
      )}

      {config.maintenanceMode && (
        <View
          style={[
            styles.banner,
            { backgroundColor: tokens.redSoft, borderColor: tokens.red },
          ]}
        >
          <Text style={[styles.bannerTxt, { color: tokens.red }]}>
            ⚠️ {config.maintenanceMessage}
          </Text>
        </View>
      )}

      <ScrollView contentContainerStyle={styles.scrollBody} showsVerticalScrollIndicator={false}>
        <TouchableOpacity
          style={[
            cardStyle,
            styles.modeCard,
            selectedCard === 'online' && { borderColor: tokens.green, borderBottomColor: tokens.green },
          ]}
          onPress={() => {
            setSelectedCard('online');
            setSetupSheet('online');
          }}
          activeOpacity={0.85}
        >
          <MiniThumb variant="online" />
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={[styles.cardTitle, { color: tokens.text }]}>Play Online</Text>
              <View style={[styles.liveRoomPill, { backgroundColor: tokens.greenSoft }]}>
                <Text style={[styles.liveRoomPillTxt, { color: tokens.green }]}>2P / 4P</Text>
              </View>
            </View>
            <Text style={[styles.cardSub, { color: tokens.muted }]}>
              Classic 1v1, Center King Box &amp; Race vs Live Players
            </Text>
          </View>
        </TouchableOpacity>

        {config.enabledModes.pass_and_play && (
          <TouchableOpacity
            style={[
              cardStyle,
              styles.modeCard,
              selectedCard === 'offline' && { borderColor: tokens.green, borderBottomColor: tokens.green },
            ]}
            onPress={() => {
              setSelectedCard('offline');
              setSetupSheet('offline');
            }}
            activeOpacity={0.85}
          >
            <MiniThumb variant="king" />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={[styles.cardTitle, { color: tokens.text }]}>Offline Play</Text>
                <View style={[styles.liveRoomPill, { backgroundColor: tokens.amberSoft }]}>
                  <Text style={[styles.liveRoomPillTxt, { color: tokens.amberDark }]}>Pass &amp; Play</Text>
                </View>
              </View>
              <Text style={[styles.cardSub, { color: tokens.muted }]}>
                Play together on one phone · Classic &amp; Center King 2P/4P
              </Text>
            </View>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[
            cardStyle,
            styles.modeCard,
            selectedCard === 'rooms' && { borderColor: tokens.green, borderBottomColor: tokens.green },
          ]}
          onPress={() => {
            setSelectedCard('rooms');
            openRooms('public');
          }}
          activeOpacity={0.85}
        >
          <MiniThumb variant="rooms" />
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={[styles.cardTitle, { color: tokens.text }]}>Rooms</Text>
              {publicRooms.length > 0 && (
                <View style={[styles.liveRoomPill, { backgroundColor: tokens.amberSoft }]}>
                  <Text style={[styles.liveRoomPillTxt, { color: tokens.amberDark }]}>
                    {publicRooms.length} open
                  </Text>
                </View>
              )}
            </View>
            <Text style={[styles.cardSub, { color: tokens.muted }]}>
              Create public/private rooms or join friends
            </Text>
          </View>
        </TouchableOpacity>

        {config.enabledModes.daily_puzzles && (
          <TouchableOpacity
            style={[
              cardStyle,
              styles.modeCard,
              selectedCard === 'puzzles' && { borderColor: tokens.green, borderBottomColor: tokens.green },
            ]}
            onPress={() => {
              setSelectedCard('puzzles');
              onOpenDailyPuzzles();
            }}
            activeOpacity={0.85}
          >
            <MiniThumb variant="puzzle" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: tokens.text }]}>Daily Puzzles</Text>
              <Text style={[styles.cardSub, { color: tokens.muted }]}>
                {solvedPuzzleIds.length}/{puzzles.length} Solved
              </Text>
            </View>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Big Signature Green Play CTA */}
      <View style={styles.ctaWrap}>
        <TouchableOpacity
          style={[
            styles.playCta,
            { backgroundColor: tokens.green, borderBottomColor: tokens.greenDark },
            config.maintenanceMode && selectedCard === 'online' && { opacity: 0.5 },
          ]}
          disabled={config.maintenanceMode && selectedCard === 'online'}
          onPress={handlePrimaryPlay}
          activeOpacity={0.85}
        >
          <Text style={styles.playCtaTxt}>Play</Text>
        </TouchableOpacity>
      </View>

      {/* Finding Opponent Modal */}
      <Modal visible={isSearching} transparent animationType="fade" statusBarTranslucent>
        <View
          style={[
            styles.searchOverlay,
            { paddingTop: safe.top + 16, paddingBottom: safe.bottom + 16 },
          ]}
        >
          <View style={[cardStyle, styles.searchCard]}>
            <Text style={{ fontSize: 38, marginBottom: 10 }}>⚔️</Text>
            <Text style={[styles.searchTitle, { color: tokens.text }]}>
              {queueStatus && queueStatus.neededPlayers > 2
                ? `Finding players (${queueStatus.queueSize}/${queueStatus.neededPlayers})...`
                : 'Finding live opponent...'}
            </Text>
            <Text style={[styles.searchSub, { color: tokens.muted, textAlign: 'center' }]}>
              {queueStatus?.label ?? formatMatchOptionsSummary(matchOptions)} · AI bot enters automatically after 3s if unmatched
            </Text>
            <TouchableOpacity
              style={[styles.cancelSearchBtn, { backgroundColor: tokens.pillBg }]}
              onPress={onCancelSearch}
            >
              <Text style={{ fontWeight: '700', color: tokens.text }}>Cancel Search</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Rooms Modal */}
      <RoomsModal
        visible={roomsModal}
        initialTab={roomsInitialTab}
        publicRooms={publicRooms}
        defaultOptions={matchOptions}
        onClose={() => setRoomsModal(false)}
        onRefresh={onRefreshPublicRooms}
        onJoinRoom={onJoinRoom}
        onCreateRoom={(opts) => {
          onCreateRoom({
            tc: opts.timeControlId,
            walls: opts.wallsPerPlayer,
            gameMode: opts.gameMode,
            maxPlayers: opts.maxPlayers,
            isPublic: opts.isPublic,
          });
        }}
      />

      {/* Unified Match Mode Setup Screen (Play Online OR Offline Pass & Play) */}
      <Modal visible={setupSheet !== null} animationType="slide" statusBarTranslucent>
        <SafeAreaProvider>
          <ScreenContainer top bottom style={{ backgroundColor: tokens.bg }}>
            <View style={styles.passHeader}>
              <TouchableOpacity onPress={() => setSetupSheet(null)} style={{ padding: 4 }}>
                <BackArrowIcon size={22} color={tokens.text} />
              </TouchableOpacity>
              <Text style={[styles.passTitle, { color: tokens.text }]}>
                {setupSheet === 'online' ? 'Play Online · Choose Type' : 'Offline Play · Pass & Play'}
              </Text>
              <View style={{ width: 30 }} />
            </View>

            <ScrollView contentContainerStyle={styles.passBody} showsVerticalScrollIndicator={false}>
              <Text style={[styles.setupHint, { color: tokens.muted }]}>
                {setupSheet === 'online'
                  ? 'Select match type (Classic 1v1, Center King Box 2P/4P, or Race), then find a live match or create a room.'
                  : 'Play face-to-face on one screen — choose Classic 1v1, Center King Box (2P/4P), or Race.'}
              </Text>

              {/* Mode Type Selector Grid */}
              <View style={{ gap: 10 }}>
                {modePresets.map((preset) => {
                  const active =
                    matchOptions.gameMode === preset.gameMode &&
                    matchOptions.maxPlayers === preset.maxPlayers;
                  return (
                    <TouchableOpacity
                      key={preset.id}
                      style={[
                        cardStyle,
                        styles.presetRow,
                        active && {
                          borderColor: tokens.green,
                          backgroundColor: tokens.greenSoft,
                        },
                      ]}
                      activeOpacity={0.85}
                      onPress={() =>
                        setMatchOptions((prev) => ({
                          ...prev,
                          gameMode: preset.gameMode,
                          maxPlayers: preset.maxPlayers,
                        }))
                      }
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.presetTitle, { color: tokens.text }]}>
                          {preset.title}
                        </Text>
                        <Text style={[styles.presetSub, { color: tokens.muted }]}>
                          {preset.sub}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.presetBadge,
                          {
                            backgroundColor: active ? tokens.green : tokens.pillBg,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.presetBadgeTxt,
                            { color: active ? '#FFFFFF' : tokens.textSoft },
                          ]}
                        >
                          {preset.badge}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {/* Time & Walls Customizer Row */}
              <TouchableOpacity
                style={[
                  styles.passRuleDrop,
                  { backgroundColor: tokens.pillBg, borderColor: tokens.border },
                ]}
                activeOpacity={0.82}
                onPress={() => setTimeOptionsOpen(true)}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                  <ClockIcon size={19} color={tokens.green} />
                  <Text style={[styles.passRuleTxt, { color: tokens.text }]} numberOfLines={1}>
                    {formatMatchOptionsSummary(matchOptions)}
                  </Text>
                </View>
                <ChevronDownIcon size={18} color={tokens.muted} />
              </TouchableOpacity>

              {/* Primary CTA */}
              <TouchableOpacity
                style={[
                  styles.playCta,
                  { backgroundColor: tokens.green, borderBottomColor: tokens.greenDark },
                ]}
                activeOpacity={0.85}
                onPress={() => {
                  const kind = setupSheet;
                  setSetupSheet(null);
                  if (kind === 'online') {
                    onQuickMatch({
                      tc: matchOptions.timeControlId,
                      mode: matchOptions.gameMode,
                      maxPlayers: matchOptions.maxPlayers,
                      walls: matchOptions.wallsPerPlayer,
                    });
                  } else {
                    onStartLocal(
                      matchOptions.gameMode,
                      matchOptions.maxPlayers,
                      matchOptions.wallsPerPlayer,
                      matchOptions.timeControlId
                    );
                  }
                }}
              >
                <Text style={styles.playCtaTxt}>
                  {setupSheet === 'online' ? 'Find Online Match' : 'Start Offline Game'}
                </Text>
              </TouchableOpacity>

              {/* Contextual Secondary Actions */}
              {setupSheet === 'online' ? (
                <>
                  <TouchableOpacity
                    style={[
                      styles.passSecBtn,
                      {
                        backgroundColor: tokens.card,
                        borderColor: tokens.border,
                        borderBottomColor: tokens.cardBottomBorder,
                      },
                    ]}
                    activeOpacity={0.82}
                    onPress={() => {
                      setSetupSheet(null);
                      openRooms('public');
                    }}
                  >
                    <GlobeIcon size={19} color={tokens.text} />
                    <Text style={[styles.passSecTxt, { color: tokens.text }]}>
                      Create / Join Public Room
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.passSecBtn,
                      {
                        backgroundColor: tokens.card,
                        borderColor: tokens.border,
                        borderBottomColor: tokens.cardBottomBorder,
                      },
                    ]}
                    activeOpacity={0.82}
                    onPress={() => {
                      setSetupSheet(null);
                      openRooms('friend');
                    }}
                  >
                    <FriendsIcon size={19} color={tokens.text} />
                    <Text style={[styles.passSecTxt, { color: tokens.text }]}>
                      Create Private Room / Play a Friend
                    </Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity
                  style={[
                    styles.passSecBtn,
                    {
                      backgroundColor: tokens.card,
                      borderColor: tokens.border,
                      borderBottomColor: tokens.cardBottomBorder,
                    },
                  ]}
                  activeOpacity={0.82}
                  onPress={() => {
                    setSetupSheet(null);
                    onGoBots();
                  }}
                >
                  <ChipIcon size={19} color={tokens.text} />
                  <Text style={[styles.passSecTxt, { color: tokens.text }]}>Play Bots (AI)</Text>
                </TouchableOpacity>
              )}
            </ScrollView>

            <TimeOptionsModal
              visible={timeOptionsOpen}
              value={matchOptions}
              onClose={() => setTimeOptionsOpen(false)}
              onDone={(next) => {
                setMatchOptions(next);
                setTimeOptionsOpen(false);
              }}
            />
          </ScreenContainer>
        </SafeAreaProvider>
      </Modal>
    </View>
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
  onlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
  },
  onlineDot: { width: 8, height: 8, borderRadius: 4 },
  onlineTxt: { fontSize: 12, fontWeight: '700' },
  miniOrb: { width: 17, height: 17, borderRadius: 9, borderWidth: 1.8, borderColor: '#fff' },
  logoTitle: { fontSize: 19, fontWeight: '900', letterSpacing: -0.3 },
  iconBtn: {
    width: 35,
    height: 35,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  banner: {
    marginHorizontal: SPACING.gutter,
    marginTop: 10,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  bannerTxt: { fontSize: 12, fontWeight: '700' },
  scrollBody: { paddingHorizontal: SPACING.gutter, paddingTop: 14, gap: 13, paddingBottom: 18 },
  modeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    padding: 13,
  },
  liveRoomPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  liveRoomPillTxt: { fontSize: 11, fontWeight: '800' },
  thumbFrame: { borderRadius: 12, overflow: 'hidden' },
  cardTitle: { fontSize: 18, fontWeight: '800', letterSpacing: -0.2 },
  cardSub: { fontSize: 13, marginTop: 4 },
  ctaWrap: { paddingHorizontal: SPACING.gutter, paddingTop: 8, paddingBottom: 14 },
  playCta: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    borderBottomWidth: 4,
  },
  playCtaTxt: { color: '#fff', fontSize: 17, fontWeight: '800' },
  searchOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  searchCard: {
    width: '100%',
    borderRadius: 22,
    padding: 28,
    alignItems: 'center',
  },
  searchTitle: { fontSize: 21, fontWeight: '800' },
  searchSub: { fontSize: 13, marginTop: 6, marginBottom: 22 },
  cancelSearchBtn: {
    width: '100%',
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  passHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.gutter,
    paddingTop: 10,
    paddingBottom: 14,
  },
  passTitle: { fontSize: 20, fontWeight: '900' },
  passBody: { paddingHorizontal: SPACING.gutter, paddingTop: 6, paddingBottom: 28, gap: 13 },
  setupHint: { fontSize: 13, lineHeight: 19, marginBottom: 2 },
  presetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  presetTitle: { fontSize: 15, fontWeight: '800' },
  presetSub: { fontSize: 12, marginTop: 2 },
  presetBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  presetBadgeTxt: { fontSize: 12, fontWeight: '800' },
  passRuleDrop: {
    ...TACTILE_PILL,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  passRuleTxt: { fontSize: 15, fontWeight: '800', flex: 1 },
  passSecBtn: {
    ...TACTILE_CARD,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 15,
  },
  passSecTxt: { fontSize: 15, fontWeight: '800' },
});
