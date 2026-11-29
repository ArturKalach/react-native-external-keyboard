import { useState, type PropsWithChildren } from 'react';
import {
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { colors, GRID_SIZE, radius, space } from '../tokens';

/** Faint blueprint grid behind the stage content, hidden from screen readers. */
export const BlueprintGrid = ({
  width,
  height,
}: {
  width: number;
  height: number;
}) => (
  <View
    pointerEvents="none"
    importantForAccessibility="no-hide-descendants"
    accessibilityElementsHidden
    style={StyleSheet.absoluteFill}
  >
    {Array.from({ length: Math.floor(width / GRID_SIZE) + 1 }, (_, i) => (
      <View
        key={`v${i}`}
        style={[styles.line, styles.vertical, { left: i * GRID_SIZE }]}
      />
    ))}
    {Array.from({ length: Math.floor(height / GRID_SIZE) + 1 }, (_, i) => (
      <View
        key={`h${i}`}
        style={[styles.line, styles.horizontal, { top: i * GRID_SIZE }]}
      />
    ))}
  </View>
);

export type StageProps = PropsWithChildren<{ style?: StyleProp<ViewStyle> }>;

/** Royal azure panel with a grid behind its children; it measures itself to size the grid. */
export const Stage = ({ style, children }: StageProps) => {
  const [size, setSize] = useState({ width: 0, height: 0 });

  return (
    <View
      collapsable={false}
      style={[styles.stage, style]}
      onLayout={(e: LayoutChangeEvent) => setSize(e.nativeEvent.layout)}
    >
      {size.width > 0 ? (
        <BlueprintGrid width={size.width} height={size.height} />
      ) : null}
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  stage: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface.stage,
    overflow: 'hidden',
    padding: space.md + 2,
  },
  line: { position: 'absolute', backgroundColor: colors.stage.grid },
  vertical: { top: 0, bottom: 0, width: StyleSheet.hairlineWidth },
  horizontal: { left: 0, right: 0, height: StyleSheet.hairlineWidth },
});
