import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '../tokens';

export type DividerProps = {
  onStage?: boolean;
  /** Left inset, for list separators that start after a leading icon. */
  inset?: number;
  style?: StyleProp<ViewStyle>;
};

/** Hairline separator. Decorative, so it uses the low-contrast border roles. */
export const Divider = ({ onStage, inset = 0, style }: DividerProps) => (
  <View
    style={[
      styles.line,
      {
        marginLeft: inset,
        backgroundColor: onStage
          ? colors.border.onStageSubtle
          : colors.border.subtle,
      },
      style,
    ]}
  />
);

const styles = StyleSheet.create({
  line: { height: StyleSheet.hairlineWidth },
});
