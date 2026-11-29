import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  Animated,
  Easing,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Pressable } from 'react-native-external-keyboard';
import type { BaseKeyboardViewType } from 'react-native-external-keyboard';
import {
  Pill,
  Screen,
  Stage,
  UIText,
  colors,
  fontFamily,
  palette,
  radius,
  space,
  typography,
} from '../../ui';

type StopKey = 'jump' | 'skip' | 'target';

/** Halo and focus mark: amber is 3.9:1 against the stage. */
const FOCUS_MARK = colors.state.accent;

// Fixed card metrics let us place the timeline rail / comet without measuring.
const CARD_H = 96;
const CARD_GAP = 18;
const nodeY = (i: number) => i * (CARD_H + CARD_GAP) + CARD_H / 2;
const RAIL_W = 44;
const RAIL_X = 21; // center of the vertical line within the rail column
const DOT_R = 9;

export const ProgrammaticFocusScreen = () => {
  const targetRef = useRef<BaseKeyboardViewType>(null);

  // Truthful focus state — driven by each button's onFocusChange.
  const [focused, setFocused] = useState<StopKey | null>(null);
  const [jumping, setJumping] = useState(false);

  // Comet travels node 0 -> node 2, bowing left to arc *around* the skipped node.
  const progress = useRef(new Animated.Value(0)).current;
  // Pulse ring shown when the target actually receives focus.
  const pulse = useRef(new Animated.Value(0)).current;

  const onFocus = (key: StopKey) => (isFocused: boolean) =>
    setFocused((cur) => (isFocused ? key : cur === key ? null : cur));

  const runJump = () => {
    setJumping(true);
    progress.setValue(0);
    Animated.timing(progress, {
      toValue: 1,
      duration: 720,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    }).start(() => setJumping(false));
    // The actual API the demo is about: move keyboard focus to the target.
    targetRef.current?.focus();
  };

  // Pulse the target whenever it gains focus (via focus() or by tabbing).
  useEffect(() => {
    if (focused !== 'target') return;
    pulse.setValue(0);
    Animated.sequence([
      Animated.timing(pulse, {
        toValue: 1,
        duration: 520,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(pulse, {
        toValue: 0,
        duration: 0,
        useNativeDriver: true,
      }),
    ]).start();
  }, [focused, pulse]);

  const cometStyle = {
    transform: [
      {
        translateY: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, nodeY(2) - nodeY(0)],
        }),
      },
      {
        translateX: progress.interpolate({
          inputRange: [0, 0.5, 1],
          outputRange: [0, -18, 0],
        }),
      },
    ],
    opacity: progress.interpolate({
      inputRange: [0, 0.08, 0.9, 1],
      outputRange: [0, 1, 1, 0],
    }),
  };

  return (
    <Screen
      description={
        <UIText variant="description" tone="secondary">
          Pressing <Text style={styles.code}>Jump</Text> calls{' '}
          <Text style={styles.code}>targetRef.current.focus()</Text>: keyboard
          focus lands on the <Text style={styles.bold}>Target</Text>, skipping
          the stop that Tab would normally visit in between.
        </UIText>
      }
    >
      <Stage style={styles.timeline}>
        {/* Left rail: dashed line + a node per stop + the travelling comet. */}
        <View style={styles.rail}>
          <View style={styles.railLine} />
          {(['jump', 'skip', 'target'] as StopKey[]).map((key, i) => (
            <Node
              key={key}
              variant={key}
              top={nodeY(i) - DOT_R}
              active={focused === key}
            />
          ))}
          <Animated.View style={[styles.comet, cometStyle]}>
            <View style={styles.cometCore} />
          </Animated.View>
        </View>

        {/* Right column: the three focusable buttons. */}
        <View style={styles.cards}>
          <FocusCard
            variant="jump"
            label="Jump"
            hint="Calls targetRef.current.focus()"
            focused={focused === 'jump'}
            onPress={runJump}
            onFocusChange={onFocus('jump')}
            badge={jumping ? 'focus() →' : undefined}
          />
          <FocusCard
            variant="skip"
            label="Skipped stop"
            hint="Tab would stop here — focus() jumps past it"
            focused={focused === 'skip'}
            onFocusChange={onFocus('skip')}
          />
          <FocusCard
            variant="target"
            innerRef={targetRef}
            label="Target"
            hint="Receives focus programmatically"
            focused={focused === 'target'}
            onFocusChange={onFocus('target')}
            pulse={pulse}
            badge={focused === 'target' ? '✓ Focused via focus()' : undefined}
          />
        </View>
      </Stage>

      <UIText variant="caption" tone="secondary">
        Tip: connect a keyboard and Tab through the buttons to feel the normal
        order, then press Jump to watch focus leap straight to the Target.
      </UIText>
    </Screen>
  );
};

