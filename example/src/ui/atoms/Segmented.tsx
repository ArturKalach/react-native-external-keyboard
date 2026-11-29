import {
  Platform,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Pressable } from 'react-native-external-keyboard';
import { colors, fontFamily, palette, radius, space } from '../tokens';

export type SegmentedOption<T extends string> = { value: T; label?: string };

export type SegmentedProps<T extends string> = {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Accessibility label of the whole group. */
  label?: string;
  /** Monospace labels, for prop values such as `focusType`. */
  code?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * One-of-many selector. Each option is a `radio` with its checked state; the selected one is
 * azure with white text (6.3:1), the others ink on soft azure (17:1).
 */
export const Segmented = <T extends string>({
  options,
  value,
  onChange,
  label,
  code,
  style,
}: SegmentedProps<T>) => (
  <View
    accessibilityRole="radiogroup"
    accessibilityLabel={label}
    collapsable={false}
    style={[styles.group, style]}
  >
    {options.map((option) => {
      const selected = option.value === value;
      return (
        <Pressable
          key={option.value}
          accessibilityRole="radio"
          accessibilityState={{ checked: selected, selected }}
          haloCornerRadius={radius.sm}
          defaultFocusHighlightEnabled={false}
          onPress={() => onChange(option.value)}
          containerStyle={styles.segmentContainer}
          style={({ pressed, focused }) => [
            styles.segment,
            selected && styles.segmentSelected,
            pressed && !selected && styles.segmentPressed,
            focused && Platform.OS === 'android' && styles.segmentFocused,
          ]}
        >
          <Text
            style={[
              styles.text,
              code && styles.code,
              selected && styles.textSelected,
            ]}
          >
            {option.label ?? option.value}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    gap: space.xs,
    padding: space.xs,
    borderRadius: radius.md,
    backgroundColor: colors.surface.activeSoft,
  },
  segmentContainer: { flex: 1 },
  segment: {
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  segmentSelected: {
    backgroundColor: palette.azure,
    borderColor: palette.azure,
  },
  segmentPressed: { backgroundColor: palette.white },
  segmentFocused: { borderColor: palette.ink },
  text: { fontSize: 14, fontWeight: '700', color: colors.text.primary },
  code: { fontFamily: fontFamily.mono },
  textSelected: { color: palette.white },
});
