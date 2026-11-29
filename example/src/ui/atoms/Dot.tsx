import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '../tokens';

export type DotVariant = 'filled' | 'ring' | 'dashed';

export type DotProps = {
  /** `filled`: solid mark. `ring`: outline only. `dashed`: "not available", shape differs from the others. */
  variant?: DotVariant;
  color?: string;
  /** Outline for `filled` and `ring`; defaults to `color`. */
  ringColor?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

/** Small state mark for legends, logs, and status rows. Decorative: the label next to it carries the meaning. */
export const Dot = ({
  variant = 'filled',
  color = colors.state.active,
  ringColor,
  size = 12,
  style,
}: DotProps) => (
  <View
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
    style={[
      styles.dot,
      { width: size, height: size, borderRadius: size / 2 },
      variant === 'filled' && {
        backgroundColor: color,
        borderColor: ringColor ?? color,
      },
      variant === 'ring' && { borderColor: ringColor ?? color },
      variant === 'dashed' && styles.dashed,
      style,
    ]}
  />
);

const styles = StyleSheet.create({
  dot: { borderWidth: 2, backgroundColor: 'transparent' },
  dashed: { borderStyle: 'dashed', borderColor: colors.border.strong },
});
