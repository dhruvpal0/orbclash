import React, { useEffect, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GameModeId, PublicRoomListing, UNLIMITED_WALLS } from '@orbclash/shared';
import { BackArrowIcon, FriendsIcon, GlobeIcon } from '../components/Icons';
import { ScreenContainer } from '../components/ScreenContainer';
import { cardSurfaceStyle, PALETTE, SPACING, TACTILE_CARD, useAppTheme } from '../theme';
import { MatchOptionsValue, TimeOptionsModal } from './TimeOptionsModal';

interface RoomsModalProps {
  visible: boolean;
  initialTab: 'public' | 'friend';
  publicRooms: PublicRoomListing[];
  defaultOptions: MatchOptionsValue;
  onClose: () => void;
  onRefresh: () => void;
  onJoinRoom: (code: string) => void;
  onCreateRoom: (opts: MatchOptionsValue & { isPublic: boolean }) => void;
}

const MODE_LABELS: Record<GameModeId, string> = {
  classic_1v1: 'Classic 1v1',
  center_rush: 'Center King Box',
  race_mode: 'Race Mode',
};

export const RoomsModal: React.FC<RoomsModalProps> = ({
  visible,
  initialTab,
  publicRooms,
  defaultOptions,
  onClose,
  onRefresh,
  onJoinRoom,
  onCreateRoom,
}) => {
  const { tokens, colorMode } = useAppTheme();
  const themedCard = cardSurfaceStyle(tokens);
  const [tab, setTab] = useState<'public' | 'friend'>(initialTab);
  const [joinCode, setJoinCode] = useState('');
  const [createTarget, setCreateTarget] = useState<'public' | 'private' | null>(null);
  const [roomOptions, setRoomOptions] = useState<MatchOptionsValue>(defaultOptions);

  useEffect(() => {
    if (visible) {
      setTab(initialTab);
      setRoomOptions(defaultOptions);
      onRefresh();
    }
  }, [visible, initialTab]);

  const codeReady = joinCode.trim().length >= 6;

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent>
      <SafeAreaProvider>
        <ScreenContainer top bottom style={[styles.root, { backgroundColor: tokens.bg }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: tokens.divider }]}>
            <TouchableOpacity onPress={onClose} style={styles.backHit} activeOpacity={0.7}>
              <BackArrowIcon size={22} color={tokens.text} />
            </TouchableOpacity>
            <Text style={[styles.title, { color: tokens.text }]}>Rooms</Text>
          </View>

          {/* 2-Tab Pill Switcher: Public Rooms [N] | Play a Friend */}
          <View style={[styles.segTrack, { backgroundColor: tokens.pillBg, borderColor: tokens.border }]}>
            <TouchableOpacity
              style={[styles.segBtn, tab === 'public' && styles.segBtnActive]}
              onPress={() => {
                setTab('public');
                onRefresh();
              }}
              activeOpacity={0.85}
            >
              <GlobeIcon size={17} color={tab === 'public' ? '#FFFFFF' : tokens.textSoft} />
              <Text style={[styles.segTxt, { color: tokens.textSoft }, tab === 'public' && styles.segTxtActive]}>
                Public Rooms
              </Text>
              <View style={styles.countCircle}>
                <Text style={styles.countCircleTxt}>{publicRooms.length}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.segBtn, tab === 'friend' && styles.segBtnActive]}
              onPress={() => setTab('friend')}
              activeOpacity={0.85}
            >
              <FriendsIcon size={17} color={tab === 'friend' ? '#FFFFFF' : tokens.textSoft} />
              <Text style={[styles.segTxt, { color: tokens.textSoft }, tab === 'friend' && styles.segTxtActive]}>
                Play a Friend
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            {tab === 'public' ? (
              <>
                {/* Open Public Rooms Card */}
                <View style={[styles.card, themedCard]}>
                  <View style={styles.cardHead}>
                    <GlobeIcon size={18} color={PALETTE.green} />
                    <Text style={[styles.cardKicker, { color: tokens.muted }]}>
                      OPEN ROOMS ({publicRooms.length})
                    </Text>
                  </View>

                  {publicRooms.length === 0 ? (
                    <Text style={[styles.emptyTxt, { color: tokens.muted }]}>
                      No open public rooms yet. Tap &ldquo;+ Create Public Room&rdquo; below to host
                      a live match!
                    </Text>
                  ) : (
                    publicRooms.map((room, idx) => (
                      <View
                        key={room.code}
                        style={[
                          styles.roomRow,
                          { borderBottomColor: tokens.divider },
                          idx === publicRooms.length - 1 && { borderBottomWidth: 0, paddingBottom: 4 },
                        ]}
                      >
                        <View style={{ flex: 1 }}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                            <Text style={[styles.roomModeTitle, { color: tokens.text }]}>
                              {MODE_LABELS[room.gameMode] ?? 'Classic 1v1'}
                            </Text>
                            <View style={[styles.casualPill, { backgroundColor: tokens.pillBg }]}>
                              <Text style={[styles.casualPillTxt, { color: tokens.muted }]}>
                                {room.isRanked ? 'RANKED' : 'CASUAL'}
                              </Text>
                            </View>
                          </View>

                          <Text style={[styles.roomMeta, { color: tokens.textSoft }]}>
                            {room.timeControlShort} ·{' '}
                            {room.wallsPerPlayer === UNLIMITED_WALLS
                              ? 'Unlimited Walls'
                              : `${room.wallsPerPlayer} Walls`}{' '}
                            · {room.playerCount}/{room.maxPlayers} Players
                          </Text>

                          <Text style={[styles.hostLine, { color: tokens.dim }]}>
                            Host: {room.hostName} ({room.hostRating})
                          </Text>
                        </View>

                        <TouchableOpacity
                          style={styles.joinGreenBtn}
                          activeOpacity={0.85}
                          onPress={() => {
                            onClose();
                            onJoinRoom(room.code);
                          }}
                        >
                          <Text style={styles.joinGreenTxt}>Join</Text>
                        </TouchableOpacity>
                      </View>
                    ))
                  )}
                </View>

                <TouchableOpacity
                  style={styles.createCta}
                  activeOpacity={0.85}
                  onPress={() => setCreateTarget('public')}
                >
                  <Text style={styles.createCtaTxt}>+  Create Public Room</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                {/* Play a Friend — Join by 6-Letter Room Code Card */}
                <View style={[styles.card, themedCard]}>
                  <Text style={[styles.cardKicker, { color: tokens.muted }]}>JOIN ROOM</Text>
                  <Text style={[styles.joinSub, { color: tokens.muted }]}>
                    Enter the 6-letter room code shared by your friend.
                  </Text>

                  <View style={styles.joinRow}>
                    <TextInput
                      style={[
                        styles.codeInput,
                        {
                          backgroundColor: colorMode === 'dark' ? tokens.pillBg : '#EFEDE6',
                          color: tokens.text,
                        },
                      ]}
                      value={joinCode}
                      onChangeText={(t) =>
                        setJoinCode(t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))
                      }
                      placeholder="Enter 6-letter room code"
                      placeholderTextColor={tokens.dim}
                      autoCapitalize="characters"
                      autoCorrect={false}
                      maxLength={6}
                    />
                    <TouchableOpacity
                      style={[styles.joinCodeBtn, codeReady && styles.joinCodeBtnReady]}
                      disabled={!codeReady}
                      activeOpacity={0.85}
                      onPress={() => {
                        onClose();
                        onJoinRoom(joinCode.trim());
                      }}
                    >
                      <Text
                        style={[
                          styles.joinCodeBtnTxt,
                          codeReady && { color: '#FFFFFF' },
                        ]}
                      >
                        Join
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.createCta}
                  activeOpacity={0.85}
                  onPress={() => setCreateTarget('private')}
                >
                  <Text style={styles.createCtaTxt}>+  Create Private Room</Text>
                </TouchableOpacity>
              </>
            )}
          </ScrollView>

          {/* Room Mode Options (restricted cleanly to Online 3 min 1v1 & 3 min 1v3 King Box) */}
          <TimeOptionsModal
            visible={createTarget !== null}
            modeScope="online"
            value={roomOptions}
            title={createTarget === 'public' ? 'Public Room Type' : 'Private Room Type'}
            submitLabel={createTarget === 'public' ? 'Create Public Room' : 'Create Private Room'}
            onClose={() => setCreateTarget(null)}
            onDone={(opts) => {
              const isPublic = createTarget === 'public';
              setRoomOptions(opts);
              setCreateTarget(null);
              onClose();
              onCreateRoom({ ...opts, isPublic });
            }}
          />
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
    gap: 12,
    paddingHorizontal: SPACING.gutter,
    paddingTop: 10,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: PALETTE.divider,
  },
  backHit: { padding: 4, marginLeft: -4 },
  title: { fontSize: 21, fontWeight: '900', color: PALETTE.text, letterSpacing: -0.3 },
  segTrack: {
    flexDirection: 'row',
    marginHorizontal: SPACING.gutter,
    marginTop: 16,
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
    gap: 7,
    paddingVertical: 11,
    borderRadius: 12,
  },
  segBtnActive: { backgroundColor: PALETTE.charcoal },
  segTxt: { fontSize: 13, fontWeight: '800', color: PALETTE.textSoft },
  segTxtActive: { color: '#FFFFFF' },
  countCircle: {
    minWidth: 21,
    height: 21,
    borderRadius: 11,
    paddingHorizontal: 5,
    backgroundColor: '#EAB308',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countCircleTxt: { color: '#1C1917', fontSize: 11, fontWeight: '900' },
  body: {
    paddingHorizontal: SPACING.gutter,
    paddingTop: 16,
    paddingBottom: 28,
    gap: 16,
  },
  card: {
    ...TACTILE_CARD,
    padding: 18,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  cardKicker: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: PALETTE.muted,
  },
  emptyTxt: {
    fontSize: 13,
    color: PALETTE.muted,
    lineHeight: 19,
    paddingVertical: 6,
  },
  roomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: PALETTE.divider,
  },
  roomModeTitle: { fontSize: 16, fontWeight: '900', color: PALETTE.text },
  casualPill: {
    backgroundColor: PALETTE.pillBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  casualPillTxt: { fontSize: 10, fontWeight: '800', color: PALETTE.muted, letterSpacing: 0.5 },
  roomMeta: { fontSize: 13, fontWeight: '600', color: PALETTE.textSoft, marginTop: 4 },
  hostLine: { fontSize: 12, color: PALETTE.dim, marginTop: 3 },
  joinGreenBtn: {
    backgroundColor: PALETTE.green,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    borderBottomWidth: 3,
    borderBottomColor: PALETTE.greenDark,
  },
  joinGreenTxt: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  joinSub: {
    fontSize: 13,
    color: PALETTE.muted,
    marginTop: 6,
    marginBottom: 16,
  },
  joinRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  codeInput: {
    flex: 1,
    backgroundColor: '#EFEDE6',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    fontWeight: '700',
    color: PALETTE.text,
    letterSpacing: 1.5,
  },
  joinCodeBtn: {
    backgroundColor: '#CFD6CE',
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 12,
    borderBottomWidth: 3,
    borderBottomColor: '#B8C1B6',
  },
  joinCodeBtnReady: {
    backgroundColor: PALETTE.green,
    borderBottomColor: PALETTE.greenDark,
  },
  joinCodeBtnTxt: { fontSize: 14, fontWeight: '800', color: '#586257' },
  createCta: {
    backgroundColor: PALETTE.green,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: PALETTE.greenDark,
  },
  createCtaTxt: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
});
