import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, palette, radius, space } from '../tokens';

export type PillTone = 'dark' | 'light' | 'accent' | 'active';

const TONES: Record<PillTone, { bg: string; text: string }> = {
  dark: { bg: palette.navy, text: palette.white },
  light: { bg: colors.state.focus, text: palette.ink },
  accent: { bg: colors.state.accent, text: colors.text.onAmber },
  active: { bg: palette.azure, text: palette.white },
};

export type PillProps = {
  label: string;
  tone?: PillTone;
  style?: StyleProp<ViewStyle>;
};

/** Short state tag. Always has a text label, so the state never depends on color alone. */
export const Pill = ({ label, tone = 'dark', style }: PillProps) => (
  <View style={[styles.pill, { backgroundColor: TONES[tone].bg }, style]}>
    <Text style={[styles.text, { color: TONES[tone].text }]}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: space.sm + 2,
    paddingVertical: space.xs,
  },
  text: { fontSize: 12, fontWeight: '700' },
});
