import React from 'react';
import {
  Platform,
  StatusBar as RNStatusBar,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../theme';

/**
 * Reliable cross-platform safe padding for Android Edge-to-Edge (3-button + gesture nav + punch-hole)
 * and iOS notches/home indicators — never lets content render under the status bar or phone buttons.
 */
export function useSafePadding() {
  const insets = useSafeAreaInsets();
  const androidStatusFloor = Platform.OS === 'android' ? RNStatusBar.currentHeight ?? 28 : 0;
  const androidBottomFloor = Platform.OS === 'android' ? 16 : 0;

  return {
    top: Math.max(insets.top, androidStatusFloor),
    bottom: Math.max(insets.bottom, androidBottomFloor),
    left: insets.left,
    right: insets.right,
  };
}

interface ScreenContainerProps {
  children: React.ReactNode;
  top?: boolean;
  bottom?: boolean;
  backgroundColor?: string;
  style?: StyleProp<ViewStyle>;
}

export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  top = true,
  bottom = true,
  backgroundColor,
  style,
}) => {
  const pad = useSafePadding();
  const { tokens } = useAppTheme();

  return (
    <View
      style={[
        {
          flex: 1,
          backgroundColor: backgroundColor ?? tokens.bg,
          paddingTop: top ? pad.top : 0,
          paddingBottom: bottom ? pad.bottom : 0,
          paddingLeft: pad.left,
          paddingRight: pad.right,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};
