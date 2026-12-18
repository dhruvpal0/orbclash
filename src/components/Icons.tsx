import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Polygon,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';
import { PALETTE } from '../theme';

interface IconProps {
  size?: number;
  color?: string;
}

export const HomeIcon: React.FC<IconProps> = ({ size = 22, color = PALETTE.muted }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15v-6.5h-6v6.5H4.5A1.5 1.5 0 0 1 3 20v-9.5Z"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const BotIcon: React.FC<IconProps> = ({ size = 22, color = PALETTE.muted }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M12 3v3" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
    <Circle cx="12" cy="2.5" r="1.2" fill={color} />
    <Rect x="4" y="6.5" width="16" height="12.5" rx="4" stroke={color} strokeWidth={1.9} />
    <Circle cx="9" cy="12.5" r="1.4" fill={color} />
    <Circle cx="15" cy="12.5" r="1.4" fill={color} />
    <Path d="M9.5 16h5" stroke={color} strokeWidth={1.8} strokeLinecap="round" />
  </Svg>
);

export const FriendsIcon: React.FC<IconProps> = ({ size = 22, color = PALETTE.muted }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="9" cy="8.5" r="3.2" stroke={color} strokeWidth={1.9} />
    <Path
      d="M3.5 19.5c.4-3.1 2.7-5 5.5-5s5.1 1.9 5.5 5"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
    />
    <Circle cx="16.5" cy="9.5" r="2.4" stroke={color} strokeWidth={1.8} />
    <Path
      d="M15.8 14.8c2.2.3 3.9 1.8 4.4 4.4"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
    />
  </Svg>
);

export const TrophyIcon: React.FC<IconProps> = ({ size = 22, color = PALETTE.muted }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M7 4h10v5.5a5 5 0 0 1-10 0V4Z"
      stroke={color}
      strokeWidth={1.9}
      strokeLinejoin="round"
    />
    <Path d="M7 6H4.5a2 2 0 0 0 0 4H7M17 6h2.5a2 2 0 0 1 0 4H17" stroke={color} strokeWidth={1.8} />
    <Path d="M12 14.5V19M8.5 19.5h7" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
  </Svg>
);

export const UserIcon: React.FC<IconProps> = ({ size = 22, color = PALETTE.muted }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="8.5" r="3.8" stroke={color} strokeWidth={1.9} />
    <Path
      d="M4.5 20c.8-3.6 3.7-5.5 7.5-5.5s6.7 1.9 7.5 5.5"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
    />
  </Svg>
);

