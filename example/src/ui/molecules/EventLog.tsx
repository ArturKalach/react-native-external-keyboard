import { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Dot } from '../atoms/Dot';
import { UIText } from '../atoms/Text';
import { colors, palette, radius, space } from '../tokens';

export type EventLogEntry = {
  id: string | number;
  /** Event name, such as `onFocus`. Shown in monospace ink. */
  label: string;
  /** Secondary text on the right, such as the source component. */
  meta?: string;
  /** Mark color; the label stays ink, so the color is only a supplement. */
  color?: string;
};

export type EventLogProps = {
  title?: string;
  entries: EventLogEntry[];
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
};

/** Live list of recent events, newest first. */
export const EventLog = ({
  title = 'Key events',
  entries,
  placeholder = 'No events yet.',
  style,
}: EventLogProps) => (
  <View style={[styles.wrapper, style]}>
    <UIText accessibilityRole="header" variant="label" tone="secondary">
      {title}
    </UIText>
    <View style={styles.box} accessibilityLiveRegion="polite">
      {entries.length === 0 ? (
        <UIText
          variant="description"
          tone="secondary"
          style={styles.placeholder}
        >
          {placeholder}
        </UIText>
      ) : (
        entries.map((entry) => <EventRow key={entry.id} entry={entry} />)
      )}
    </View>
  </View>
);

const EventRow = ({ entry }: { entry: EventLogEntry }) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 18,
      bounciness: 6,
    }).start();
  }, [anim]);

  return (
    <Animated.View
      style={[
        styles.row,
        {
          opacity: anim,
          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [-8, 0],
              }),
            },
          ],
        },
      ]}
    >
      <Dot
        size={10}
        color={entry.color ?? palette.azure}
        ringColor={palette.ink}
      />
      <UIText variant="code" style={styles.label}>
        {entry.label}
      </UIText>
      {entry.meta ? (
        <UIText variant="caption" tone="secondary" style={styles.meta}>
          {entry.meta}
        </UIText>
      ) : null}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: { gap: space.sm },
  box: {
    minHeight: 150,
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface.subtle,
  },
  placeholder: { fontStyle: 'italic' },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm + 2 },
  label: { fontWeight: '700' },
  meta: { marginLeft: 'auto' },
});
