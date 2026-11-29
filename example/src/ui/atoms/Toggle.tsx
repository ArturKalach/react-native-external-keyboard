import {
  Platform,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Pressable } from 'react-native-external-keyboard';
import { colors, palette, radius, space } from '../tokens';

export type ToggleProps = {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  style?: StyleProp<ViewStyle>;
};

/**
 * Chip with a switch. Screen readers get `switch` with its checked state; the track is
 * azure when on and gray (4.4:1 against the chip) when off, and the thumb position also shows the state.
 */
export const Toggle = ({ label, value, onValueChange, style }: ToggleProps) => (
  <Pressable
    accessibilityRole="switch"
    accessibilityLabel={label}
    accessibilityState={{ checked: value }}
    haloCornerRadius={radius.pill}
    defaultFocusHighlightEnabled={false}
    onPress={() => onValueChange(!value)}
    containerStyle={style}
    style={({ pressed, focused }) => [
      styles.chip,
      pressed && styles.chipPressed,
      focused && Platform.OS === 'android' && styles.chipFocused,
    ]}
  >
    <Text style={styles.label}>{label}</Text>
    <View style={[styles.track, value && styles.trackOn]}>
      <View style={[styles.thumb, value && styles.thumbOn]} />
    </View>
  </Pressable>
);

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.xs + 2,
    paddingLeft: space.md,
    paddingRight: space.xs + 2,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: palette.platinum,
    backgroundColor: palette.platinum,
  },
  chipPressed: { backgroundColor: palette.gray200 },
  chipFocused: { borderColor: palette.azure },
  label: { fontSize: 13, fontWeight: '600', color: colors.text.primary },
  track: {
    width: 32,
    height: 20,
    borderRadius: 10,
    padding: 2,
    backgroundColor: colors.state.inactive,
  },
  trackOn: { backgroundColor: colors.state.active },
  thumb: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: palette.white,
  },
  thumbOn: { transform: [{ translateX: 12 }] },
});