export const BackArrowIcon: React.FC<IconProps> = ({ size = 22, color = PALETTE.text }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 12H5M11.5 5.5L5 12l6.5 6.5"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const CalendarIcon: React.FC<IconProps> = ({ size = 18, color = PALETTE.green }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="3.5" y="5" width="17" height="15.5" rx="3" stroke={color} strokeWidth={2} />
    <Path d="M8 3v4M16 3v4M3.5 10h17" stroke={color} strokeWidth={2} strokeLinecap="round" />
    <Path d="M9 15l2 2 4-4" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const BagIcon: React.FC<IconProps> = ({ size = 18, color = '#B45309' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 8h12l1.2 12.2A1.5 1.5 0 0 1 17.7 22H6.3a1.5 1.5 0 0 1-1.5-1.8L6 8Z"
      stroke={color}
      strokeWidth={2}
      strokeLinejoin="round"
    />
    <Path d="M9 8V6a3 3 0 0 1 6 0v2" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

export const BoxIcon: React.FC<IconProps> = ({ size = 17, color = PALETTE.muted }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3Z"
      stroke={color}
      strokeWidth={2}
      strokeLinejoin="round"
    />
    <Path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" stroke={color} strokeWidth={1.8} />
  </Svg>
);

export const RibbonIcon: React.FC<IconProps> = ({ size = 17, color = PALETTE.muted }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="9" r="5" stroke={color} strokeWidth={2} />
    <Path
      d="M8.8 13.4L7.5 21l4.5-2.2L16.5 21l-1.3-7.6"
      stroke={color}
      strokeWidth={1.9}
      strokeLinejoin="round"
    />
  </Svg>
);

export const DiamondIcon: React.FC<IconProps> = ({ size = 20 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Defs>
      <LinearGradient id="diaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <Stop offset="0%" stopColor="#7DD3FC" />
        <Stop offset="50%" stopColor="#0EA5E9" />
        <Stop offset="100%" stopColor="#1D4ED8" />
      </LinearGradient>
    </Defs>
    <Polygon points="6,4 18,4 22,10 12,21 2,10" fill="url(#diaGrad)" />
    <Polygon points="6,4 18,4 15,10 9,10" fill="#BAE6FD" opacity={0.65} />
    <Polygon points="9,10 15,10 12,21" fill="#38BDF8" opacity={0.45} />
  </Svg>
);

export const CoinIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Defs>
      <RadialGradient id="coinG" cx="35%" cy="30%" r="70%">
        <Stop offset="0%" stopColor="#FEF08A" />
        <Stop offset="55%" stopColor="#F59E0B" />
        <Stop offset="100%" stopColor="#B45309" />
      </RadialGradient>
    </Defs>
    <Circle cx="12" cy="12" r="10" fill="url(#coinG)" />
    <Circle cx="12" cy="12" r="6.8" stroke="#FDE68A" strokeWidth="1.4" opacity={0.75} />
    <Circle cx="12" cy="12" r="2.6" fill="#FFFBEB" opacity={0.85} />
  </Svg>
);

export const FlameIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Defs>
      <LinearGradient id="flGrad" x1="50%" y1="0%" x2="50%" y2="100%">
        <Stop offset="0%" stopColor="#FDE047" />
        <Stop offset="55%" stopColor="#F97316" />
        <Stop offset="100%" stopColor="#DC2626" />
      </LinearGradient>
    </Defs>
    <Path
      d="M12.5 2.5C15.5 6 19 8.8 19 13.5a7 7 0 1 1-14 0c0-2.5 1.3-4.8 3-6.5.3 1.7 1.2 2.8 2.4 3.2-.5-2.6.5-5.3 2.1-7.7Z"
      fill="url(#flGrad)"
    />
    <Path
      d="M12 12.2c1.6 1.5 2.6 2.8 2.6 4.4a2.6 2.6 0 1 1-5.2 0c0-1.6 1-2.9 2.6-4.4Z"
      fill="#FEF9C3"
    />
  </Svg>
);

export const TargetIcon: React.FC<IconProps> = ({ size = 16, color = PALETTE.green }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="8" stroke={color} strokeWidth={2} />
    <Circle cx="12" cy="12" r="3" fill={color} />
    <Path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

export const EyeIcon: React.FC<IconProps> = ({ size = 15, color = PALETTE.text }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12s-3.5 6.5-9.5 6.5S2.5 12 2.5 12Z"
      stroke={color}
      strokeWidth={2}
    />
    <Circle cx="12" cy="12" r="2.8" stroke={color} strokeWidth={2} />
  </Svg>
);

export const InfoIcon: React.FC<IconProps> = ({ size = 17, color = PALETTE.muted }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth={1.8} />
    <Path d="M12 11v5" stroke={color} strokeWidth={2} strokeLinecap="round" />
    <Circle cx="12" cy="8" r="1" fill={color} />
  </Svg>
);

export const SettingsIcon: React.FC<IconProps> = ({ size = 21, color = PALETTE.textSoft }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="3.2" stroke={color} strokeWidth={1.9} />
    <Path
      d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
      stroke={color}
      strokeWidth={1.7}
    />
  </Svg>
);

export const SlidersIcon: React.FC<IconProps> = ({ size = 18, color = PALETTE.green }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M4 7h16M4 17h16" stroke={color} strokeWidth={2} strokeLinecap="round" />
    <Circle cx="9" cy="7" r="2.5" fill="#fff" stroke={color} strokeWidth={2} />
    <Circle cx="15" cy="17" r="2.5" fill="#fff" stroke={color} strokeWidth={2} />
  </Svg>
);

export const LockIcon: React.FC<IconProps> = ({ size = 11, color = '#fff' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="5" y="11" width="14" height="10" rx="2.5" fill={color} />
    <Path d="M8 11V8a4 4 0 0 1 8 0v3" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
  </Svg>
);

export const FlagIcon: React.FC<IconProps> = ({ size = 18, color = PALETTE.green }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M5 21V4m0 0h11l-1.5 4.5L16 13H5"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const GridSquaresIcon: React.FC<IconProps> = ({ size = 18, color = PALETTE.green }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="4" y="4" width="6.5" height="6.5" rx="1.5" stroke={color} strokeWidth={2} />
    <Rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" stroke={color} strokeWidth={2} />
    <Rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" stroke={color} strokeWidth={2} />
    <Rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" stroke={color} strokeWidth={2} />
  </Svg>
);

export const ClockIcon: React.FC<IconProps> = ({ size = 18, color = PALETTE.green }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="8.5" stroke={color} strokeWidth={2} />
    <Path d="M12 7.5V12l3 2" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const BoltIcon: React.FC<IconProps> = ({ size = 16, color = '#D97706' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M13 2L4.5 13.5H12L11 22l8.5-11.5H12L13 2Z"
      fill={color}
      stroke={color}
      strokeWidth={1.2}
      strokeLinejoin="round"
    />
  </Svg>
);

export const NoTimerIcon: React.FC<IconProps> = ({ size = 17, color = PALETTE.textSoft }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="8.5" stroke={color} strokeWidth={2} />
    <Path d="M6.2 6.2l11.6 11.6" stroke={color} strokeWidth={2} strokeLinecap="round" />
  </Svg>
);

export const GlobeIcon: React.FC<IconProps> = ({ size = 18, color = PALETTE.textSoft }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="8.8" stroke={color} strokeWidth={1.9} />
    <Path d="M3.5 12h17M12 3.2c2.5 2.4 3.8 5.4 3.8 8.8S14.5 18.4 12 20.8M12 3.2C9.5 5.6 8.2 8.6 8.2 12s1.3 6.4 3.8 8.8" stroke={color} strokeWidth={1.7} />
  </Svg>
);

export const ChipIcon: React.FC<IconProps> = ({ size = 19, color = PALETTE.text }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="6.5" y="6.5" width="11" height="11" rx="2.5" stroke={color} strokeWidth={1.9} />
    <Rect x="9.8" y="9.8" width="4.4" height="4.4" rx="1" stroke={color} strokeWidth={1.7} />
    <Path
      d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
    />
  </Svg>
);

export const ChevronDownIcon: React.FC<IconProps> = ({ size = 18, color = PALETTE.muted }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M6.5 9.5L12 15l5.5-5.5" stroke={color} strokeWidth={2.1} strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const SunIcon: React.FC<IconProps> = ({ size = 18, color = '#F59E0B' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="4.5" stroke={color} strokeWidth={2} />
    <Path
      d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);

export const MoonIcon: React.FC<IconProps> = ({ size = 18, color = '#60A5FA' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const PaletteIcon: React.FC<IconProps> = ({ size = 18, color = PALETTE.green }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 3a9 9 0 1 0 0 18c1.4 0 2.3-.9 2.3-2.1 0-.6-.2-1.1-.6-1.5-.4-.4-.6-.9-.6-1.4 0-1.1.9-2 2-2h2.3A3.6 3.6 0 0 0 21 10.4C21 6.3 16.9 3 12 3Z"
      stroke={color}
      strokeWidth={1.9}
    />
    <Circle cx="7.5" cy="10.5" r="1.1" fill={color} />
    <Circle cx="11" cy="7.5" r="1.1" fill={color} />
    <Circle cx="15.5" cy="8.5" r="1.1" fill={color} />
  </Svg>
);

export const CrownIcon: React.FC<IconProps> = ({ size = 16, color = '#B45309' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path d="M3 18l2-10 4.5 4.5L12 5l2.5 7.5L19 8l2 10H3Z" fill={color} />
    <Rect x="4" y="19" width="16" height="2.2" rx="1.1" fill={color} />
  </Svg>
);

/**
 * DuoOrb-style glossy 3D orb preview for Shop & Inventory (with lighting highlight + shadow).
 */
export const GlossyOrbGraphic: React.FC<{
  color: string;
  secondary?: string;
  size?: number;
  emoji?: string;
}> = ({ color, secondary, size = 48, emoji }) => {
  const gradId = `orb_${color.replace('#', '')}_${size}`;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 56 56">
        <Defs>
          <RadialGradient id={gradId} cx="34%" cy="28%" r="72%">
            <Stop offset="0%" stopColor={secondary ?? '#FFFFFF'} stopOpacity="0.96" />
            <Stop offset="32%" stopColor={color} stopOpacity="1" />
            <Stop offset="100%" stopColor="#090D16" stopOpacity="0.82" />
          </RadialGradient>
        </Defs>
        <Circle cx="28" cy="30" r="21" fill="#000000" opacity={0.12} />
        <Circle cx="28" cy="27" r="21" fill={`url(#${gradId})`} />
        <Circle cx="21" cy="19" r="5.5" fill="#FFFFFF" opacity={0.5} />
      </Svg>
      {emoji ? (
        <Text
          style={{
            position: 'absolute',
            fontSize: size * 0.44,
            includeFontPadding: false,
          }}
        >
          {emoji}
        </Text>
      ) : null}
    </View>
  );
};

/**
 * DuoOrb-style Dark Radial Avatar Square with bright cyan letter + optional S1 / Diamond frame.
 */
export const DarkAvatarTile: React.FC<{
  letter: string;
  size?: number;
  frame?: 'none' | 'gold' | 'diamond';
  seasonTag?: string;
}> = ({ letter, size = 46, frame = 'none', seasonTag }) => {
  const borderColor =
    frame === 'gold' ? '#C9A227' : frame === 'diamond' ? '#38BDF8' : 'transparent';
  const radius = Math.round(size * 0.24);

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        overflow: 'hidden',
        borderWidth: frame !== 'none' ? 2.5 : 0,
        borderColor,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#111827',
      }}
    >
      <Svg width={size} height={size} viewBox="0 0 64 64" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="avRad" cx="50%" cy="50%" r="65%">
            <Stop offset="0%" stopColor="#4B5F7A" />
            <Stop offset="62%" stopColor="#1B2433" />
            <Stop offset="100%" stopColor="#0A0F1A" />
          </RadialGradient>
        </Defs>
        <Rect width="64" height="64" fill="url(#avRad)" />
      </Svg>
      <Text
        style={{
          color: '#38BDF8',
          fontWeight: '900',
          fontSize: Math.round(size * 0.46),
        }}
      >
        {letter.toUpperCase()}
      </Text>
      {seasonTag ? (
        <View
          style={{
            position: 'absolute',
            left: 3,
            bottom: 3,
            backgroundColor: '#1E1B14',
            paddingHorizontal: 4,
            paddingVertical: 1,
            borderRadius: 4,
            borderWidth: 1,
            borderColor: '#C9A227',
          }}
        >
          <Text style={{ color: '#FDE68A', fontSize: 8, fontWeight: '900' }}>{seasonTag}</Text>
        </View>
      ) : null}
    </View>
  );
};

/**
 * Rich Metallic Trophy SVG for Leaderboard Podium (#1 Gold, #2 Silver, #3 Bronze, #4+ Emerald)
 */
export const TrophyMedalGraphic: React.FC<{
  variant: 'gold' | 'silver' | 'bronze' | 'emerald';
  size?: number;
}> = ({ variant, size = 44 }) => {
  const colors = {
    gold: { top: '#FDE68A', mid: '#EAB308', dark: '#92400E', base: '#292524' },
    silver: { top: '#F8FAFC', mid: '#94A3B8', dark: '#475569', base: '#1E293B' },
    bronze: { top: '#FED7AA', mid: '#D97706', dark: '#7C2D12', base: '#292524' },
    emerald: { top: '#A7F3D0', mid: '#10B981', dark: '#065F46', base: '#1C1917' },
  }[variant];

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Defs>
        <LinearGradient id={`tr_${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <Stop offset="0%" stopColor={colors.top} />
          <Stop offset="50%" stopColor={colors.mid} />
          <Stop offset="100%" stopColor={colors.dark} />
        </LinearGradient>
      </Defs>
      {/* Handles */}
      <Path
        d="M17 16H10a6 6 0 0 0 6 12h2M47 16h7a6 6 0 0 1-6 12h-2"
        stroke={`url(#tr_${variant})`}
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Cup */}
      <Path
        d="M17 12h30v14c0 9-6.5 16-15 16s-15-7-15-16V12Z"
        fill={`url(#tr_${variant})`}
      />
      {/* Shine */}
      <Path d="M23 16v10c0 4 2.2 7 5 8.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity={0.45} />
      {/* Stem */}
      <Rect x="28" y="41" width="8" height="9" fill={colors.dark} />
      {/* Pedestal Base */}
      <Rect x="20" y="49" width="24" height="7" rx="3" fill={colors.base} />
      <Rect x="23" y="47" width="18" height="3" rx="1.5" fill={colors.mid} />
    </Svg>
  );
};

/**
 * Colored 32x32 rounded square badge used in Premium "What you get" rows (Screenshot 1!)
 */
export const PerkBadge: React.FC<{
  bg: string;
  kind: 'noads' | 'bot' | 'chart' | 'hint' | 'gift' | 'shield' | 'design' | 'crown';
}> = ({ bg, kind }) => (
  <View
    style={{
      width: 32,
      height: 32,
      borderRadius: 9,
      backgroundColor: bg,
      alignItems: 'center',
      justifyContent: 'center',
      borderBottomWidth: 2,
      borderBottomColor: 'rgba(0,0,0,0.18)',
    }}
  >
    <Svg width={17} height={17} viewBox="0 0 24 24" fill="none">
      {kind === 'noads' && (
        <>
          <Circle cx="12" cy="12" r="8" stroke="#fff" strokeWidth={2.2} />
          <Path d="M6.5 6.5l11 11" stroke="#fff" strokeWidth={2.2} strokeLinecap="round" />
        </>
      )}
      {kind === 'bot' && (
        <>
          <Rect x="4" y="7" width="16" height="12" rx="4" stroke="#fff" strokeWidth={2.1} />
          <Circle cx="9.2" cy="13" r="1.4" fill="#fff" />
          <Circle cx="14.8" cy="13" r="1.4" fill="#fff" />
          <Path d="M12 4v3" stroke="#fff" strokeWidth={2.1} strokeLinecap="round" />
        </>
      )}
      {kind === 'chart' && (
        <Path d="M5 19V11M10 19V6M15 19V13M20 19V8" stroke="#fff" strokeWidth={2.3} strokeLinecap="round" />
      )}
      {kind === 'hint' && (
        <>
          <Circle cx="12" cy="12" r="7.5" stroke="#fff" strokeWidth={2.1} />
          <Circle cx="12" cy="12" r="2.6" fill="#fff" />
        </>
      )}
      {kind === 'gift' && (
        <>
          <Rect x="4" y="10" width="16" height="10" rx="2" stroke="#fff" strokeWidth={2.1} />
          <Path d="M12 10v10M4 10h16M12 10c-1.5-3-5-3.5-5-1.2S10 10 12 10Zm0 0c1.5-3 5-3.5 5-1.2S14 10 12 10Z" stroke="#fff" strokeWidth={2} />
        </>
      )}
      {kind === 'shield' && (
        <Path
          d="M12 3l7 3v5.5c0 4.5-3 7.8-7 9.5-4-1.7-7-5-7-9.5V6l7-3Z"
          stroke="#fff"
          strokeWidth={2.1}
          strokeLinejoin="round"
        />
      )}
      {kind === 'design' && (
        <>
          <Rect x="5" y="5" width="14" height="14" rx="3" stroke="#fff" strokeWidth={2.1} />
          <Path d="M12 5v14M5 12h14" stroke="#fff" strokeWidth={1.8} />
        </>
      )}
      {kind === 'crown' && (
        <Path
          d="M4 17l1.5-9 4.5 4 2-6 2 6 4.5-4L20 17H4Z"
          fill="#fff"
        />
      )}
    </Svg>
  </View>
);

/**
 * Exact 3-tile "Members-only designs" preview row (Gold Orb | Molten Wall | Obsidian Board)
 */
export const MembersDesignPreviews: React.FC = () => (
  <View style={{ flexDirection: 'row', gap: 10 }}>
    {/* 1. Gold Orb */}
    <View style={designStyles.tile}>
      <GlossyOrbGraphic color="#CA8A04" secondary="#FEF9C3" size={46} />
    </View>
    {/* 2. Molten Wall */}
    <View style={designStyles.tile}>
      <Svg width={68} height={24} viewBox="0 0 80 28">
        <Rect x="4" y="7" width="72" height="14" rx="7" fill="#1C1917" stroke="#78350F" strokeWidth="1.5" />
        <Path d="M12 14c8-4 18 4 28 0s20-4 28 0" stroke="#F97316" strokeWidth="3.2" strokeLinecap="round" fill="none" />
        <Path d="M14 14c8-3 18 3 26 0s18-3 26 0" stroke="#FEF08A" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        <Circle cx="10" cy="14" r="2" fill="#F59E0B" />
        <Circle cx="70" cy="14" r="2" fill="#F59E0B" />
      </Svg>
    </View>
    {/* 3. Obsidian Mini Board */}
    <View style={designStyles.tile}>
      <Svg width={48} height={48} viewBox="0 0 56 56">
        <Rect width="56" height="56" rx="10" fill="#111827" stroke="#334155" strokeWidth="2" />
        {Array.from({ length: 4 }).map((_, r) =>
          Array.from({ length: 4 }).map((__, c) => (
            <Rect
              key={`${r}-${c}`}
              x={6 + c * 11.5}
              y={6 + r * 11.5}
              width="9.5"
              height="9.5"
              rx="2"
              fill="#1E293B"
            />
          ))
        )}
      </Svg>
    </View>
  </View>
);

const designStyles = StyleSheet.create({
  tile: {
    flex: 1,
    height: 76,
    borderRadius: 14,
    backgroundColor: '#F5F4EF',
    borderWidth: 1,
    borderColor: '#EAE7DF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
