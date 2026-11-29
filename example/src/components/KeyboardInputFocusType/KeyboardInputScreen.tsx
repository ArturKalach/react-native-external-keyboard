import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { K } from 'react-native-external-keyboard';
import {
  Pill,
  Screen,
  Segmented,
  Stage,
  UIText,
  colors,
  fontFamily,
  palette,
  radius,
  space,
} from '../../ui';

const NAV = colors.state.focus; // keyboard navigation focus: platinum rail mark
const EDIT = colors.state.accent; // editing (cursor in the field): amber
// Fill of a navigated or editing field. The field stays dark in every state, so the TextInput's
// own props (text and placeholder color) never change on focus, like in the legacy screen:
// on iOS 26, re-rendering the input while Tab moves focus can send focus out of the form.
// White text on it is 8.9:1, the placeholder 7:1.
const FIELD_ACTIVE = 'rgba(7,7,7,0.25)';

const FIELD_H = 76;
const GAP = 14;
const RAIL_W = 34;
const RAIL_CX = 17;
const DOT_R = 9;
const nodeY = (i: number) => i * (FIELD_H + GAP) + FIELD_H / 2;

type FocusType = 'default' | 'press' | 'auto';

const FOCUS_TYPES: { key: FocusType; blurb: string }[] = [
  {
    key: 'default',
    blurb: 'Platform default — Android edits on focus; iOS needs a press.',
  },
  {
    key: 'press',
    blurb: 'Tab highlights the field; press Return to start editing.',
  },
  { key: 'auto', blurb: 'Keyboard focus jumps straight into editing.' },
];

const FIELDS: {
  label: string;
  placeholder: string;
  keyboardType?: 'default' | 'email-address';
}[] = [
  { label: 'Full name', placeholder: 'Ada Lovelace' },
  {
    label: 'Email',
    placeholder: 'ada@analytical.dev',
    keyboardType: 'email-address',
  },
  { label: 'City', placeholder: 'London' },
];

export const KeyboardInputScreen = () => {
  const [focusType, setFocusType] = useState<FocusType>('press');
  const [values, setValues] = useState(['', '', '']);
  const [navIndex, setNavIndex] = useState<number | null>(null); // keyboard focus
  const [editIndex, setEditIndex] = useState<number | null>(null); // cursor

  const t = useRef(new Animated.Value(0)).current;
  const cometOn = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (navIndex == null) {
      Animated.timing(cometOn, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }).start();
      return;
    }
    Animated.parallel([
      Animated.timing(cometOn, {
        toValue: 1,
        duration: 140,
        useNativeDriver: true,
      }),
      Animated.spring(t, {
        toValue: navIndex,
        useNativeDriver: true,
        speed: 13,
        bounciness: 6,
      }),
    ]).start();
  }, [navIndex, cometOn, t]);

  const pickType = (key: FocusType) => {
    setFocusType(key);
    setNavIndex(null);
    setEditIndex(null);
  };

  const setValue = (i: number, v: string) =>
    setValues((prev) => prev.map((x, idx) => (idx === i ? v : x)));

  const blurb = FOCUS_TYPES.find((f) => f.key === focusType)?.blurb;
  const editing = editIndex != null;

  return (
    <Screen
      description={
        <UIText variant="description" tone="secondary">
          <Text style={styles.code}>K.Input</Text> joins the Tab order without
          trapping it. <Text style={styles.bold}>focusType</Text> controls how
          it takes focus: navigate with Tab, then edit.
        </UIText>
      }
    >
      <View style={styles.picker}>
        <Segmented
          label="focusType"
          code
          options={FOCUS_TYPES.map((f) => ({ value: f.key }))}
          value={focusType}
          onChange={pickType}
        />
        <UIText variant="caption" tone="secondary">
          {blurb}
        </UIText>
      </View>

      <Stage style={styles.form}>
        {/* Left rail with a comet that follows the focused field. */}
        <View style={styles.rail}>
          <View style={styles.railLine} />
          {FIELDS.map((_, i) => {
            const active = navIndex === i;
            const color = editIndex === i ? EDIT : NAV;
            return (
              <View
                key={i}
                style={[
                  styles.node,
                  { top: nodeY(i) - DOT_R },
                  active && { backgroundColor: color },
                ]}
              />
            );
          })}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.comet,
              {
                opacity: cometOn,
                transform: [
                  {
                    translateY: t.interpolate({
                      inputRange: [0, 1, 2],
                      outputRange: [nodeY(0), nodeY(1), nodeY(2)],
                    }),
                  },
                ],
              },
            ]}
          >
            <View
              style={[
                styles.cometCore,
                { backgroundColor: editing ? EDIT : NAV },
              ]}
            />
          </Animated.View>
        </View>

        <View
          collapsable={false}
          collapsableChildren={false}
          style={styles.fields}
        >
          {FIELDS.map((f, i) => (
            <Field
              key={i}
              label={f.label}
              placeholder={f.placeholder}
              keyboardType={f.keyboardType}
              focusType={focusType}
              value={values[i]!}
              onChangeText={(v) => setValue(i, v)}
              navFocused={navIndex === i}
              editing={editIndex === i}
              onNav={(isFocused) =>
                setNavIndex((cur) => (isFocused ? i : cur === i ? null : cur))
              }
              onEditStart={() => setEditIndex(i)}
              onEditEnd={() => setEditIndex((cur) => (cur === i ? null : cur))}
            />
          ))}
        </View>
      </Stage>

      <UIText variant="caption" tone="secondary">
        White outline = keyboard focus (navigated), amber outline = editing.
        With <Text style={styles.code}>press</Text>, the field highlights on Tab
        but only captures keystrokes after Return.
      </UIText>
    </Screen>
  );
};

