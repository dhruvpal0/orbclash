import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  PanResponder,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  applyAction,
  DailyPuzzle,
  GameAction,
  GameState,
  getDailyDateKey,
  getNextDailyResetAt,
  validateWallPlacement,
  WallOrientation,
  WallPlacement,
} from '@orbclash/shared';
import { BackArrowIcon, CoinIcon } from '../components/Icons';
import { MobileBoard, pointToWallSlot } from '../components/MobileBoard';
import { ScreenContainer, useSafePadding } from '../components/ScreenContainer';
import { cardSurfaceStyle, PLAYER_ORB_COLORS, SPACING, useAppTheme } from '../theme';

interface DailyPuzzlesScreenProps {
  puzzles: DailyPuzzle[];
  solvedIds: string[];
  dateKey?: string;
  userCoins: number;
  boardThemeId: string;
  customBoardColor: string | null;
  customWallColor: string | null;
  onSolve: (
    puzzleId: string,
    notation: string
  ) => Promise<{ solved: boolean; rewardCoins: number }>;
  onRefreshDaily?: () => void;
  onBack: () => void;
}

function formatTimeUntilReset(dateKey: string): string {
  const target = new Date(getNextDailyResetAt(dateKey)).getTime();
  const diff = Math.max(0, target - Date.now());
  const hrs = Math.floor(diff / 3_600_000);
  const mins = Math.floor((diff % 3_600_000) / 60_000);
  return `${hrs}h ${mins}m`;
}

