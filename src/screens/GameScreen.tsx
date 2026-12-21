import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Dimensions,
  Modal,
  PanResponder,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  analyzeMatch,
  applyAction,
  BotProfile,
  createInitialGameState,
  GameAction,
  GameState,
  PlayerIndex,
  QUICK_EMOJIS,
  RoomSnapshot,
  TimeControl,
  UNLIMITED_WALLS,
  validateWallPlacement,
  WallOrientation,
  WallPlacement,
} from '@orbclash/shared';
import { BackArrowIcon, DiamondIcon, PaletteIcon } from '../components/Icons';
import { MobileBoard, pointToWallSlot } from '../components/MobileBoard';
import { ScreenContainer, useSafePadding } from '../components/ScreenContainer';
import {
  PALETTE,
  PLAYER_ORB_COLORS,
  SPACING,
  TACTILE_CARD,
  TACTILE_PILL,
  useAppTheme,
} from '../theme';

export type MobileActiveMatch =
  | { kind: 'online'; room: RoomSnapshot; playerIndex: PlayerIndex }
  | { kind: 'bot'; game: GameState; bot: BotProfile; username: string; timeControl: TimeControl }
  | { kind: 'local'; game: GameState; playerCount: number; timeControl: TimeControl };

interface GameScreenProps {
  match: MobileActiveMatch;
  boardSkinId: string;
  customBoardColor?: string | null;
  customWallColor?: string | null;
  allowEmojis: boolean;
  incomingEmoji: { username: string; emoji: string } | null;
  onAction: (action: GameAction) => void;
  onLocalTimeout?: (winner: PlayerIndex) => void;
  onSendEmoji: (emoji: string) => void;
  onResign: () => void;
  onRematch: () => void;
  onOpenPremium: () => void;
  onOpenThemes: () => void;
  onLeave: () => void;
}