const Field = ({
  label,
  placeholder,
  keyboardType,
  focusType,
  value,
  onChangeText,
  navFocused,
  editing,
  onNav,
}: {
  label: string;
  placeholder: string;
  keyboardType?: 'default' | 'email-address';
  focusType: FocusType;
  value: string;
  onChangeText: (v: string) => void;
  navFocused: boolean;
  editing: boolean;
  onNav: (isFocused: boolean) => void;
  onEditStart: () => void;
  onEditEnd: () => void;
}) => {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!navFocused) return;
    pulse.setValue(0);
    Animated.timing(pulse, {
      toValue: 1,
      duration: 500,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [navFocused, pulse]);

  return (
    <View
      style={[
        styles.field,
        navFocused && styles.fieldNav,
        editing && styles.fieldEditing,
      ]}
    >
      <StatePill navFocused={navFocused} editing={editing} />

      {navFocused && !editing ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.pulseRing,
            {
              opacity: pulse.interpolate({
                inputRange: [0, 1],
                outputRange: [0.5, 0],
              }),
              transform: [
                {
                  scale: pulse.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 1.06],
                  }),
                },
              ],
            },
          ]}
        />
      ) : null}

      <View style={styles.fieldMain}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <K.Input
          focusType={focusType}
          blurType="auto"
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.text.onStageMuted}
          keyboardType={keyboardType}
          autoCapitalize="none"
          autoCorrect={false}
          haloEffect={false}
          defaultFocusHighlightEnabled={false}
          onFocusChange={onNav}
          containerStyle={styles.inputWrap}
          style={styles.input}
        />
      </View>
    </View>
  );
};

const StatePill = ({
  navFocused,
  editing,
}: {
  navFocused: boolean;
  editing: boolean;
}) => {
  // One View in every state, vertically centred in the row, so a state change updates
  // this element in place instead of remounting it or moving it in the layout.
  return (
    <View style={styles.statePill}>
      {editing ? <Caret /> : null}
      <Pill
        label={editing ? 'editing' : navFocused ? 'navigated' : 'idle'}
        tone={editing ? 'accent' : navFocused ? 'light' : 'dark'}
        style={styles.pill}
      />
    </View>
  );
};

const Caret = () => {
  const blink = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(blink, {
          toValue: 0,
          duration: 450,
          useNativeDriver: true,
        }),
        Animated.timing(blink, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [blink]);
  return <Animated.View style={[styles.caret, { opacity: blink }]} />;
};

const styles = StyleSheet.create({
  bold: { fontWeight: '700', color: colors.text.primary },
  code: {
    fontFamily: fontFamily.mono,
    fontWeight: '700',
    color: colors.text.accent,
    fontSize: 13,
  },

  picker: { gap: space.sm },

  form: { flexDirection: 'row' },
  rail: { width: RAIL_W, height: nodeY(2) + FIELD_H / 2 },
  railLine: {
    position: 'absolute',
    left: RAIL_CX,
    top: nodeY(0),
    height: nodeY(2) - nodeY(0),
    borderLeftWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border.onStage,
  },
  node: {
    position: 'absolute',
    left: RAIL_CX - DOT_R + 1,
    width: DOT_R * 2,
    height: DOT_R * 2,
    borderRadius: DOT_R,
    borderWidth: 2,
    borderColor: palette.white,
    backgroundColor: colors.surface.stage,
  },
  comet: {
    position: 'absolute',
    top: -DOT_R,
    left: RAIL_CX - DOT_R + 1,
    width: DOT_R * 2,
    height: DOT_R * 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cometCore: {
    width: DOT_R * 2,
    height: DOT_R * 2,
    borderRadius: DOT_R,
    borderWidth: 3,
    borderColor: palette.ink,
    shadowColor: palette.ink,
    shadowOpacity: 0.5,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },

  fields: { flex: 1, gap: GAP },
  field: {
    height: FIELD_H,
    // Plain row, not row-reverse: see the comment on StatePill's render in Field.
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm + 2,
    backgroundColor: 'transparent',
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border.onStage,
    paddingHorizontal: space.md + 2,
  },
  fieldNav: { backgroundColor: FIELD_ACTIVE, borderColor: palette.white },
  fieldEditing: { backgroundColor: FIELD_ACTIVE, borderColor: EDIT },
  pulseRing: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: radius.md + 2,
    borderWidth: 3,
    borderColor: palette.white,
  },
  fieldMain: { flex: 1, gap: space.xxs },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.text.onStage,
    letterSpacing: 0.3,
  },
  inputWrap: { marginLeft: -2 },
  input: {
    fontSize: 16,
    color: colors.text.onStage,
    padding: 0,
    paddingVertical: 2,
  },

  statePill: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  pill: { alignSelf: 'center' },
  caret: {
    width: 2,
    height: 14,
    borderRadius: 1,
    backgroundColor: EDIT,
  },
});
