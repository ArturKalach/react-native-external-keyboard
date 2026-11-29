import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Dot, type DotVariant } from '../atoms/Dot';
import { UIText } from '../atoms/Text';
import { space } from '../tokens';

export type LegendItem = {
  label: string;
  variant?: DotVariant;
  color?: string;
  ringColor?: string;
};

/** Row of marks with labels that explains the colors of a demo. */
export const Legend = ({
  items,
  style,
}: {
  items: LegendItem[];
  style?: StyleProp<ViewStyle>;
}) => (
  <View style={[styles.legend, style]}>
    {items.map((item) => (
      <View key={item.label} style={styles.item}>
        <Dot
          variant={item.variant}
          color={item.color}
          ringColor={item.ringColor}
        />
        <UIText variant="caption" tone="secondary">
          {item.label}
        </UIText>
      </View>
    ))}
  </View>
);

const styles = StyleSheet.create({
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: space.lg,
    rowGap: space.sm,
  },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.xs + 2 },
});
