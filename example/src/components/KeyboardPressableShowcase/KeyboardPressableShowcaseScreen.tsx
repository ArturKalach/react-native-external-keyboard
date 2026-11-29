import { useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { Pressable } from 'react-native-external-keyboard';
import {
  EventLog,
  Legend,
  Screen,
  Stage,
  UIText,
  colors,
  fontFamily,
  palette,
  radius,
  space,
  tileStyle,
  type EventLogEntry,
} from '../../ui';

type Mode = 'children' | 'renderContent' | 'renderFocusable';

const MODES: { mode: Mode; receives: string }[] = [
  { mode: 'children', receives: '{ pressed }' },
  { mode: 'renderContent', receives: '{ pressed, focused }' },
  { mode: 'renderFocusable', receives: '{ focused }' },
];

type EventKind = 'focus' | 'blur' | 'keydown' | 'keyup' | 'press' | 'longpress';

const KIND_LABEL: Record<EventKind, string> = {
  focus: 'onFocus',
  blur: 'onBlur',
  keydown: 'onKeyDownPress',
  keyup: 'onKeyUpPress',
  press: 'onPress',
  longpress: 'onLongPress',
};
const KIND_COLOR: Record<EventKind, string> = {
  focus: palette.azure,
  blur: palette.gray500,
  keydown: palette.navy,
  keyup: palette.azureDeep,
  press: palette.amber,
  longpress: palette.ink,
};

type LogEntry = { id: number; mode: Mode; kind: EventKind };

export const KeyboardPressableShowcaseScreen = () => {
  const [log, setLog] = useState<LogEntry[]>([]);
  const nextId = useRef(0);

  const addEvent = (mode: Mode, kind: EventKind) =>
    setLog((prev) =>
      [{ id: nextId.current++, mode, kind }, ...prev].slice(0, 6)
    );

  const entries: EventLogEntry[] = log.map((e) => ({
    id: e.id,
    label: KIND_LABEL[e.kind],
    meta: e.mode,
    color: KIND_COLOR[e.kind],
  }));

  return (
    <Screen
      description={
        <UIText variant="description" tone="secondary">
          This Pressable exposes the keyboard{' '}
          <Text style={styles.strong}>focused</Text> state alongside{' '}
          <Text style={styles.strong}>pressed</Text>. Each render mode receives
          a different slice: Tab moves focus, Enter / Space (or a tap) presses,
          and the dots show what each mode can light.
        </UIText>
      }
    >
      <Legend
        items={[
          { label: 'focused', variant: 'ring', color: palette.azure },
          {
            label: 'pressed',
            color: colors.state.accent,
            ringColor: palette.ink,
          },
          { label: 'not received', variant: 'dashed' },
        ]}
      />

      <Stage>
        <View style={styles.row}>
          {MODES.map((m) => (
            <ModeButton
              key={m.mode}
              mode={m.mode}
              receives={m.receives}
              onEvent={addEvent}
            />
          ))}
        </View>
      </Stage>

      <EventLog
        entries={entries}
        placeholder="Focus a button and press a key to see events…"
      />
    </Screen>
  );
};

const ModeButton = ({
  mode,
  receives,
  onEvent,
}: {
  mode: Mode;
  receives: string;
  onEvent: (mode: Mode, kind: EventKind) => void;
}) => {
  // Component-level focus state (from onFocus/onBlur) drives the tile focus style for
  // *every* mode, even `children`, whose render prop never gets `focused`. The dots below
  // still show the render-prop truth, so the dashed `children` focus dot makes the point:
  // the highlight is container styling, not the render prop.
  const [isFocused, setIsFocused] = useState(false);
  const pulse = useRef(new Animated.Value(0)).current;

  const runPulse = () => {
    pulse.setValue(0);
    Animated.timing(pulse, {
      toValue: 1,
      duration: 480,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  };

  // `pressed` / `focused` are `undefined` when this render mode doesn't expose
  // them: that's what turns the corresponding dot into a dashed one.
  const renderBody = (pressed?: boolean, focused?: boolean) => (
    <View
      style={[
        tileStyle('default', { focused: isFocused, pressed: !!pressed }),
        styles.card,
        pressed === true && styles.cardPressedScale,
      ]}
    >
      {isFocused ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.pulseRing,
            {
              opacity: pulse.interpolate({
                inputRange: [0, 1],
                outputRange: [0.6, 0],
              }),
              transform: [
                {
                  scale: pulse.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.18],
                  }),
                },
              ],
            },
          ]}
        />
      ) : null}

      <Text style={[styles.cardTitle, isFocused && styles.onLight]}>
        {mode}
      </Text>
      <Text style={[styles.cardReceives, isFocused && styles.onLightMuted]}>
        {receives}
      </Text>

      <View style={styles.dots}>
        <StateDot
          label="focus"
          kind="focus"
          exposed={focused !== undefined}
          on={!!focused}
          onLight={isFocused}
        />
        <StateDot
          label="press"
          kind="press"
          exposed={pressed !== undefined}
          on={!!pressed}
          onLight={isFocused}
        />
      </View>
    </View>
  );

  const handlers = {
    haloEffect: false,
    defaultFocusHighlightEnabled: false,
    androidKeyboardPressState: true,
    containerStyle: styles.cardContainer,
    onFocus: () => {
      setIsFocused(true);
      runPulse();
      onEvent(mode, 'focus');
    },
    onBlur: () => {
      setIsFocused(false);
      onEvent(mode, 'blur');
    },
    onPress: () => onEvent(mode, 'press'),
    onLongPress: () => onEvent(mode, 'longpress'),
    onKeyDownPress: () => onEvent(mode, 'keydown'),
    onKeyUpPress: () => onEvent(mode, 'keyup'),
  };

  if (mode === 'children') {
    return (
      <Pressable {...handlers}>
        {({ pressed }) => renderBody(pressed, undefined)}
      </Pressable>
    );
  }
  if (mode === 'renderContent') {
    return (
      <Pressable
        {...handlers}
        renderContent={({ pressed, focused }) => renderBody(pressed, focused)}
      />
    );
  }
  return (
    <Pressable
      {...handlers}
      renderFocusable={({ focused }) => renderBody(undefined, focused)}
    />
  );
};