/** A node marker on the rail, lit up when its stop currently holds focus. */
const Node = ({
  variant,
  top,
  active,
}: {
  variant: StopKey;
  top: number;
  active: boolean;
}) => {
  return (
    <View style={[styles.node, { top }, active && styles.nodeActive]}>
      {variant === 'skip' && !active ? (
        <Text style={styles.nodeSkip}>✕</Text>
      ) : null}
    </View>
  );
};

const FocusCard = ({
  variant,
  label,
  hint,
  focused,
  onPress,
  onFocusChange,
  innerRef,
  badge,
  pulse,
}: {
  variant: StopKey;
  label: string;
  hint: string;
  focused: boolean;
  onPress?: () => void;
  onFocusChange: (isFocused: boolean) => void;
  innerRef?: RefObject<BaseKeyboardViewType | null>;
  badge?: string;
  pulse?: Animated.Value;
}) => {
  const skip = variant === 'skip';
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: focused ? 1.03 : 1,
      useNativeDriver: true,
      speed: 18,
      bounciness: 8,
    }).start();
  }, [focused, scale]);

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        ref={innerRef}
        tintColor={FOCUS_MARK}
        onPress={onPress}
        onFocusChange={onFocusChange}
        defaultFocusHighlightEnabled={false}
        haloCornerRadius={radius.md}
        style={({ pressed }) => [
          styles.card,
          skip && styles.cardSkip,
          focused && skip && styles.cardSkipFocused,
          focused && Platform.OS === 'android' && styles.cardFocusedAndroid,
          pressed && styles.cardPressed,
        ]}
      >
        {pulse ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.pulseRing,
              {
                opacity: pulse.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.55, 0],
                }),
                transform: [
                  {
                    scale: pulse.interpolate({
                      inputRange: [0, 1],
                      outputRange: [1, 1.12],
                    }),
                  },
                ],
              },
            ]}
          />
        ) : null}

        <View style={styles.cardRow}>
          <View style={styles.cardText}>
            <Text
              style={[
                styles.cardLabel,
                skip && !focused && styles.cardLabelSkip,
              ]}
            >
              {label}
            </Text>
            <Text
              style={[styles.cardHint, skip && !focused && styles.cardHintSkip]}
            >
              {hint}
            </Text>
          </View>
          {badge ? <Pill label={badge} tone="accent" /> : null}
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  bold: { fontWeight: '700', color: colors.text.primary },
  code: {
    fontFamily: fontFamily.mono,
    fontWeight: '700',
    color: colors.text.accent,
    fontSize: 13,
  },

  timeline: { flexDirection: 'row' },

  rail: { width: RAIL_W, height: nodeY(2) + CARD_H / 2 },
  railLine: {
    position: 'absolute',
    left: RAIL_X,
    top: nodeY(0),
    height: nodeY(2) - nodeY(0),
    borderLeftWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border.onStage,
  },
  node: {
    position: 'absolute',
    left: RAIL_X - DOT_R + 1,
    width: DOT_R * 2,
    height: DOT_R * 2,
    borderRadius: DOT_R,
    borderWidth: 2,
    borderColor: palette.white,
    backgroundColor: colors.surface.stage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeActive: {
    borderColor: palette.ink,
    backgroundColor: FOCUS_MARK,
  },
  nodeSkip: { fontSize: 11, color: palette.white, fontWeight: '700' },

  comet: {
    position: 'absolute',
    left: RAIL_X - DOT_R + 1,
    top: nodeY(0) - DOT_R,
    width: DOT_R * 2,
    height: DOT_R * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cometCore: {
    width: DOT_R * 2,
    height: DOT_R * 2,
    borderRadius: DOT_R,
    borderWidth: 2,
    borderColor: palette.ink,
    backgroundColor: FOCUS_MARK,
    shadowColor: FOCUS_MARK,
    shadowOpacity: 0.9,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },

  cards: { flex: 1, gap: CARD_GAP },
  card: {
    height: CARD_H,
    justifyContent: 'center',
    backgroundColor: colors.surface.card,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.surface.card,
    paddingHorizontal: space.lg,
  },
  cardSkip: {
    backgroundColor: 'transparent',
    borderStyle: 'dashed',
    borderColor: colors.border.onStage,
  },
  cardSkipFocused: {
    borderStyle: 'solid',
    borderColor: colors.state.focusRing,
    backgroundColor: colors.state.focus,
  },
  cardFocusedAndroid: { borderColor: palette.ink },
  cardPressed: { opacity: 0.85 },
  cardRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm + 2 },
  cardText: { flex: 1, gap: space.xs },
  cardLabel: { ...typography.title, fontSize: 17, color: colors.text.primary },
  cardLabelSkip: { color: colors.text.onStage },
  cardHint: { ...typography.caption, color: colors.text.accent },
  cardHintSkip: { color: colors.text.onStageMuted },

  pulseRing: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: radius.md + 2,
    borderWidth: 3,
    borderColor: FOCUS_MARK,
  },
});