function fmtClock(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  match,
  boardSkinId,
  customBoardColor = null,
  customWallColor = null,
  allowEmojis,
  incomingEmoji,
  onAction,
  onLocalTimeout,
  onSendEmoji,
  onResign,
  onRematch,
  onOpenPremium,
  onOpenThemes,
  onLeave,
}) => {
  const { tokens } = useAppTheme();
  const [wallMode, setWallMode] = useState<WallOrientation | null>(null);
  const [dragPreview, setDragPreview] = useState<WallPlacement | null>(null);
  const [draggingOrient, setDraggingOrient] = useState<WallOrientation | null>(null);
  const [showPaths, setShowPaths] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [showWinModal, setShowWinModal] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [replayPly, setReplayPly] = useState<number | null>(null);
  const [nowTs, setNowTs] = useState(() => Date.now());

  // Local / Bot real-time clocks (starts from match.timeControl.initialMs)
  const localInitialMs = match.kind === 'online' ? 0 : match.timeControl.initialMs;
  const [localClocks, setLocalClocks] = useState<number[]>(() =>
    Array.from({ length: 4 }, () => localInitialMs)
  );
  const lastLocalTickRef = useRef<number>(Date.now());

  const game = match.kind === 'online' ? match.room.game : match.game;
  const myIndex: PlayerIndex | null =
    match.kind === 'online' ? match.playerIndex : match.kind === 'bot' ? 0 : null;
  const flipped = myIndex === 1;
  const safe = useSafePadding();
  const { width, height } = Dimensions.get('window');
  const boardSize = Math.max(250, Math.min(width - 20, height - safe.top - safe.bottom - 315, 390));

  // Board screen bounds for drag-and-drop wall placement
  const boardWrapRef = useRef<React.ComponentRef<typeof View>>(null);
  const boardRectRef = useRef({ x: 0, y: 0, width: boardSize, height: boardSize });
  const latestGameRef = useRef(game);
  latestGameRef.current = game;
  const latestDragRef = useRef<WallPlacement | null>(null);
  latestDragRef.current = dragPreview;

  const measureBoard = () => {
    boardWrapRef.current?.measureInWindow((x: number, y: number, w: number, h: number) => {
      if (w > 0 && h > 0) {
        boardRectRef.current = { x, y, width: w, height: h };
      }
    });
  };

  // Reset clocks & win modal when a brand-new match or rematch starts
  useEffect(() => {
    if (game.history.length === 0 && game.winner === null) {
      setLocalClocks(Array.from({ length: 4 }, () => localInitialMs));
      lastLocalTickRef.current = Date.now();
      setShowWinModal(false);
      setReplayPly(null);
    }
  }, [game.history.length, game.winner, localInitialMs]);

  // Show DuoOrb Victory Card automatically when winner is decided
  useEffect(() => {
    if (game.winner !== null) {
      setDragPreview(null);
      setDraggingOrient(null);
      setWallMode(null);
      setShowWinModal(true);
    }
  }, [game.winner]);

  // Online clock ticker
  useEffect(() => {
    if (match.kind !== 'online' || match.room.status !== 'playing') return;
    const t = setInterval(() => setNowTs(Date.now()), 250);
    return () => clearInterval(t);
  }, [match]);

  // Local / Bot real-time ticking countdown clock
  useEffect(() => {
    if (match.kind === 'online' || localInitialMs <= 0 || game.winner !== null) return;
    lastLocalTickRef.current = Date.now();
    const id = setInterval(() => {
      const now = Date.now();
      const dt = now - lastLocalTickRef.current;
      lastLocalTickRef.current = now;
      const active = latestGameRef.current.currentTurn;
      setLocalClocks((prev) => {
        const next = [...prev];
        const rem = Math.max(0, (next[active] ?? localInitialMs) - dt);
        next[active] = rem;
        if (rem <= 0 && latestGameRef.current.winner === null) {
          const winner = (((active + 1) % latestGameRef.current.players.length) as PlayerIndex);
          setTimeout(() => onLocalTimeout?.(winner), 0);
        }
        return next;
      });
    }, 250);
    return () => clearInterval(id);
  }, [match.kind, localInitialMs, game.winner, onLocalTimeout]);

  // Reconstruct board at `replayPly` when stepping < Back / > Forward
  const displayedGame = useMemo(() => {
    if (replayPly === null || replayPly >= game.history.length) return game;
    let cursor = createInitialGameState(game.wallsPerPlayer, game.gameMode, game.playerCount);
    for (let i = 0; i < replayPly; i++) {
      const entry = game.history[i];
      const res = applyAction(cursor, entry.player, entry.action, entry.timestamp);
      if (res.ok) cursor = res.state;
    }
    return cursor;
  }, [game, replayPly]);

  const isViewingHistory = replayPly !== null && replayPly < game.history.length;

  const analysis = useMemo(
    () => (game.winner !== null && game.players.length === 2 ? analyzeMatch(game) : null),
    [game]
  );

  const canActNow =
    !isViewingHistory &&
    game.winner === null &&
    (match.kind !== 'online' || match.room.status === 'playing') &&
    (myIndex === null || myIndex === game.currentTurn);

  const canActRef = useRef(canActNow);
  canActRef.current = canActNow;
  const commitActionWithIncrement = (act: GameAction) => {
    if (match.kind !== 'online' && match.timeControl.incrementMs > 0) {
      const mover = latestGameRef.current.currentTurn;
      setLocalClocks((prev) => {
        const next = [...prev];
        next[mover] = (next[mover] ?? localInitialMs) + match.timeControl.incrementMs;
        return next;
      });
    }
    onAction(act);
  };
  const onActionRef = useRef(commitActionWithIncrement);
  onActionRef.current = commitActionWithIncrement;

  // Build smooth PanResponder for Drag-and-Drop Horizontal & Vertical Walls (Video 00:17-00:21!)
  const makeWallPanResponder = (orientation: WallOrientation) =>
    useMemo(
      () =>
        PanResponder.create({
          onStartShouldSetPanResponder: () => true,
          onMoveShouldSetPanResponder: () => true,
          onPanResponderGrant: () => {
            measureBoard();
            if (!canActRef.current) return;
            const cur = latestGameRef.current;
            const rem = cur.players[cur.currentTurn]?.wallsRemaining ?? 0;
            if (rem !== UNLIMITED_WALLS && rem <= 0) {
              setNotice('No walls left!');
              return;
            }
            setDraggingOrient(orientation);
            setNotice(null);
          },
          onPanResponderMove: (_evt, gesture) => {
            if (!canActRef.current) return;
            const rect = boardRectRef.current;
            // Slight upward offset (-46px) so wall snaps clearly above fingertip!
            const localX = gesture.moveX - rect.x;
            const localY = gesture.moveY - rect.y - 46;
            const slot = pointToWallSlot(localX, localY, rect.width, orientation, flipped);
            setDragPreview(slot);
          },
          onPanResponderRelease: (_evt, gesture) => {
            setDraggingOrient(null);
            const draggedDistance = Math.hypot(gesture.dx, gesture.dy);
            const slot = latestDragRef.current;
            setDragPreview(null);

            if (!canActRef.current) return;

            // Short tap (<12px) toggles tap-to-place mode cleanly
            if (draggedDistance < 12) {
              setWallMode((prev) => (prev === orientation ? null : orientation));
              return;
            }

            if (!slot) return; // Dragged back off board -> cancel cleanly
            const cur = latestGameRef.current;
            const check = validateWallPlacement(cur, slot, cur.currentTurn);
            if (!check.valid) {
              setNotice(check.reason);
              return;
            }
            setWallMode(null);
            setNotice(null);
            onActionRef.current({ type: 'wall', wall: slot });
          },
          onPanResponderTerminate: () => {
            setDraggingOrient(null);
            setDragPreview(null);
          },
        }),
      [orientation, flipped]
    );

  const hWallPan = makeWallPanResponder('H');
  const vWallPan = makeWallPanResponder('V');

  const playerLabel = (idx: number) => {
    if (match.kind === 'online') return match.room.players[idx]?.username ?? `P${idx + 1}`;
    if (match.kind === 'bot') return idx === 0 ? match.username : match.bot.name;
    return `P${idx + 1}`;
  };

  const getClock = (idx: number): string | null => {
    if (match.kind === 'online') {
      if (match.room.timeControl.initialMs <= 0) return null;
      let ms = match.room.players[idx]?.timeRemainingMs ?? match.room.timeControl.initialMs;
      if (match.room.status === 'playing' && game.currentTurn === idx) {
        ms = Math.max(0, ms - Math.max(0, nowTs - match.room.lastTickAt));
      }
      return fmtClock(ms);
    }
    if (localInitialMs <= 0) return null;
    return fmtClock(localClocks[idx] ?? localInitialMs);
  };

  const topIdx = flipped ? 0 : 1;
  const bottomIdx = flipped ? 1 : 0;
  const activePlayer = displayedGame.currentTurn;
  const activeWallsLeft = displayedGame.players[activePlayer]?.wallsRemaining ?? 0;
  const hasWalls = activeWallsLeft === UNLIMITED_WALLS || activeWallsLeft > 0;
  const fmtWalls = (w: number) => (w === UNLIMITED_WALLS ? '∞' : String(w));
  const activeDockColor = PLAYER_ORB_COLORS[activePlayer] ?? PALETTE.blue;

  const winReasonLabel: Record<string, string> = {
    goal_reached: 'by Goal Reached',
    timeout: 'by Time Out',
    resign: 'by Resignation',
    disconnect: 'by Opponent Disconnect',
  };

  const winnerGradeSummary = useMemo(() => {
    if (!analysis || game.winner === null) return null;
    const idx = game.winner === 0 || game.winner === 1 ? game.winner : 0;
    const c = analysis.counts[idx];
    return {
      good: c.good + c.excellent,
      best: c.best,
      blunder: c.blunder + c.mistake,
      inaccuracy: c.inaccuracy,
    };
  }, [analysis, game.winner]);

  const currentPly = replayPly ?? game.history.length;

  return (
    <ScreenContainer top bottom={false} style={[styles.root, { backgroundColor: tokens.bg }]}>
      {/* Top DuoOrb Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity onPress={onLeave} style={styles.backHit} activeOpacity={0.7}>
          <BackArrowIcon size={21} color={tokens.text} />
        </TouchableOpacity>
        <View style={styles.brandCenter}>
          <View style={{ flexDirection: 'row' }}>
            <View style={[styles.logoOrb, { backgroundColor: PALETTE.blue }]} />
            <View style={[styles.logoOrb, { backgroundColor: PALETTE.red, marginLeft: -5 }]} />
          </View>
          <Text style={[styles.brandTxt, { color: tokens.text }]}>OrbClash</Text>
          {match.kind === 'online' && (
            <View style={[styles.roomBadge, { backgroundColor: tokens.pillBg }]}>
              <Text style={[styles.roomBadgeTxt, { color: tokens.textSoft }]}>{match.room.code}</Text>
            </View>
          )}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <TouchableOpacity
            style={[styles.pathPill, { backgroundColor: tokens.card, borderColor: tokens.border }]}
            onPress={onOpenThemes}
          >
            <PaletteIcon size={15} color={tokens.accent} />
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.pathPill,
              { backgroundColor: tokens.card, borderColor: tokens.border },
              showPaths && { backgroundColor: tokens.greenSoft, borderColor: tokens.green },
            ]}
            onPress={() => setShowPaths((v) => !v)}
          >
            <Text style={[styles.pathTxt, { color: showPaths ? tokens.green : tokens.textSoft }]}>
              {showPaths ? 'Paths ON' : 'Paths'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Incoming Quick Emoji Bubble */}
      {incomingEmoji && (
        <View style={[styles.emojiToast, { backgroundColor: tokens.card, borderColor: tokens.border }]}>
          <Text style={{ fontSize: 13, fontWeight: '800', color: tokens.text }}>
            {incomingEmoji.username}: {incomingEmoji.emoji}
          </Text>
        </View>
      )}

      {/* Multi-Player Strip for 3-4 Player Center King / Race OR Classic 2-Player Top HUD */}
      {game.players.length > 2 ? (
        <View style={styles.multiHudRow}>
          {game.players.map((p) => {
            const isTurn = game.currentTurn === p.index && game.winner === null;
            const c = PLAYER_ORB_COLORS[p.index] ?? PALETTE.blue;
            return (
              <View
                key={p.index}
                style={[
                  styles.multiHudPill,
                  {
                    backgroundColor: tokens.card,
                    borderColor: isTurn ? c : tokens.border,
                  },
                ]}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: c }} />
                  <Text style={{ fontSize: 12, fontWeight: '900', color: tokens.text }} numberOfLines={1}>
                    {playerLabel(p.index)}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <View style={{ width: 10, height: 3.5, borderRadius: 2, backgroundColor: c }} />
                  <Text style={{ fontSize: 11, fontWeight: '700', color: tokens.muted }}>
                    {fmtWalls(p.wallsRemaining)} {getClock(p.index) ? `· ${getClock(p.index)}` : ''}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>
      ) : (
        <View style={styles.playerStrip}>
          <View style={styles.playerLeft}>
            <View style={[styles.pBadge, { backgroundColor: PLAYER_ORB_COLORS[topIdx] }]}>
              <Text style={styles.pBadgeTxt}>P</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={[styles.pName, { color: tokens.text }]}>{playerLabel(topIdx)}</Text>
              {game.currentTurn === topIdx && game.winner === null && (
                <View style={[styles.turnDot, { backgroundColor: PLAYER_ORB_COLORS[topIdx] }]} />
              )}
            </View>
          </View>

          <View style={styles.topRightStack}>
            <View
              style={[
                styles.wallMiniPill,
                { backgroundColor: tokens.card, borderColor: tokens.border },
              ]}
            >
              <View style={[styles.wallMiniIcon, { backgroundColor: PLAYER_ORB_COLORS[topIdx] }]} />
              <Text style={[styles.wallMiniTxt, { color: tokens.text }]}>
                {fmtWalls(displayedGame.players[topIdx]?.wallsRemaining ?? 0)}
              </Text>
            </View>
            {getClock(topIdx) && (
              <View
                style={[
                  styles.clockPill,
                  { backgroundColor: tokens.card, borderColor: tokens.border },
                  game.currentTurn === topIdx &&
                    game.winner === null && {
                      borderColor: tokens.green,
                      backgroundColor: tokens.greenSoft,
                    },
                ]}
              >
                <Text style={[styles.clockTxt, { color: tokens.text }]}>⏱ {getClock(topIdx)}</Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Center 9x9 Interactive Tactical Board */}
      <View style={styles.boardStage}>
        <View ref={boardWrapRef} onLayout={measureBoard} collapsable={false}>
          <MobileBoard
            game={displayedGame}
            size={boardSize}
            boardSkinId={boardSkinId}
            customBoardColor={customBoardColor}
            customWallColor={customWallColor}
            canInteract={canActNow}
            myPlayerIndex={myIndex}
            flipped={flipped}
            wallMode={wallMode}
            dragPreviewWall={dragPreview}
            showPaths={showPaths}
            onAction={(act) => {
              setWallMode(null);
              setNotice(null);
              setReplayPly(null);
              commitActionWithIncrement(act);
            }}
            onWallReject={(r) => setNotice(r)}
          />
        </View>

        {/* Waiting Room Card inside Online Room until opponent joins */}
        {match.kind === 'online' && match.room.status === 'waiting' && (
          <View style={styles.waitOverlay}>
            <View style={styles.waitCard}>
              <Text style={styles.waitKicker}>PRIVATE / PUBLIC ROOM READY</Text>
              <Text style={styles.waitCode}>{match.room.code}</Text>
              <Text style={styles.waitSub}>
                Share this 6-letter code with a friend. The real-time match launches automatically as
                soon as they join ({match.room.players.filter(Boolean).length}/{match.room.maxPlayers}).
              </Text>
              <TouchableOpacity style={styles.cancelWaitBtn} onPress={onLeave}>
                <Text style={{ fontWeight: '800', color: PALETTE.text }}>Cancel Room</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {notice && <Text style={styles.noticeTxt}>{notice}</Text>}
      </View>

      {/* Bottom Player Row (only in 2P; in 3P/4P shows active turn label) */}
      {game.players.length > 2 ? (
        <View style={styles.playerStrip}>
          <View style={styles.playerLeft}>
            <View style={[styles.pBadge, { backgroundColor: activeDockColor }]}>
              <Text style={styles.pBadgeTxt}>P{activePlayer + 1}</Text>
            </View>
            <Text style={[styles.pName, { color: tokens.text }]}>
              {game.winner !== null
                ? `${playerLabel(game.winner)} Won!`
                : `${playerLabel(activePlayer)}'s Turn · Reach Center King`}
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.playerStrip}>
          <View style={styles.playerLeft}>
            <View style={[styles.pBadge, { backgroundColor: PLAYER_ORB_COLORS[bottomIdx] }]}>
              <Text style={styles.pBadgeTxt}>P</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={[styles.pName, { color: tokens.text }]}>{playerLabel(bottomIdx)}</Text>
              {game.currentTurn === bottomIdx && game.winner === null && (
                <View style={[styles.turnDot, { backgroundColor: PLAYER_ORB_COLORS[bottomIdx] }]} />
              )}
            </View>
          </View>

          {getClock(bottomIdx) && (
            <View
              style={[
                styles.clockPill,
                { backgroundColor: tokens.card, borderColor: tokens.border },
                game.currentTurn === bottomIdx &&
                  game.winner === null && {
                    borderColor: tokens.green,
                    backgroundColor: tokens.greenSoft,
                  },
              ]}
            >
              <Text style={[styles.clockTxt, { color: tokens.text }]}>⏱ {getClock(bottomIdx)}</Text>
            </View>
          )}
        </View>
      )}

      {/* DuoOrb Drag-and-Drop Wall Dock: [ ═══ ]  10/∞  [ ║ ] */}
      <View style={styles.wallDock}>
        <View
          {...hWallPan.panHandlers}
          style={[
            styles.wallBtn,
            { backgroundColor: tokens.card, borderColor: activeDockColor, borderBottomColor: activeDockColor },
            (wallMode === 'H' || draggingOrient === 'H') && {
              backgroundColor: activeDockColor,
              borderColor: activeDockColor,
              borderBottomColor: activeDockColor,
            },
            (!canActNow || !hasWalls) && { opacity: 0.4 },
          ]}
        >
          <View
            style={{
              width: 36,
              height: 8,
              borderRadius: 4,
              backgroundColor:
                wallMode === 'H' || draggingOrient === 'H' ? '#FFFFFF' : activeDockColor,
            }}
          />
        </View>

        <View style={[styles.wallCounter, { backgroundColor: tokens.pillBg, borderColor: activeDockColor }]}>
          <Text style={[styles.wallCounterTxt, { color: tokens.text }]}>{fmtWalls(activeWallsLeft)}</Text>
        </View>

        <View
          {...vWallPan.panHandlers}
          style={[
            styles.wallBtn,
            { backgroundColor: tokens.card, borderColor: activeDockColor, borderBottomColor: activeDockColor },
            (wallMode === 'V' || draggingOrient === 'V') && {
              backgroundColor: activeDockColor,
              borderColor: activeDockColor,
              borderBottomColor: activeDockColor,
            },
            (!canActNow || !hasWalls) && { opacity: 0.4 },
          ]}
        >
          <View
            style={{
              width: 8,
              height: 30,
              borderRadius: 4,
              backgroundColor:
                wallMode === 'V' || draggingOrient === 'V' ? '#FFFFFF' : activeDockColor,
            }}
          />
        </View>
      </View>

      {/* Emoji Bar (toggled in Online mode) */}
      {showEmojiPicker && (
        <View style={styles.emojiBar}>
          {QUICK_EMOJIS.map((em) => (
            <TouchableOpacity
              key={em}
              style={styles.emojiBtn}
              onPress={() => {
                onSendEmoji(em);
                setShowEmojiPicker(false);
              }}
            >
              <Text style={{ fontSize: 22 }}>{em}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Bottom Action Bar */}
      <View
        style={[
          styles.footerTools,
          { paddingBottom: safe.bottom + 8, backgroundColor: tokens.tabBarBg, borderTopColor: tokens.divider },
        ]}
      >
        <TouchableOpacity style={styles.footBtn} onPress={() => setShowOptions(true)}>
          <Text style={[styles.footIcon, { color: tokens.textSoft }]}>≡</Text>
          <Text style={[styles.footTxt, { color: tokens.muted }]}>Options</Text>
        </TouchableOpacity>

        {game.winner !== null ? (
          <TouchableOpacity style={styles.footBtn} onPress={() => setShowWinModal(true)}>
            <Text style={styles.footIcon}>★</Text>
            <Text style={[styles.footTxt, { color: PALETTE.green }]}>Summary</Text>
          </TouchableOpacity>
        ) : allowEmojis ? (
          <TouchableOpacity
            style={styles.footBtn}
            onPress={() => setShowEmojiPicker((v) => !v)}
          >
            <Text style={styles.footIcon}>💬</Text>
            <Text style={styles.footTxt}>React</Text>
          </TouchableOpacity>
        ) : null}

        <TouchableOpacity
          style={[styles.footBtn, currentPly <= 0 && { opacity: 0.35 }]}
          disabled={currentPly <= 0}
          onPress={() => setReplayPly(Math.max(0, currentPly - 1))}
        >
          <Text style={styles.footIcon}>‹</Text>
          <Text style={styles.footTxt}>Back</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.footBtn, currentPly >= game.history.length && { opacity: 0.35 }]}
          disabled={currentPly >= game.history.length}
          onPress={() => {
            const next = currentPly + 1;
            setReplayPly(next >= game.history.length ? null : next);
          }}
        >
          <Text style={styles.footIcon}>›</Text>
          <Text style={styles.footTxt}>Forward</Text>
        </TouchableOpacity>
      </View>

      {/* Options Bottom Sheet */}
      <Modal visible={showOptions} transparent animationType="fade" statusBarTranslucent>
        <View style={styles.modalBg}>
          <View style={[styles.modalSheet, { paddingBottom: safe.bottom + 18 }]}>
            <Text style={styles.sheetTitle}>Match Options</Text>
            <TouchableOpacity
              style={styles.optRow}
              onPress={() => {
                setShowPaths((v) => !v);
                setShowOptions(false);
              }}
            >
              <Text style={styles.optTxt}>
                {showPaths ? 'Hide Shortest Paths' : 'Show Shortest Paths'}
              </Text>
            </TouchableOpacity>
            {game.winner === null && (
              <TouchableOpacity
                style={[styles.optRow, { borderColor: '#FCA5A5', backgroundColor: '#FEF2F2' }]}
                onPress={() => {
                  setShowOptions(false);
                  onResign();
                }}
              >
                <Text style={[styles.optTxt, { color: '#DC2626' }]}>Resign Match</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.optRow}
              onPress={() => {
                setShowOptions(false);
                onLeave();
              }}
            >
              <Text style={styles.optTxt}>Exit to Lobby</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.closeOptBtn} onPress={() => setShowOptions(false)}>
              <Text style={{ fontWeight: '800', color: PALETTE.muted }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* DuoOrb Signature Victory Modal (Video 01:03–01:09!) */}
      <Modal visible={showWinModal && game.winner !== null} transparent animationType="fade" statusBarTranslucent>
        <View style={styles.centerModalBg}>
          <View style={styles.winCard}>
            <TouchableOpacity
              style={styles.winCloseX}
              onPress={() => setShowWinModal(false)}
            >
              <Text style={{ fontSize: 16, fontWeight: '800', color: PALETTE.muted }}>✕</Text>
            </TouchableOpacity>

            <Text style={styles.winHeading}>
              {myIndex !== null && game.winner === myIndex
                ? 'You Won!'
                : `${playerLabel(game.winner ?? 0)} Won!`}
            </Text>
            <Text style={styles.winSub}>
              {game.winReason ? winReasonLabel[game.winReason] : 'by Goal Reached'}
            </Text>

            {/* 3 Grade Stat Columns (Good | Best | Blunder) */}
            {winnerGradeSummary && (
              <View style={styles.gradeRow}>
                <View style={styles.gradeItem}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <View style={[styles.gradeDot, { backgroundColor: '#65A30D' }]}>
                      <Text style={styles.gradeDotTxt}>👍</Text>
                    </View>
                    <Text style={styles.gradeCount}>{winnerGradeSummary.good}</Text>
                  </View>
                  <Text style={styles.gradeLbl}>Good</Text>
                </View>

                <View style={styles.gradeItem}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <View style={[styles.gradeDot, { backgroundColor: PALETTE.green }]}>
                      <Text style={styles.gradeDotTxt}>★</Text>
                    </View>
                    <Text style={styles.gradeCount}>{winnerGradeSummary.best}</Text>
                  </View>
                  <Text style={styles.gradeLbl}>Best</Text>
                </View>

                <View style={styles.gradeItem}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <View
                      style={[
                        styles.gradeDot,
                        {
                          backgroundColor:
                            winnerGradeSummary.blunder > 0 ? PALETTE.red : PALETTE.amber,
                        },
                      ]}
                    >
                      <Text style={styles.gradeDotTxt}>
                        {winnerGradeSummary.blunder > 0 ? '??' : '!'}
                      </Text>
                    </View>
                    <Text style={styles.gradeCount}>
                      {winnerGradeSummary.blunder > 0
                        ? winnerGradeSummary.blunder
                        : winnerGradeSummary.inaccuracy}
                    </Text>
                  </View>
                  <Text style={styles.gradeLbl}>
                    {winnerGradeSummary.blunder > 0 ? 'Blunder' : 'Inaccuracy'}
                  </Text>
                </View>
              </View>
            )}

            {/* Big Green Game Review Button */}
            {analysis && (
              <TouchableOpacity
                style={styles.reviewCta}
                activeOpacity={0.85}
                onPress={() => {
                  setShowWinModal(false);
                  setShowAnalysis(true);
                }}
              >
                <Text style={styles.reviewCtaTxt}>★  Game Review</Text>
              </TouchableOpacity>
            )}

            {/* Rematch & Exit Match Side-by-Side */}
            <View style={{ flexDirection: 'row', gap: 10, width: '100%', marginTop: 10 }}>
              <TouchableOpacity
                style={styles.winSecBtn}
                onPress={() => {
                  setShowWinModal(false);
                  onRematch();
                }}
              >
                <Text style={styles.winSecTxt}>↻ Rematch</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.winSecBtn}
                onPress={() => {
                  setShowWinModal(false);
                  onLeave();
                }}
              >
                <Text style={styles.winSecTxt}>↪ Exit Match</Text>
              </TouchableOpacity>
            </View>

            {/* Subtle Premium Upsell Strip */}
            <TouchableOpacity
              style={styles.premStrip}
              onPress={() => {
                setShowWinModal(false);
                onOpenPremium();
              }}
            >
              <DiamondIcon size={20} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 13, fontWeight: '800', color: PALETTE.text }}>
                  OrbClash Premium
                </Text>
                <Text style={{ fontSize: 11, color: PALETTE.muted }}>
                  Ad-free play, unlimited analysis &amp; bots
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Post-Match Engine Game Review Sheet */}
      <Modal visible={showAnalysis} animationType="slide" transparent statusBarTranslucent>
        <View style={styles.modalBg}>
          <View style={[styles.modalSheet, { maxHeight: height * 0.8, paddingBottom: safe.bottom + 18 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.sheetTitle}>Post-Match Game Review</Text>
              <TouchableOpacity onPress={() => setShowAnalysis(false)}>
                <Text style={{ fontSize: 17, fontWeight: '800', color: PALETTE.muted }}>✕</Text>
              </TouchableOpacity>
            </View>

            {analysis && (
              <ScrollView style={{ marginTop: 14 }} showsVerticalScrollIndicator={false}>
                <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
                  <View style={styles.accBox}>
                    <Text style={styles.accLabel}>{playerLabel(0)}</Text>
                    <Text style={[styles.accVal, { color: PALETTE.blue }]}>{analysis.accuracy[0]}%</Text>
                    <Text style={styles.accSub}>Accuracy</Text>
                  </View>
                  <View style={styles.accBox}>
                    <Text style={styles.accLabel}>{playerLabel(1)}</Text>
                    <Text style={[styles.accVal, { color: PALETTE.red }]}>{analysis.accuracy[1]}%</Text>
                    <Text style={styles.accSub}>Accuracy</Text>
                  </View>
                </View>

                <Text style={{ fontWeight: '800', marginBottom: 8, color: PALETTE.text }}>
                  Move-by-Move Evaluation (Tap any ply to inspect board)
                </Text>
                {analysis.moves.map((m) => (
                  <TouchableOpacity
                    key={m.ply}
                    style={styles.moveRow}
                    onPress={() => {
                      setReplayPly(m.ply);
                      setShowAnalysis(false);
                    }}
                  >
                    <Text style={{ fontWeight: '800', width: 32, color: PALETTE.dim }}>#{m.ply}</Text>
                    <Text
                      style={{
                        fontWeight: '800',
                        width: 56,
                        color: m.player === 0 ? PALETTE.blue : PALETTE.red,
                      }}
                    >
                      {m.notation}
                    </Text>
                    <Text
                      style={{
                        flex: 1,
                        fontSize: 12,
                        fontWeight: '800',
                        textTransform: 'uppercase',
                        color:
                          m.grade === 'blunder' || m.grade === 'mistake'
                            ? PALETTE.red
                            : m.grade === 'inaccuracy'
                            ? PALETTE.amberDark
                            : PALETTE.green,
                      }}
                    >
                      {m.grade}
                    </Text>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: PALETTE.muted }}>
                      {Math.round(m.evalAfter * 100)}%
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: PALETTE.bg },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.gutter,
    paddingTop: 8,
    paddingBottom: 10,
  },
  backHit: { padding: 4 },
  brandCenter: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  logoOrb: { width: 16, height: 16, borderRadius: 8, borderWidth: 1.5, borderColor: '#FFFFFF' },
  brandTxt: { fontSize: 18, fontWeight: '900', color: PALETTE.text },
  roomBadge: {
    backgroundColor: PALETTE.pillBg,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  roomBadgeTxt: { fontSize: 11, fontWeight: '800', color: PALETTE.textSoft, letterSpacing: 1 },
  pathPill: {
    ...TACTILE_PILL,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },
  pathPillActive: { backgroundColor: PALETTE.greenSoft, borderColor: PALETTE.green },
  pathTxt: { fontSize: 12, fontWeight: '800', color: PALETTE.textSoft },
  emojiToast: {
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: PALETTE.border,
  },
  playerStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.gutter,
    paddingVertical: 6,
  },
  playerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pBadge: {
    width: 34,
    height: 34,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pBadgeTxt: { color: '#FFFFFF', fontWeight: '900', fontSize: 15 },
  pName: { fontSize: 15, fontWeight: '800', color: PALETTE.text },
  turnDot: { width: 8, height: 8, borderRadius: 4 },
  topRightStack: { alignItems: 'flex-end', gap: 4 },
  wallMiniPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: PALETTE.border,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  wallMiniIcon: { width: 10, height: 10, borderRadius: 2 },
  wallMiniTxt: { fontSize: 12, fontWeight: '800', color: PALETTE.text },
  clockPill: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1.5,
    borderColor: PALETTE.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9,
  },
  clockActive: { borderColor: PALETTE.green, backgroundColor: PALETTE.greenSoft },
  clockTxt: { fontWeight: '800', fontSize: 13, color: PALETTE.text },
  boardStage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  multiHudRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.gutter,
    gap: 6,
    paddingVertical: 4,
  },
  multiHudPill: {
    flex: 1,
    borderRadius: 11,
    borderWidth: 1.5,
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 2,
  },
  waitOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(246, 245, 240, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  waitCard: {
    ...TACTILE_CARD,
    width: '100%',
    maxWidth: 340,
    padding: 22,
    alignItems: 'center',
  },
  waitKicker: { fontSize: 11, fontWeight: '800', color: PALETTE.green, letterSpacing: 1 },
  waitCode: { fontSize: 34, fontWeight: '900', color: PALETTE.text, letterSpacing: 6, marginVertical: 10 },
  waitSub: { fontSize: 13, color: PALETTE.muted, textAlign: 'center', lineHeight: 19, marginBottom: 16 },
  cancelWaitBtn: {
    backgroundColor: PALETTE.pillBg,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 11,
  },
  noticeTxt: { marginTop: 6, color: PALETTE.red, fontSize: 12, fontWeight: '800' },
  wallDock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingVertical: 10,
  },
  wallBtn: {
    ...TACTILE_PILL,
    width: 78,
    height: 48,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wallBtnActive: {
    backgroundColor: PALETTE.green,
    borderColor: PALETTE.greenDark,
    borderBottomColor: PALETTE.greenDark,
  },
  wallCounter: {
    width: 48,
    height: 48,
    borderRadius: 13,
    backgroundColor: PALETTE.pillBg,
    borderWidth: 1,
    borderColor: PALETTE.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wallCounterTxt: { fontSize: 18, fontWeight: '900', color: PALETTE.text },
  emojiBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: PALETTE.divider,
  },
  emojiBtn: { padding: 6 },
  footerTools: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: PALETTE.divider,
    backgroundColor: '#FBFBF8',
  },
  footBtn: { alignItems: 'center', gap: 2, paddingHorizontal: 14, paddingVertical: 2 },
  footIcon: { fontSize: 17, fontWeight: '800', color: PALETTE.textSoft },
  footTxt: { fontSize: 11, fontWeight: '700', color: PALETTE.muted },

  /* Modals */
  modalBg: { flex: 1, backgroundColor: 'rgba(15,23,42,0.48)', justifyContent: 'flex-end' },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 10,
  },
  sheetTitle: { fontSize: 19, fontWeight: '900', color: PALETTE.text, marginBottom: 4 },
  optRow: {
    ...TACTILE_PILL,
    paddingVertical: 14,
    alignItems: 'center',
  },
  optTxt: { fontSize: 15, fontWeight: '800', color: PALETTE.text },
  closeOptBtn: { paddingVertical: 12, alignItems: 'center' },

  /* Victory Card */
  centerModalBg: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 22,
  },
  winCard: {
    ...TACTILE_CARD,
    width: '100%',
    maxWidth: 360,
    borderRadius: 24,
    padding: 22,
    alignItems: 'center',
    position: 'relative',
  },
  winCloseX: { position: 'absolute', top: 14, right: 16, padding: 6 },
  winHeading: { fontSize: 26, fontWeight: '900', color: PALETTE.text, marginTop: 4 },
  winSub: { fontSize: 14, fontWeight: '600', color: PALETTE.muted, marginTop: 4, marginBottom: 18 },
  gradeRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
    marginBottom: 18,
  },
  gradeItem: { alignItems: 'center', gap: 5 },
  gradeDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradeDotTxt: { color: '#FFFFFF', fontSize: 12, fontWeight: '900' },
  gradeCount: { fontSize: 20, fontWeight: '900', color: PALETTE.text },
  gradeLbl: { fontSize: 12, fontWeight: '600', color: PALETTE.muted },
  reviewCta: {
    width: '100%',
    backgroundColor: PALETTE.green,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    borderBottomWidth: 4,
    borderBottomColor: PALETTE.greenDark,
  },
  reviewCtaTxt: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
  winSecBtn: {
    ...TACTILE_PILL,
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  winSecTxt: { fontSize: 14, fontWeight: '800', color: PALETTE.text },
  premStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
    marginTop: 14,
    padding: 12,
    borderRadius: 14,
    backgroundColor: '#F6F5F0',
    borderWidth: 1,
    borderColor: PALETTE.border,
  },
  accBox: {
    flex: 1,
    backgroundColor: PALETTE.bg,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
  },
  accLabel: { fontSize: 12, fontWeight: '700', color: PALETTE.muted },
  accVal: { fontSize: 24, fontWeight: '900', marginVertical: 2 },
  accSub: { fontSize: 11, color: PALETTE.dim },
  moveRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: PALETTE.divider,
  },
});