/**
 * Focus: white ring on the stage, azure on a focused (platinum) tile.
 * Press: amber fill with an ink ring, readable on both.
 */
const StateDot = ({
  label,
  kind,
  exposed,
  on,
  onLight,
}: {
  label: string;
  kind: 'focus' | 'press';
  exposed: boolean;
  on: boolean;
  onLight: boolean;
}) => {
  const ring =
    kind === 'press' ? palette.ink : onLight ? palette.azure : palette.white;
  const fill = kind === 'press' ? colors.state.accent : ring;
  return (
    <View style={styles.dotItem}>
      <View
        style={[
          styles.dot,
          exposed
            ? [{ borderColor: ring }, on && { backgroundColor: fill }]
            : [
                styles.dotNa,
                { borderColor: onLight ? palette.gray500 : palette.white },
              ],
        ]}
      />
      <Text
        style={[
          styles.dotLabel,
          onLight && styles.onLight,
          !exposed && (onLight ? styles.onLightMuted : styles.dotLabelNa),
        ]}
      >
        {exposed ? label : `${label} –`}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  strong: { fontWeight: '700', color: colors.text.primary },

  row: { flexDirection: 'row', gap: space.sm + 2 },
  cardContainer: { flex: 1 },
  card: {
    height: 150,
    paddingHorizontal: space.xs + 2,
    gap: space.xs + 2,
  },
  cardPressedScale: { transform: [{ scale: 0.96 }] },
  cardTitle: {
    fontFamily: fontFamily.mono,
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.text.onStage,
    textAlign: 'center',
  },
  cardReceives: {
    fontSize: 12,
    color: colors.text.onStageMuted,
    textAlign: 'center',
  },
  onLight: { color: colors.text.primary },
  onLightMuted: { color: colors.text.secondary },
  pulseRing: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: radius.md + 2,
    borderWidth: 3,
    borderColor: colors.state.focusRing,
  },

  dots: { flexDirection: 'row', gap: space.md, marginTop: space.xs },
  dotItem: { alignItems: 'center', gap: space.xs },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
  dotNa: { borderStyle: 'dashed' },
  dotLabel: { fontSize: 12, fontWeight: '700', color: colors.text.onStage },
  dotLabelNa: { color: colors.text.onStageMuted },
});
