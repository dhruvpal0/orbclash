import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  Polyline,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import {
  BOARD_SIZE,
  GameAction,
  GameState,
  getLegalMoves,
  getPlayerShortestPath,
  PlayerIndex,
  Position,
  validateWallPlacement,
  WALL_GRID_SIZE,
  WallOrientation,
  WallPlacement,
} from '@orbclash/shared';
import { getBoardThemeById, PALETTE, PLAYER_ORB_COLORS } from '../theme';

const CELL = 36;
const GAP = 8;
const STEP = CELL + GAP; // 44
const PAD = 10;
const VIEW_SIZE = PAD * 2 + BOARD_SIZE * CELL + WALL_GRID_SIZE * GAP; // 408

const LEGAL_TINT_BY_PLAYER = ['#DCE7FA', '#F9DFDD', '#D1FAE5', '#FEF3C7'];
const LEGAL_DOT_BY_PLAYER = ['#3B82F6', '#EF4444', '#10B981', '#F59E0B'];

export function pointToWallSlot(
  localX: number,
  localY: number,
  boardSize: number,
  orientation: WallOrientation,
  flipped: boolean
): WallPlacement | null {
  const innerSize = boardSize - 12;
  const xSvg = ((localX - 6) / innerSize) * VIEW_SIZE;
  const ySvg = ((localY - 6) / innerSize) * VIEW_SIZE;

  if (xSvg < -18 || xSvg > VIEW_SIZE + 18 || ySvg < -18 || ySvg > VIEW_SIZE + 18) {
    return null;
  }

  let vr: number;
  let vc: number;

  if (orientation === 'H') {
    vr = Math.round((ySvg - PAD - CELL - GAP / 2) / STEP);
    vc = Math.round((xSvg - PAD - STEP + GAP / 2) / STEP);
  } else {
    vr = Math.round((ySvg - PAD - STEP + GAP / 2) / STEP);
    vc = Math.round((xSvg - PAD - CELL - GAP / 2) / STEP);
  }

  vr = Math.max(0, Math.min(WALL_GRID_SIZE - 1, vr));
  vc = Math.max(0, Math.min(WALL_GRID_SIZE - 1, vc));

  return {
    row: flipped ? WALL_GRID_SIZE - 1 - vr : vr,
    col: flipped ? WALL_GRID_SIZE - 1 - vc : vc,
    orientation,
  };
}

interface MobileBoardProps {
  game: GameState;
  size: number;
  boardSkinId?: string;
  customBoardColor?: string | null;
  customWallColor?: string | null;
  canInteract: boolean;
  myPlayerIndex: PlayerIndex | null;
  flipped?: boolean;
  wallMode: WallOrientation | null;
  dragPreviewWall?: WallPlacement | null;
  showPaths?: boolean;
  orbEmojis?: Record<number, string | undefined>;
  onAction: (action: GameAction) => void;
  onWallReject?: (reason: string) => void;
}

