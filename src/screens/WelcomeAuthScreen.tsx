import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Rect } from 'react-native-svg';
import { GoogleLogo } from '../components/GoogleSignInModal';
import { ScreenContainer } from '../components/ScreenContainer';
import { PALETTE, useAppTheme } from '../theme';

interface WelcomeAuthScreenProps {
  appName: string;
  onContinueGoogle: () => void;
  onContinueGuest: () => void;
}

export const WelcomeAuthScreen: React.FC<WelcomeAuthScreenProps> = ({
  appName,
  onContinueGoogle,
  onContinueGuest,
}) => {
  const { tokens } = useAppTheme();

  return (
    <ScreenContainer top bottom style={[styles.root, { backgroundColor: tokens.bg }]}>
      <View style={styles.hero}>
        {/* Brand Twin-Orb Mark */}
        <View style={styles.brandBadge}>
          <View style={[styles.orbDot, { backgroundColor: PALETTE.blue }]} />
          <View style={[styles.orbDot, { backgroundColor: PALETTE.red, marginLeft: -8 }]} />
        </View>

        <Text style={[styles.title, { color: tokens.text }]}>{appName}</Text>
        <Text style={[styles.subtitle, { color: tokens.muted }]}>
          9×9 Wall-Maze Strategy Duel · Race to the far baseline, lock walls, outthink rivals.
        </Text>

        {/* Clean Tactical Board Artwork */}
        <View style={[styles.boardPreview, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
          <Svg width={196} height={196} viewBox="0 0 180 180">
            <Rect width={180} height={180} rx={18} fill="#E6E2D8" />
            {Array.from({ length: 5 }).map((_, r) =>
              Array.from({ length: 5 }).map((__, c) => (
                <Rect
                  key={`${r}-${c}`}
                  x={12 + c * 32}
                  y={12 + r * 32}
                  width={26}
                  height={26}
                  rx={6}
                  fill={r === 0 ? '#DDE7F4' : r === 4 ? '#F3DFDA' : '#F6F4EE'}
                />
              ))
            )}
            <Rect x={44} y={71} width={60} height={6} rx={3} fill="#2563EB" />
            <Rect x={103} y={44} width={6} height={60} rx={3} fill="#EF4444" />
            <Rect x={44} y={135} width={60} height={6} rx={3} fill="#756F65" />
            <Circle cx={57} cy={57} r={11} fill="#2563EB" />
            <Circle cx={53} cy={53} r={3} fill="#FFFFFF" opacity={0.65} />
            <Circle cx={121} cy={121} r={11} fill="#EF4444" />
            <Circle cx={117} cy={117} r={3} fill="#FFFFFF" opacity={0.65} />
          </Svg>
        </View>
      </View>

      {/* Strictly Two Entry Methods: Continue with Google & Continue as Guest */}
      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.googleBtn,
            {
              backgroundColor: tokens.card,
              borderColor: tokens.borderStrong,
              borderBottomColor: tokens.borderStrong,
            },
          ]}
          onPress={onContinueGoogle}
          activeOpacity={0.85}
        >
          <GoogleLogo size={20} />
          <Text style={[styles.googleBtnTxt, { color: tokens.text }]}>Continue with Google</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.guestBtn} onPress={onContinueGuest} activeOpacity={0.85}>
          <Text style={styles.guestBtnTxt}>Continue as Guest</Text>
        </TouchableOpacity>

        <Text style={[styles.footerNote, { color: tokens.muted }]}>
          Play instantly as Guest, or link Google anytime to save ELO, Coins &amp; Friends.
        </Text>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  root: {
    justifyContent: 'space-between',
    paddingHorizontal: 24,
  },
  hero: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandBadge: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  orbDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: PALETTE.text,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 14,
    color: PALETTE.muted,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 8,
    maxWidth: 300,
  },
  boardPreview: {
    marginTop: 28,
    padding: 8,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: PALETTE.border,
  },
  actions: {
    gap: 12,
    paddingBottom: 12,
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    paddingVertical: 15,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: PALETTE.borderStrong,
    borderBottomWidth: 4,
    borderBottomColor: '#D4CFC4',
  },
  googleBtnTxt: {
    fontSize: 16,
    fontWeight: '800',
    color: PALETTE.text,
  },
  guestBtn: {
    backgroundColor: PALETTE.green,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: PALETTE.greenDark,
  },
  guestBtnTxt: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  footerNote: {
    textAlign: 'center',
    fontSize: 12,
    color: PALETTE.dim,
    marginTop: 4,
    lineHeight: 17,
  },
});