export const DailyPuzzlesScreen: React.FC<DailyPuzzlesScreenProps> = ({
  puzzles,
  solvedIds,
  dateKey = getDailyDateKey(),
  userCoins,
  boardThemeId,
  customBoardColor,
  customWallColor,
  onSolve,
  onRefreshDaily,
  onBack,
}) => {
  const { tokens } = useAppTheme();
  const safe = useSafePadding();
  const { width, height } = Dimensions.get('window');
  const boardSize = Math.max(245, Math.min(width - 36, height - safe.top - safe.bottom - 410, 350));

  const [activeIdx, setActiveIdx] = useState(0);
  const activePuzzle = puzzles[activeIdx] ?? puzzles[0];
  const [puzzleState, setPuzzleState] = useState<GameState>(() => activePuzzle.initialState);
  const [wallMode, setWallMode] = useState<WallOrientation | null>(null);
  const [dragPreview, setDragPreview] = useState<WallPlacement | null>(null);
  const [draggingOrient, setDraggingOrient] = useState<WallOrientation | null>(null);
  const [solvedCurrent, setSolvedCurrent] = useState(false);
  const [countdownTxt, setCountdownTxt] = useState(() => formatTimeUntilReset(dateKey));
  const [feedback, setFeedback] = useState<{ text: string; tone: 'info' | 'ok' | 'err' } | null>(
    null
  );

  const onRefreshRef = useRef(onRefreshDaily);
  onRefreshRef.current = onRefreshDaily;

  useEffect(() => {
    onRefreshRef.current?.();
  }, []);

  // Reset selected puzzle state if the active day/puzzle pool refreshes
  useEffect(() => {
    const next = puzzles[activeIdx] ?? puzzles[0];
    if (!next) return;
    setPuzzleState(next.initialState);
    setWallMode(null);
    setDragPreview(null);
    setSolvedCurrent(solvedIds.includes(next.id));
    setFeedback(null);
  }, [dateKey, puzzles]);

  useEffect(() => {
    setCountdownTxt(formatTimeUntilReset(dateKey));
    const timer = setInterval(() => {
      setCountdownTxt(formatTimeUntilReset(dateKey));
      if (getDailyDateKey() !== dateKey) {
        onRefreshRef.current?.();
      }
    }, 30_000);
    return () => clearInterval(timer);
  }, [dateKey]);

  const boardWrapRef = useRef<React.ComponentRef<typeof View>>(null);
  const boardRectRef = useRef({ x: 0, y: 0, width: boardSize, height: boardSize });
  const latestStateRef = useRef(puzzleState);
  latestStateRef.current = puzzleState;
  const latestDragRef = useRef<WallPlacement | null>(null);
  latestDragRef.current = dragPreview;

  const measureBoard = () => {
    boardWrapRef.current?.measureInWindow((x: number, y: number, w: number, h: number) => {
      if (w > 0 && h > 0) boardRectRef.current = { x, y, width: w, height: h };
    });
  };

  const selectPuzzle = (idx: number) => {
    const next = puzzles[idx];
    if (!next) return;
    setActiveIdx(idx);
    setPuzzleState(next.initialState);
    setWallMode(null);
    setDragPreview(null);
    setSolvedCurrent(false);
    setFeedback(null);
  };

  const attemptAction = async (action: GameAction) => {
    if (!activePuzzle || solvedCurrent) return;
    const res = applyAction(latestStateRef.current, 0, action);
    if (!res.ok) {
      setFeedback({ text: res.reason, tone: 'err' });
      return;
    }

    const check = await onSolve(activePuzzle.id, res.entry.notation);
    if (check.solved) {
      setPuzzleState(res.state);
      setSolvedCurrent(true);
      setWallMode(null);
      setFeedback({
        text:
          check.rewardCoins > 0
            ? `Solved! +${check.rewardCoins} Coins added to your balance!`
            : 'Solved! Clean tactical solution!',
        tone: 'ok',
      });
    } else {
      setFeedback({
        text: 'Not quite the winning tactic — try another move or tap Hint!',
        tone: 'err',
      });
    }
  };

  const attemptRef = useRef(attemptAction);
  attemptRef.current = attemptAction;

  const makeWallPan = (orientation: WallOrientation) =>
    useMemo(
      () =>
        PanResponder.create({
          onStartShouldSetPanResponder: () => true,
          onMoveShouldSetPanResponder: () => true,
          onPanResponderGrant: () => {
            measureBoard();
            if (!solvedCurrent) setDraggingOrient(orientation);
          },
          onPanResponderMove: (_e, g) => {
            if (solvedCurrent) return;
            const rect = boardRectRef.current;
            const slot = pointToWallSlot(
              g.moveX - rect.x,
              g.moveY - rect.y - 44,
              rect.width,
              orientation,
              false
            );
            setDragPreview(slot);
          },
          onPanResponderRelease: (_e, g) => {
            setDraggingOrient(null);
            const slot = latestDragRef.current;
            setDragPreview(null);
            if (solvedCurrent) return;
            if (Math.hypot(g.dx, g.dy) < 12) {
              setWallMode((prev) => (prev === orientation ? null : orientation));
              return;
            }
            if (!slot) return;
            const valid = validateWallPlacement(latestStateRef.current, slot, 0);
            if (!valid.valid) {
              setFeedback({ text: valid.reason, tone: 'err' });
              return;
            }
            void attemptRef.current({ type: 'wall', wall: slot });
          },
          onPanResponderTerminate: () => {
            setDraggingOrient(null);
            setDragPreview(null);
          },
        }),
      [orientation, solvedCurrent]
    );

  const hPan = makeWallPan('H');
  const vPan = makeWallPan('V');
  const cardStyle = cardSurfaceStyle(tokens);

  return (
    <ScreenContainer top bottom style={{ backgroundColor: tokens.bg }}>
      {/* Full-Page Header */}
      <View style={[styles.header, { borderBottomColor: tokens.divider }]}>
        <TouchableOpacity onPress={onBack} style={{ padding: 4 }} activeOpacity={0.7}>
          <BackArrowIcon size={22} color={tokens.text} />
        </TouchableOpacity>
        <View style={{ alignItems: 'center' }}>
          <Text style={[styles.title, { color: tokens.text }]}>Daily Puzzles</Text>
          <Text style={{ fontSize: 12, fontWeight: '700', color: tokens.muted }}>
            {solvedIds.length}/{puzzles.length} Solved Today
          </Text>
        </View>
        <View style={[styles.coinBadge, { backgroundColor: tokens.amberSoft }]}>
          <CoinIcon size={16} />
          <Text style={{ fontSize: 13, fontWeight: '900', color: tokens.amberDark }}>
            {userCoins}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollBody}
        showsVerticalScrollIndicator={false}
      >
        {/* Daily Rotation Strip */}
        <View
          style={[
            styles.rotationStrip,
            { backgroundColor: tokens.pillBg, borderColor: tokens.border },
          ]}
        >
          <Text style={{ fontSize: 12, fontWeight: '800', color: tokens.text }}>
            📅 {dateKey} Daily Edition
          </Text>
          <Text style={{ fontSize: 11, fontWeight: '700', color: tokens.green }}>
            Next rotation in {countdownTxt}
          </Text>
        </View>

        {/* Horizontal Puzzle Selector Cards */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.puzzleCardsRow}
        >
          {puzzles.map((pz, idx) => {
            const active = idx === activeIdx;
            const isDone = solvedIds.includes(pz.id);
            return (
              <TouchableOpacity
                key={pz.id}
                style={[
                  cardStyle,
                  styles.puzzleCard,
                  active && { borderColor: tokens.green, borderBottomColor: tokens.green },
                ]}
                onPress={() => selectPuzzle(idx)}
                activeOpacity={0.85}
              >
                <View style={styles.pzTopRow}>
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: '800',
                      textTransform: 'uppercase',
                      color: isDone ? tokens.green : tokens.muted,
                    }}
                  >
                    {isDone ? '✓ Solved' : `#${idx + 1} · ${pz.difficulty}`}
                  </Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                    <CoinIcon size={12} />
                    <Text style={{ fontSize: 11, fontWeight: '800', color: tokens.text }}>
                      +{pz.rewardCoins}
                    </Text>
                  </View>
                </View>
                <Text style={{ fontSize: 14, fontWeight: '800', color: tokens.text }} numberOfLines={1}>
                  {pz.title}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Active Puzzle Briefing Card */}
        {activePuzzle && (
          <View style={[cardStyle, { padding: 15 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: 18, fontWeight: '900', color: tokens.text, flex: 1 }}>
                {activePuzzle.title}
              </Text>
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {activePuzzle.initialState.gameMode === 'center_rush' && (
                  <View style={[styles.diffPill, { backgroundColor: tokens.amberSoft }]}>
                    <Text style={{ fontSize: 11, fontWeight: '800', color: tokens.amberDark }}>
                      👑 KING
                    </Text>
                  </View>
                )}
                <View style={[styles.diffPill, { backgroundColor: tokens.badgeBg }]}>
                  <Text style={{ fontSize: 11, fontWeight: '800', color: tokens.badgeText }}>
                    {activePuzzle.difficulty.toUpperCase()}
                  </Text>
                </View>
              </View>
            </View>
            <Text style={{ fontSize: 13, color: tokens.muted, lineHeight: 19, marginTop: 5 }}>
              {activePuzzle.description}
            </Text>
          </View>
        )}

        {/* Full Interactive Board */}
        <View style={{ alignItems: 'center' }}>
          <View ref={boardWrapRef} onLayout={measureBoard} collapsable={false}>
            <MobileBoard
              game={puzzleState}
              size={boardSize}
              boardSkinId={boardThemeId}
              customBoardColor={customBoardColor}
              customWallColor={customWallColor}
              canInteract={!solvedCurrent}
              myPlayerIndex={0}
              wallMode={wallMode}
              dragPreviewWall={dragPreview}
              showPaths={solvedCurrent}
              onAction={(act) => void attemptAction(act)}
              onWallReject={(r) => setFeedback({ text: r, tone: 'err' })}
            />
          </View>
        </View>

        {/* Drag / Tap Wall Dock + Controls */}
        <View style={styles.controlsRow}>
          <View
            {...hPan.panHandlers}
            style={[
              styles.wallBtn,
              {
                backgroundColor:
                  wallMode === 'H' || draggingOrient === 'H' ? tokens.green : tokens.card,
                borderColor: tokens.border,
              },
            ]}
          >
            <View
              style={{
                width: 30,
                height: 7,
                borderRadius: 4,
                backgroundColor:
                  wallMode === 'H' || draggingOrient === 'H' ? '#FFFFFF' : PLAYER_ORB_COLORS[0],
              }}
            />
          </View>

          <View
            {...vPan.panHandlers}
            style={[
              styles.wallBtn,
              {
                backgroundColor:
                  wallMode === 'V' || draggingOrient === 'V' ? tokens.green : tokens.card,
                borderColor: tokens.border,
              },
            ]}
          >
            <View
              style={{
                width: 7,
                height: 24,
                borderRadius: 4,
                backgroundColor:
                  wallMode === 'V' || draggingOrient === 'V' ? '#FFFFFF' : PLAYER_ORB_COLORS[0],
              }}
            />
          </View>

          <TouchableOpacity
            style={[styles.utilBtn, { backgroundColor: tokens.pillBg, borderColor: tokens.border }]}
            onPress={() =>
              activePuzzle && setFeedback({ text: `Hint: ${activePuzzle.hint}`, tone: 'info' })
            }
          >
            <Text style={{ fontWeight: '800', fontSize: 13, color: tokens.text }}>💡 Hint</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.utilBtn, { backgroundColor: tokens.pillBg, borderColor: tokens.border }]}
            onPress={() => selectPuzzle(activeIdx)}
          >
            <Text style={{ fontWeight: '800', fontSize: 13, color: tokens.text }}>↻ Reset</Text>
          </TouchableOpacity>
        </View>

        {/* Feedback / Solve Celebration */}
        {feedback && (
          <View
            style={[
              styles.feedbackBox,
              {
                backgroundColor:
                  feedback.tone === 'ok'
                    ? tokens.greenSoft
                    : feedback.tone === 'err'
                    ? tokens.redSoft
                    : tokens.blueSoft,
                borderColor:
                  feedback.tone === 'ok'
                    ? tokens.greenBorder
                    : feedback.tone === 'err'
                    ? tokens.red
                    : tokens.blue,
              },
            ]}
          >
            <Text
              style={{
                fontSize: 13,
                fontWeight: '800',
                color:
                  feedback.tone === 'ok'
                    ? tokens.green
                    : feedback.tone === 'err'
                    ? tokens.red
                    : tokens.blue,
              }}
            >
              {feedback.text}
            </Text>
          </View>
        )}

        {solvedCurrent && activeIdx < puzzles.length - 1 && (
          <TouchableOpacity
            style={[styles.nextBtn, { backgroundColor: tokens.green, borderBottomColor: tokens.greenDark }]}
            onPress={() => selectPuzzle(activeIdx + 1)}
          >
            <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: '900' }}>
              Next Daily Puzzle →
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.gutter,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  title: { fontSize: 20, fontWeight: '900' },
  coinBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  scrollBody: {
    paddingHorizontal: SPACING.gutter,
    paddingTop: 14,
    paddingBottom: 28,
    gap: 14,
  },
  rotationStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
  },
  puzzleCardsRow: { gap: 10, paddingBottom: 2 },
  puzzleCard: {
    width: 156,
    padding: 12,
    borderRadius: 15,
    gap: 6,
  },
  pzTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  diffPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  wallBtn: {
    width: 62,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  utilBtn: {
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackBox: {
    padding: 13,
    borderRadius: 13,
    borderWidth: 1,
  },
  nextBtn: {
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    borderBottomWidth: 4,
  },
});
