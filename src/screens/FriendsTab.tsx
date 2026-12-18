import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { GoogleLogo } from '../components/GoogleSignInModal';
import { DarkAvatarTile } from '../components/Icons';
import type { FriendRecord } from '../services/api';
import { cardSurfaceStyle, PALETTE, SPACING, TACTILE_CARD, TACTILE_PILL, useAppTheme } from '../theme';

interface FriendsTabProps {
  isSignedIn: boolean;
  friends: FriendRecord[];
  onOpenAuth: () => void;
  onAddFriend: (username: string) => Promise<void>;
  onRespondFriend: (id: string, accept: boolean) => Promise<void>;
  onChallengeFriend: (username: string) => void;
}

export const FriendsTab: React.FC<FriendsTabProps> = ({
  isSignedIn,
  friends,
  onOpenAuth,
  onAddFriend,
  onRespondFriend,
  onChallengeFriend,
}) => {
  const { tokens, colorMode } = useAppTheme();
  const themedCard = cardSurfaceStyle(tokens);
  const [targetName, setTargetName] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  if (!isSignedIn) {
    return (
      <View style={[styles.root, { backgroundColor: tokens.bg }]}>
        <View style={[styles.header, { borderBottomColor: tokens.divider }]}>
          <Text style={[styles.title, { color: tokens.text }]}>Friends</Text>
        </View>
        <View style={styles.guestWrap}>
          <View style={[styles.guestCard, themedCard]}>
            <Text style={[styles.guestTitle, { color: tokens.text }]}>Friends need saving</Text>
            <Text style={[styles.guestSub, { color: tokens.muted }]}>
              Guest progress lives only on this device. Continue with Google to add friends,
              challenge, and get requests.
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
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <GoogleLogo size={18} />
                <Text style={[styles.saveBtnTxt, { color: tokens.text }]}>Save with Google</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  const pendingIncoming = friends.filter((f) => f.status === 'pending' && f.direction === 'incoming');
  const accepted = friends.filter((f) => f.status === 'accepted');

  return (
    <View style={[styles.root, { backgroundColor: tokens.bg }]}>
      <View style={[styles.header, { borderBottomColor: tokens.divider }]}>
        <Text style={[styles.title, { color: tokens.text }]}>Friends ({accepted.length})</Text>
      </View>

      <View style={{ paddingHorizontal: 16, paddingTop: 12, marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: tokens.card,
                borderColor: tokens.border,
                color: tokens.text,
              },
            ]}
            placeholder="Add friend by username..."
            placeholderTextColor={tokens.dim}
            value={targetName}
            onChangeText={setTargetName}
          />
          <TouchableOpacity
            style={styles.addBtn}
            onPress={async () => {
              if (!targetName.trim()) return;
              try {
                await onAddFriend(targetName.trim());
                setMsg(`Friend request sent to ${targetName.trim()}!`);
                setTargetName('');
              } catch (e) {
                setMsg(e instanceof Error ? e.message : 'Unable to send request.');
              }
            }}
          >
            <Text style={{ color: '#fff', fontWeight: '800' }}>Add</Text>
          </TouchableOpacity>
        </View>
        {msg && <Text style={{ marginTop: 6, fontSize: 12, color: PALETTE.green }}>{msg}</Text>}
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, gap: 10 }}>
        {pendingIncoming.length > 0 && (
          <View style={{ marginBottom: 8 }}>
            <Text style={[styles.secLbl, { color: tokens.dim }]}>PENDING REQUESTS</Text>
            {pendingIncoming.map((req) => (
              <View key={req.id} style={[styles.row, themedCard]}>
                <View>
                  <Text style={[styles.name, { color: tokens.text }]}>{req.friend.username}</Text>
                  <Text style={[styles.sub, { color: tokens.muted }]}>ELO {req.friend.rating}</Text>
                </View>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <TouchableOpacity
                    style={styles.acceptBtn}
                    onPress={() => void onRespondFriend(req.id, true)}
                  >
                    <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>Accept</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.declineBtn, { backgroundColor: tokens.pillBg }]}
                    onPress={() => void onRespondFriend(req.id, false)}
                  >
                    <Text style={{ color: tokens.muted, fontWeight: '700', fontSize: 12 }}>Ignore</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        <Text style={[styles.secLbl, { color: tokens.dim }]}>YOUR FRIENDS</Text>
        {accepted.length === 0 ? (
          <Text style={{ color: tokens.muted, fontSize: 13 }}>
            No friends added yet. Enter a player&apos;s username above (e.g. ALICEONACID or Boss).
          </Text>
        ) : (
          accepted.map((f) => (
            <View key={f.id} style={[styles.row, themedCard]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <DarkAvatarTile letter={f.friend.username[0] ?? 'F'} size={42} />
                <View>
                  <Text style={[styles.name, { color: tokens.text }]}>{f.friend.username}</Text>
                  <Text style={[styles.sub, { color: tokens.muted }]}>
                    ELO {f.friend.rating} · {f.friend.wins}W-{f.friend.losses}L
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.acceptBtn}
                onPress={() => onChallengeFriend(f.friend.username)}
              >
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>Duel</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.bg },
  header: {
    paddingHorizontal: SPACING.gutter,
    paddingTop: 10,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: PALETTE.divider,
  },
  title: { fontSize: 23, fontWeight: '900', color: PALETTE.text, letterSpacing: -0.4 },
  guestWrap: { flex: 1, justifyContent: 'center', paddingHorizontal: 22 },
  guestCard: {
    ...TACTILE_CARD,
    padding: 24,
    alignItems: 'center',
  },
  guestTitle: { fontSize: 19, fontWeight: '900', color: PALETTE.text, marginBottom: 8 },
  guestSub: {
    fontSize: 14,
    color: PALETTE.muted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  saveBtn: {
    ...TACTILE_PILL,
    width: '100%',
    paddingVertical: 14,
    backgroundColor: '#FAF9F5',
    alignItems: 'center',
  },
  saveBtnTxt: { fontWeight: '800', color: PALETTE.text, fontSize: 15 },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: PALETTE.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
  },
  addBtn: {
    backgroundColor: PALETTE.green,
    paddingHorizontal: 18,
    borderRadius: 12,
    justifyContent: 'center',
    borderBottomWidth: 3,
    borderBottomColor: PALETTE.greenDark,
  },
  secLbl: { fontSize: 11, fontWeight: '800', color: PALETTE.dim, letterSpacing: 1, marginBottom: 10, marginTop: 12 },
  row: {
    ...TACTILE_CARD,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 13,
    marginBottom: 10,
  },
  name: { fontWeight: '800', fontSize: 15, color: PALETTE.text },
  sub: { fontSize: 12, color: PALETTE.muted, marginTop: 2 },
  acceptBtn: { backgroundColor: PALETTE.green, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  declineBtn: { backgroundColor: PALETTE.pillBg, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10 },
});