export const MobileBoard: React.FC<MobileBoardProps> = ({
  game,
  size,
  boardSkinId = 'board-ivory',
  customBoardColor = null,
  customWallColor = null,
  canInteract,
  myPlayerIndex,
  flipped = false,
  wallMode,
  dragPreviewWall = null,
  showPaths = false,
  orbEmojis,
  onAction,
  onWallReject,
}) => {
  const [armedWall, setArmedWall] = useState<WallPlacement | null>(null);
  const skin = getBoardThemeById(boardSkinId);
  const effectiveFrameBg = customBoardColor ?? skin.frameBg;

  // Smooth animation loop for animated board themes (Aurora, Sunset, Cyber) or Center King Box
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const shouldAnimate = skin.animated || game.gameMode === 'center_rush';

  useEffect(() => {
    if (!shouldAnimate) {
      pulseAnim.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [shouldAnimate, pulseAnim]);

  const animatedFrameBorder = skin.animated
    ? pulseAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [skin.cellStroke, skin.accentGlow ?? '#38BDF8'],
      })
    : skin.cellStroke;

  const animatedShimmerOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.06, 0.24],
  });

  const activePlayer = game.currentTurn;
  const isMyTurn =
    canInteract &&
    game.winner === null &&
    (myPlayerIndex === null || myPlayerIndex === activePlayer);

  const legalMoves = useMemo(
    () => (isMyTurn && wallMode === null && !dragPreviewWall ? getLegalMoves(game, activePlayer) : []),
    [game, activePlayer, isMyTurn, wallMode, dragPreviewWall]
  );

  const legalSet = useMemo(
    () => new Set(legalMoves.map((m) => `${m.row},${m.col}`)),
    [legalMoves]
  );

  const paths = useMemo(() => {
    if (!showPaths) return [];
    return game.players.map((p) => getPlayerShortestPath(game, p.index));
  }, [game, showPaths]);

  const toVisCell = (row: number, col: number) => ({
    vr: flipped ? BOARD_SIZE - 1 - row : row,
    vc: flipped ? BOARD_SIZE - 1 - col : col,
  });

  const toLogicalCell = (vr: number, vc: number): Position => ({
    row: flipped ? BOARD_SIZE - 1 - vr : vr,
    col: flipped ? BOARD_SIZE - 1 - vc : vc,
  });

  const toVisWall = (row: number, col: number) => ({
    vr: flipped ? WALL_GRID_SIZE - 1 - row : row,
    vc: flipped ? WALL_GRID_SIZE - 1 - col : col,
  });

  const cellCenter = (p: Position) => {
    const { vr, vc } = toVisCell(p.row, p.col);
    return { cx: PAD + vc * STEP + CELL / 2, cy: PAD + vr * STEP + CELL / 2 };
  };

  const wallRect = (w: WallPlacement) => {
    const { vr, vc } = toVisWall(w.row, w.col);
    if (w.orientation === 'H') {
      return {
        x: PAD + vc * STEP,
        y: PAD + vr * STEP + CELL + 1,
        width: CELL * 2 + GAP,
        height: GAP - 2,
      };
    }
    return {
      x: PAD + vc * STEP + CELL + 1,
      y: PAD + vr * STEP,
      width: GAP - 2,
      height: CELL * 2 + GAP,
    };
  };

  const activePreviewWall = dragPreviewWall ?? armedWall;
  const previewValidation = useMemo(() => {
    if (!activePreviewWall || !isMyTurn) return null;
    return validateWallPlacement(game, activePreviewWall, activePlayer);
  }, [activePreviewWall, isMyTurn, game, activePlayer]);

  const handleCellPress = (logical: Position) => {
    if (!isMyTurn) return;

    if (wallMode !== null) {
      const candidate: WallPlacement = {
        row: Math.min(WALL_GRID_SIZE - 1, logical.row),
        col: Math.min(WALL_GRID_SIZE - 1, logical.col),
        orientation: wallMode,
      };
      const check = validateWallPlacement(game, candidate, activePlayer);
      if (!check.valid) {
        setArmedWall(candidate);
        onWallReject?.(check.reason);
        return;
      }
      if (
        armedWall &&
        armedWall.row === candidate.row &&
        armedWall.col === candidate.col &&
        armedWall.orientation === candidate.orientation
      ) {
        setArmedWall(null);
        onAction({ type: 'wall', wall: candidate });
      } else {
        setArmedWall(candidate);
      }
      return;
    }

    setArmedWall(null);
    if (legalSet.has(`${logical.row},${logical.col}`)) {
      onAction({ type: 'move', to: logical });
    }
  };

  const orbColorFor = (idx: number) => PLAYER_ORB_COLORS[idx] ?? '#2563EB';
  // Always match each player's stick ("wall") color strictly to that player's orb color
  const moverWallColor = orbColorFor(activePlayer);

  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.View
        style={[
          styles.frame,
          {
            width: size,
            height: size,
            backgroundColor: effectiveFrameBg,
            borderColor: animatedFrameBorder,
          },
        ]}
      >
        {skin.animated && (
          <Animated.View
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: 0,
              right: 0,
              bottom: 0,
              left: 0,
              borderRadius: 16,
              backgroundColor: skin.accentGlow ?? '#38BDF8',
              opacity: animatedShimmerOpacity,
            }}
          />
        )}
        <Svg width={size - 12} height={size - 12} viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}>
          <Defs>
            <LinearGradient id="boardFrameGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor={effectiveFrameBg} />
              <Stop offset="100%" stopColor={customBoardColor ? effectiveFrameBg : skin.frameGradientTo ?? effectiveFrameBg} />
            </LinearGradient>
            <LinearGradient id="kingBoxGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#FEF08A" />
              <Stop offset="55%" stopColor={skin.kingBoxBg} />
              <Stop offset="100%" stopColor="#F59E0B" />
            </LinearGradient>
            {PLAYER_ORB_COLORS.map((c, idx) => (
              <RadialGradient key={c} id={`mOrb${idx}`} cx="35%" cy="28%" r="72%">
                <Stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
                <Stop offset="30%" stopColor={c} stopOpacity="1" />
                <Stop offset="100%" stopColor="#090D16" stopOpacity="0.82" />
              </RadialGradient>
            ))}
          </Defs>

          <Rect width={VIEW_SIZE} height={VIEW_SIZE} rx={12} fill="url(#boardFrameGrad)" />

          {/* Rich timber & roasted grain details for Wood & Coffee themes */}
          {(skin.category === 'wood' || skin.category === 'coffee') && (
            <G opacity={0.14}>
              {Array.from({ length: 12 }).map((_, i) => (
                <Rect
                  key={`grain-${i}`}
                  x={0}
                  y={i * 34 + 6}
                  width={VIEW_SIZE}
                  height={2.5}
                  fill="#000000"
                />
              ))}
              {Array.from({ length: 6 }).map((_, i) => (
                <Rect
                  key={`grain-hi-${i}`}
                  x={0}
                  y={i * 68 + 20}
                  width={VIEW_SIZE}
                  height={1.5}
                  fill="#FFFFFF"
                />
              ))}
            </G>
          )}

          {/* Soft inner neon frame bevel for gradient & dark boards */}
          {(skin.category === 'gradient' || skin.category === 'dark') && (
            <Rect
              x={3}
              y={3}
              width={VIEW_SIZE - 6}
              height={VIEW_SIZE - 6}
              rx={10}
              fill="none"
              stroke={skin.accentGlow ?? skin.cellStroke}
              strokeWidth={1.6}
              opacity={0.45}
            />
          )}

          {/* 9x9 Grid Cells */}
          {Array.from({ length: BOARD_SIZE }).map((_, vr) =>
            Array.from({ length: BOARD_SIZE }).map((__, vc) => {
              const logical = toLogicalCell(vr, vc);
              const x = PAD + vc * STEP;
              const y = PAD + vr * STEP;
              const isLegal = legalSet.has(`${logical.row},${logical.col}`);
              const isCenterKingBox =
                game.gameMode === 'center_rush' && logical.row === 4 && logical.col === 4;

              let fill =
                skin.cellAltBg && (vr + vc) % 2 === 1 ? skin.cellAltBg : skin.cellBg;

              if (game.gameMode === 'classic_1v1') {
                if (vr === 0) fill = flipped ? skin.bottomGoalBg : skin.topGoalBg;
                if (vr === BOARD_SIZE - 1) fill = flipped ? skin.topGoalBg : skin.bottomGoalBg;
              } else if (game.gameMode === 'race_mode' && vr === 0) {
                fill = skin.topGoalBg;
              }

              if (isLegal && !isCenterKingBox) {
                fill = LEGAL_TINT_BY_PLAYER[activePlayer] ?? '#DCE7FA';
              }

              return (
                <G key={`c-${vr}-${vc}`} onPress={() => handleCellPress(logical)}>
                  <Rect
                    x={x}
                    y={y}
                    width={CELL}
                    height={CELL}
                    rx={7}
                    fill={isCenterKingBox ? 'url(#kingBoxGrad)' : fill}
                    stroke={
                      isCenterKingBox
                        ? skin.kingBoxBorder
                        : isLegal
                        ? LEGAL_DOT_BY_PLAYER[activePlayer]
                        : skin.cellStroke
                    }
                    strokeWidth={isCenterKingBox ? 2.2 : isLegal ? 1.3 : 1}
                    strokeOpacity={isCenterKingBox ? 1 : isLegal ? 0.55 : 0.9}
                  />

                  {/* Center King Box Royal Crown */}
                  {isCenterKingBox && (
                    <G>
                      <Rect
                        x={x + 3}
                        y={y + 3}
                        width={CELL - 6}
                        height={CELL - 6}
                        rx={5}
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth={1}
                        opacity={0.55}
                      />
                      <Path
                        d={`M${x + 9} ${y + 24} L${x + 11} ${y + 13} L${x + 15} ${y + 18} L${x + 18} ${y + 10} L${x + 21} ${y + 18} L${x + 25} ${y + 13} L${x + 27} ${y + 24} Z`}
                        fill="#92400E"
                      />
                      <Rect x={x + 10} y={y + 25} width={16} height={2.5} rx={1} fill="#92400E" />
                    </G>
                  )}

                  {isLegal && (
                    <Circle
                      cx={x + CELL / 2}
                      cy={y + CELL / 2}
                      r={isCenterKingBox ? 6 : 4.2}
                      fill={LEGAL_DOT_BY_PLAYER[activePlayer]}
                      opacity={0.82}
                    />
                  )}
                </G>
              );
            })
          )}

          {/* Optional Shortest Paths */}
          {showPaths &&
            paths.map((path, idx) => {
              if (!path || path.length < 2) return null;
              const pts = path
                .map((p) => {
                  const c = cellCenter(p);
                  return `${c.cx},${c.cy}`;
                })
                .join(' ');
              return (
                <Polyline
                  key={`path-${idx}`}
                  points={pts}
                  fill="none"
                  stroke={orbColorFor(idx)}
                  strokeWidth={2}
                  strokeDasharray="4,4"
                  opacity={0.6}
                />
              );
            })}

          {/* Placed Permanent Walls (always matching the owning player's orb color!) */}
          {game.walls.map((w, idx) => {
            const r = wallRect(w);
            const wallFill = orbColorFor(w.placedBy);
            return (
              <G key={`w-${idx}`}>
                {Boolean(skin.accentGlow) && (
                  <Rect
                    x={r.x - 1.5}
                    y={r.y - 1.5}
                    width={r.width + 3}
                    height={r.height + 3}
                    rx={4.5}
                    fill={wallFill}
                    opacity={0.34}
                  />
                )}
                <Rect
                  x={r.x}
                  y={r.y}
                  width={r.width}
                  height={r.height}
                  rx={3.5}
                  fill={wallFill}
                  stroke="#FFFFFF"
                  strokeOpacity={0.38}
                  strokeWidth={0.75}
                />
              </G>
            );
          })}

          {/* Live Dragged OR Tap-Armed Wall Preview */}
          {activePreviewWall && previewValidation && (() => {
            const r = wallRect(activePreviewWall);
            const isValid = previewValidation.valid;
            return (
              <Rect
                x={r.x - 1}
                y={r.y - 1}
                width={r.width + 2}
                height={r.height + 2}
                rx={4}
                fill={isValid ? moverWallColor : '#DC2626'}
                opacity={dragPreviewWall ? 0.85 : 0.7}
              />
            );
          })()}

          {/* Glossy 3D Player Orbs (supports 2P, 3P & 4P with Neon Aura!) */}
          {game.players.map((p) => {
            const c = cellCenter(p.position);
            const emoji = orbEmojis?.[p.index];
            const orbHex = orbColorFor(p.index);
            return (
              <G key={`orb-${p.index}`}>
                {Boolean(skin.accentGlow) && (
                  <Circle cx={c.cx} cy={c.cy} r={17.5} fill={orbHex} opacity={0.22} />
                )}
                {game.currentTurn === p.index && game.winner === null && (
                  <Circle
                    cx={c.cx}
                    cy={c.cy}
                    r={15.5}
                    fill="none"
                    stroke={orbHex}
                    strokeWidth={1.8}
                    opacity={0.75}
                  />
                )}
                <Circle cx={c.cx} cy={c.cy + 1.8} r={12.5} fill="#000000" opacity={0.2} />
                <Circle cx={c.cx} cy={c.cy} r={12.5} fill={`url(#mOrb${p.index})`} />
                <Circle cx={c.cx - 3.5} cy={c.cy - 4.2} r={3.2} fill="#FFFFFF" opacity={0.62} />
                {emoji ? (
                  <SvgText x={c.cx} y={c.cy + 5} fontSize="13" textAnchor="middle">
                    {emoji}
                  </SvgText>
                ) : null}
              </G>
            );
          })}
        </Svg>
      </Animated.View>

      {dragPreviewWall && previewValidation && !previewValidation.valid && (
        <View style={styles.dragErrPill}>
          <Text style={styles.errTxt}>{previewValidation.reason}</Text>
        </View>
      )}

      {!dragPreviewWall && armedWall && previewValidation && (
        <View style={styles.confirmRow}>
          {previewValidation.valid ? (
            <>
              <TouchableOpacity
                style={styles.confirmBtn}
                onPress={() => {
                  onAction({ type: 'wall', wall: armedWall });
                  setArmedWall(null);
                }}
              >
                <Text style={styles.confirmTxt}>✓ Place Wall</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setArmedWall(null)}>
                <Text style={styles.cancelTxt}>Cancel</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.errPill}>
              <Text style={styles.errTxt}>{previewValidation.reason}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  frame: {
    borderRadius: 16,
    padding: 6,
    borderWidth: 2,
    borderBottomWidth: 3.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dragErrPill: {
    position: 'absolute',
    bottom: 10,
    backgroundColor: 'rgba(153, 27, 27, 0.94)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
  confirmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  confirmBtn: {
    backgroundColor: PALETTE.green,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    borderBottomWidth: 3,
    borderBottomColor: PALETTE.greenDark,
  },
  confirmTxt: { color: '#fff', fontWeight: '800', fontSize: 13 },
  cancelBtn: {
    backgroundColor: PALETTE.pillBg,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  cancelTxt: { color: PALETTE.text, fontWeight: '700', fontSize: 13 },
  errPill: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  errTxt: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
});
