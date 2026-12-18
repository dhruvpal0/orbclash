import React, { useMemo, useState } from 'react';
import {
  Dimensions,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { applyAction, createInitialGameState, GameAction, GameState } from '@orbclash/shared';
import { MobileBoard } from '../components/MobileBoard';
import { ScreenContainer, useSafePadding } from '../components/ScreenContainer';
import { PALETTE, useAppTheme } from '../theme';

interface OnboardingScreenProps {
  initialUsername: string;
  onComplete: (username: string) => void;
}

const STEP_META = [
  {
    title: 'Reach the Baseline',
    sub: 'Tap your orb destination on the top goal row to win.',
    doneText: 'First player to reach the opposite baseline wins!',
    wallMode: null as 'H' | 'V' | null,
    build: (): GameState => {
      const s = createInitialGameState(3);
      s.players[0].position = { row: 1, col: 4 };
      s.players[1].position = { row: 5, col: 4 };
      s.walls = [
        { row: 1, col: 2, orientation: 'V', placedBy: 1 },
        { row: 1, col: 4, orientation: 'V', placedBy: 1 },
      ];
      return s;
    },
  },
  {
    title: 'Block with a Wall',
    sub: 'Red is 1 step from winning. Place a horizontal wall below Red to detour them!',
    doneText: 'Blocked! Their path is cut off, forcing a long detour.',
    wallMode: 'H' as 'H' | 'V' | null,
    build: (): GameState => {
      const s = createInitialGameState(4);
      s.players[0].position = { row: 5, col: 4 };
      s.players[1].position = { row: 7, col: 4 };
      s.walls = [
        { row: 6, col: 2, orientation: 'V', placedBy: 1 },
        { row: 6, col: 5, orientation: 'V', placedBy: 1 },
        { row: 7, col: 1, orientation: 'H', placedBy: 1 },
        { row: 7, col: 5, orientation: 'H', placedBy: 1 },
      ];
      return s;
    },
  },
  {
    title: 'Jump the Opponent',
    sub: 'Face to face in a narrow alley—tap behind Red to vault straight over them!',
    doneText: 'Jumped! Vault forward 2 spaces in a single move.',
    wallMode: null as 'H' | 'V' | null,
    build: (): GameState => {
      const s = createInitialGameState(2);
      s.players[0].position = { row: 4, col: 4 };
      s.players[1].position = { row: 3, col: 4 };
      s.walls = [
        { row: 3, col: 3, orientation: 'V', placedBy: 1 },
        { row: 3, col: 4, orientation: 'V', placedBy: 1 },
      ];
      return s;
    },
  },
  {
    title: 'Cross the Walls',
    sub: 'Two walls meet end to end. Place a vertical wall through the gap to make a +.',
    doneText: 'A plus shape! Walls can cross a junction where two walls meet.',
    wallMode: 'V' as 'H' | 'V' | null,
    build: (): GameState => {
      const s = createInitialGameState(3);
      s.players[0].position = { row: 6, col: 4 };
      s.players[1].position = { row: 2, col: 4 };
      s.walls = [
        { row: 3, col: 2, orientation: 'H', placedBy: 1 },
        { row: 3, col: 4, orientation: 'H', placedBy: 1 },
      ];
      return s;
    },
  },
];

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  initialUsername,
  onComplete,
}) => {
  const { tokens, colorMode, boardTheme, customBoardColor, customWallColor } = useAppTheme();
  const [step, setStep] = useState(0); // 0 = username, 1..4 = tutorial steps
  const [username, setUsername] = useState(initialUsername);
  const [doneStep, setDoneStep] = useState(false);
  const [game, setGame] = useState<GameState>(() => STEP_META[0].build());
  const safe = useSafePadding();
  const { width, height } = Dimensions.get('window');
  const boardSize = Math.max(240, Math.min(width - 36, height - safe.top - safe.bottom - 260, 360));

  const randomizeName = () => {
    const prefixes = ['Lunar', 'Apex', 'Swift', 'Prism', 'Nova', 'Grid'];
    const nouns = ['Tactician', 'Runner', 'Vault', 'Cipher', 'Pulse', 'Knight'];
    const p = prefixes[Math.floor(Math.random() * prefixes.length)];
    const n = nouns[Math.floor(Math.random() * nouns.length)];
    setUsername(`${p}${n}${Math.floor(10 + Math.random() * 89)}`);
  };

  const currentMeta = useMemo(() => (step >= 1 ? STEP_META[step - 1] : null), [step]);

  const goStep = (next: number) => {
    if (next > STEP_META.length) {
      onComplete(username.trim() || initialUsername);
      return;
    }
    setStep(next);
    setDoneStep(false);
    setGame(STEP_META[next - 1].build());
  };

  const handleAction = (action: GameAction) => {
    const res = applyAction(game, 0, action);
    if (res.ok) {
      setGame(res.state);
      setDoneStep(true);
    }
  };

  if (step === 0) {
    return (
      <ScreenContainer top bottom style={[styles.root, { backgroundColor: tokens.bg }]}>
        <View style={styles.centerCard}>
          <View style={styles.logoBadge}>
            <View style={[styles.dot, { backgroundColor: PALETTE.blue }]} />
            <View style={[styles.dot, { backgroundColor: PALETTE.red, marginLeft: -6 }]} />
          </View>
          <Text style={[styles.title, { color: tokens.text }]}>Choose your username</Text>
          <Text style={[styles.subtitle, { color: tokens.muted }]}>This is how friends find and add you.</Text>

          <View style={styles.inputRow}>
            <TextInput
              style={[
                styles.nameInput,
                { backgroundColor: tokens.card, borderColor: tokens.border, color: tokens.text },
              ]}
              value={username}
              onChangeText={setUsername}
              maxLength={24}
              placeholder="@player_name"
              placeholderTextColor={tokens.dim}
            />
            <TouchableOpacity
              style={[styles.diceBtn, { backgroundColor: tokens.card, borderColor: tokens.border }]}
              onPress={randomizeName}
            >
              <Text style={{ fontSize: 18 }}>🔀</Text>
            </TouchableOpacity>
          </View>
          <Text style={[styles.helper, { color: tokens.dim }]}>Letters, numbers and _ · 24 characters max.</Text>
        </View>

        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.greenBtn} onPress={() => goStep(1)}>
            <Text style={styles.greenBtnText}>Continue @{username.trim() || 'player'}</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer top bottom style={[styles.root, { backgroundColor: tokens.bg }]}>
      <View style={styles.topRow}>
        <TouchableOpacity onPress={() => (step === 1 ? setStep(0) : goStep(step - 1))}>
          <Text style={[styles.skipTxt, { color: tokens.muted }]}>‹ Back</Text>
        </TouchableOpacity>
        <View style={styles.dots}>
          {STEP_META.map((_, idx) => (
            <View
              key={idx}
              style={[
                styles.stepDot,
                { backgroundColor: tokens.borderStrong },
                idx + 1 === step && styles.stepDotActive,
                idx + 1 < step && styles.stepDotDone,
              ]}
            />
          ))}
        </View>
        <TouchableOpacity onPress={() => onComplete(username.trim() || initialUsername)}>
          <Text style={[styles.skipTxt, { color: tokens.muted }]}>Skip</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.headerBlock}>
        <Text style={[styles.tutTitle, { color: tokens.text }]}>{currentMeta?.title}</Text>
        <Text style={[styles.tutSub, { color: colorMode === 'dark' ? tokens.textSoft : PALETTE.muted }]}>
          {doneStep ? currentMeta?.doneText : currentMeta?.sub}
        </Text>
      </View>

      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <MobileBoard
          game={game}
          size={boardSize}
          canInteract={!doneStep}
          myPlayerIndex={0}
          wallMode={currentMeta?.wallMode ?? null}
          showPaths={doneStep}
          boardSkinId={boardTheme.id}
          customBoardColor={customBoardColor}
          customWallColor={customWallColor}
          onAction={handleAction}
        />
      </View>

      <View style={styles.bottomBar}>
        {doneStep ? (
          <TouchableOpacity style={styles.greenBtn} onPress={() => goStep(step + 1)}>
            <Text style={styles.greenBtnText}>
              {step === STEP_META.length ? 'Start Game →' : 'Continue →'}
            </Text>
          </TouchableOpacity>
        ) : (
          <Text style={styles.tipFooter}>
            {currentMeta?.wallMode
              ? 'Tap any grid tile to preview wall, then tap ✓ Place Wall'
              : 'Tap a glowing blue circle to move your orb'}
          </Text>
        )}
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.bg, justifyContent: 'space-between' },
  centerCard: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  logoBadge: { flexDirection: 'row', marginBottom: 20 },
  dot: { width: 32, height: 32, borderRadius: 16, borderWidth: 3, borderColor: '#fff' },
  title: { fontSize: 24, fontWeight: '800', color: PALETTE.text, marginBottom: 6 },
  subtitle: { fontSize: 14, color: PALETTE.muted, marginBottom: 24 },
  inputRow: { flexDirection: 'row', width: '100%', gap: 10 },
  nameInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: PALETTE.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    fontWeight: '600',
    color: PALETTE.text,
  },
  diceBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 1.5,
    borderColor: PALETTE.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helper: { marginTop: 10, fontSize: 12, color: PALETTE.dim },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 12,
  },
  skipTxt: { fontSize: 14, fontWeight: '600', color: PALETTE.muted },
  dots: { flexDirection: 'row', gap: 6 },
  stepDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: PALETTE.borderStrong },
  stepDotActive: { width: 22, backgroundColor: PALETTE.green },
  stepDotDone: { backgroundColor: PALETTE.green },
  headerBlock: { alignItems: 'center', paddingHorizontal: 22, paddingTop: 14 },
  tutTitle: { fontSize: 21, fontWeight: '800', color: PALETTE.text },
  tutSub: { fontSize: 14, color: PALETTE.muted, textAlign: 'center', marginTop: 4 },
  bottomBar: { padding: 18 },
  greenBtn: {
    backgroundColor: PALETTE.green,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: PALETTE.greenDark,
  },
  greenBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  tipFooter: { textAlign: 'center', color: PALETTE.muted, fontSize: 13 },
});
