import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, palette, radius } from '../tokens';

export type BadgeTone = 'accent' | 'dark' | 'light' | 'active';

const TONES: Record<BadgeTone, { bg: string; text: string }> = {
  accent: { bg: colors.state.accent, text: colors.text.onAmber },
  dark: { bg: palette.ink, text: palette.white },
  light: { bg: palette.white, text: palette.ink },
  active: { bg: palette.azure, text: palette.white },
};

const SIZES = { sm: 20, md: 24, lg: 36 } as const;

export type BadgeProps = {
  value: string | number;
  tone?: BadgeTone;
  size?: keyof typeof SIZES;
  shape?: 'circle' | 'square';
  style?: StyleProp<ViewStyle>;
};

/** Numbered mark for Tab order and steps. Every tone pairs text and fill at 6:1 or more. */
export const Badge = ({
  value,
  tone = 'accent',
  size = 'sm',
  shape = 'circle',
  style,
}: BadgeProps) => {
  const d = SIZES[size];
  const t = TONES[tone];
  return (
    <View
      style={[
        styles.badge,
        {
          minWidth: d,
          height: d,
          borderRadius: shape === 'circle' ? d / 2 : radius.sm,
          backgroundColor: t.bg,
        },
        style,
      ]}
    >
      <Text
        style={[styles.text, { color: t.text }, size === 'lg' && styles.textLg]}
      >
        {value}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  text: { fontSize: 12, fontWeight: '800' },
  textLg: { fontSize: 16 },
});
