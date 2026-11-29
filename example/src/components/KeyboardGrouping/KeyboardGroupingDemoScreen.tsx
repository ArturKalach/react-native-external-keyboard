import { useState } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  View,
  type AccessibilityRole,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { K } from 'react-native-external-keyboard';
import {
  Badge,
  Screen,
  Section,
  Segmented,
  Stage,
  StatusBanner,
  Tile,
  UIText,
  colors,
  fontFamily,
  palette,
  radius,
  space,
  tileTextStyle,
  typography,
} from '../../ui';

/** Android has no focus groups: Tab visits every view, whatever the mode. */
const HAS_GROUPS = Platform.OS === 'ios';

type Mode = 'system' | 'named' | 'unique';

const MODES: { value: Mode; label: string; api: string; blurb: string }[] = [
  {
    value: 'system',
    label: 'System',
    api: 'uniqueGroupIdentifier={false}',
    blurb: 'The default. Views get no group id, so iOS groups them by itself.',
  },
  {
    value: 'named',
    label: 'Named',
    api: 'groupIdentifier={region.id}',
    blurb:
      'Each region shares one id and forms one Tab stop. Ctrl+Tab moves between its buttons.',
  },
  {
    value: 'unique',
    label: 'Unique',
    api: 'uniqueGroupIdentifier',
    blurb:
      'Each view gets a generated id and forms its own Tab stop, as before 0.14.',
  },
];

// --- Editor model ------------------------------------------------------------------------------

type Align = 'left' | 'center' | 'right';
type Size = 'S' | 'M' | 'L';

type Editor = {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  align: Align;
  size: Size;
};

const INITIAL: Editor = {
  bold: false,
  italic: false,
  underline: false,
  align: 'left',
  size: 'M',
};

const FONT_SIZE: Record<Size, number> = { S: 14, M: 17, L: 21 };

type Control = {
  key: string;
  /** Accessibility label and status text, such as "Bold". */
  label: string;
  /** Text on the tile. */
  glyph: string;
  glyphStyle?: TextStyle;
  role: AccessibilityRole;
  isOn: (e: Editor) => boolean;
  apply: (e: Editor) => Editor;
};

type Region = {
  /** Also the `groupIdentifier` in the named mode. */
  id: string;
  name: string;
  role: AccessibilityRole;
  controls: Control[];
};

const toggle = (
  key: 'bold' | 'italic' | 'underline',
  glyph: string,
  glyphStyle: TextStyle
): Control => ({
  key,
  label: key.charAt(0).toUpperCase() + key.slice(1),
  glyph,
  glyphStyle,
  role: 'togglebutton',
  isOn: (e) => e[key],
  apply: (e) => ({ ...e, [key]: !e[key] }),
});

const REGIONS: Region[] = [
  {
    id: 'format',
    name: 'Format',
    role: 'toolbar',
    controls: [
      toggle('bold', 'B', { fontWeight: '800' }),
      toggle('italic', 'I', { fontStyle: 'italic' }),
      toggle('underline', 'U', { textDecorationLine: 'underline' }),
    ],
  },
  {
    id: 'align',
    name: 'Align',
    role: 'radiogroup',
    controls: (['left', 'center', 'right'] as const).map((align) => ({
      key: align,
      label: `Align ${align}`,
      glyph: align.charAt(0).toUpperCase() + align.slice(1),
      role: 'radio',
      isOn: (e) => e.align === align,
      apply: (e) => ({ ...e, align }),
    })),
  },
  {
    id: 'size',
    name: 'Size',
    role: 'radiogroup',
    controls: (
      [
        ['S', 'Small'],
        ['M', 'Medium'],
        ['L', 'Large'],
      ] as const
    ).map(([size, label]) => ({
      key: size,
      label: `${label} text`,
      glyph: size,
      role: 'radio',
      isOn: (e) => e.size === size,
      apply: (e) => ({ ...e, size }),
    })),
  },
];

const TOTAL = REGIONS.reduce((n, r) => n + r.controls.length, 0);

/** Position of a control in layout order: its Tab stop when every view is its own group. */
const flatIndex = (r: number, c: number) =>
  REGIONS.slice(0, r).reduce((n, region) => n + region.controls.length, 0) + c;

type Pos = { r: number; c: number };

// --- Screen ------------------------------------------------------------------------------------

export const KeyboardGroupingDemoScreen = () => {
  const [mode, setMode] = useState<Mode>('named');
  const [editor, setEditor] = useState<Editor>(INITIAL);
  const [focused, setFocused] = useState<Pos | null>(null);

  const current = MODES.find((m) => m.value === mode)!;
  // One Tab stop per view: unique ids on iOS, and always on Android.
  const perView = !HAS_GROUPS || mode === 'unique';
  const perRegion = !perView && mode === 'named';

  /** Tab stop that holds focus, 0-based. `null` while focus is elsewhere or iOS decides. */
  const currentStop = !focused
    ? null
    : perView
    ? flatIndex(focused.r, focused.c)
    : perRegion
    ? focused.r
    : null;

  const onFocusChange = (r: number, c: number) => (isFocused: boolean) =>
    setFocused((cur) =>
      isFocused ? { r, c } : cur?.r === r && cur.c === c ? null : cur
    );

  return (
    <Screen
      description={
        <UIText variant="description" tone="secondary">
          On iOS, <Text style={styles.code}>Tab</Text> moves between{' '}
          <Text style={styles.bold}>focus groups</Text> and{' '}
          <Text style={styles.code}>Ctrl+Tab</Text> moves inside one. The
          grouping decides what one Tab stop is: a whole toolbar region, or
          every single button.
        </UIText>
      }
    >
      <View style={styles.picker}>
        <Segmented
          label="Grouping"
          options={MODES.map((m) => ({ value: m.value, label: m.label }))}
          value={mode}
          onChange={setMode}
        />
        <UIText variant="code" tone="accent">
          {current.api}
        </UIText>
        <UIText variant="caption" tone="secondary">
          {current.blurb}
        </UIText>
        {HAS_GROUPS ? null : (
          <UIText variant="caption" tone="secondary">
            Android has no focus groups, so Tab visits every view in each mode.
          </UIText>
        )}
      </View>

      <TabStops perView={perView} perRegion={perRegion} current={currentStop} />

      <Stage style={styles.stage}>
        {REGIONS.map((region, r) => (
          <RegionFrame
            key={region.id}
            region={region}
            r={r}
            mode={mode}
            perView={perView}
            perRegion={perRegion}
            editor={editor}
            active={focused?.r === r}
            currentStop={currentStop}
            onPress={(control) => setEditor(control.apply)}
            onFocusChange={onFocusChange}
          />
        ))}
        <Preview editor={editor} />
      </Stage>

      <StatusBanner
        message={statusMessage(mode, perView, focused)}
        active={!!focused}
      />

      <Keys />
    </Screen>
  );
};

const statusMessage = (mode: Mode, perView: boolean, focused: Pos | null) => {
  if (!focused) return 'Press Tab to move into the toolbar';
  const region = REGIONS[focused.r]!;
  const control = region.controls[focused.c]!;
  if (perView) {
    return `${control.label} · Tab stop ${
      flatIndex(focused.r, focused.c) + 1
    } of ${TOTAL}`;
  }
  if (mode === 'named') {
    return `${control.label} · Tab stop ${focused.r + 1} (${
      region.name
    }), view ${focused.c + 1} of ${region.controls.length}`;
  }
  return `${control.label} · ${region.name}, grouped by iOS`;
};

// --- Tab stops strip ---------------------------------------------------------------------------

const TabStops = ({
  perView,
  perRegion,
  current,
}: {
  perView: boolean;
  perRegion: boolean;
  current: number | null;
}) => {
  const stops = perView
    ? REGIONS.flatMap((r) => r.controls.map((c) => c.label))
    : perRegion
    ? REGIONS.map((r) => r.name)
    : [];

  const summary =
    stops.length === 0
      ? 'Tab stops decided by iOS'
      : `${stops.length} Tab stops${
          perRegion ? `: ${stops.join(', ')}` : ', one per view'
        }`;

  return (
    <Section
      title="Tab stops"
      sub={stops.length ? `${stops.length} stops` : undefined}
      label
    >
      <View
        accessible
        accessibilityLabel={
          current == null ? summary : `${summary}. Current: ${current + 1}`
        }
        style={styles.stops}
      >
        {stops.length === 0 ? (
          <View style={[styles.stop, styles.stopUnknown]}>
            <UIText variant="caption" tone="secondary">
              Decided by iOS
            </UIText>
          </View>
        ) : (
          stops.map((name, i) => (
            <View
              key={name}
              style={[styles.stop, i === current && styles.stopCurrent]}
            >
              <Text
                numberOfLines={1}
                style={[
                  styles.stopText,
                  i === current && styles.stopTextCurrent,
                ]}
              >
                {perRegion ? `${i + 1} ${name}` : i + 1}
              </Text>
            </View>
          ))
        )}
      </View>
    </Section>
  );
};

// --- Region ------------------------------------------------------------------------------------

const RegionFrame = ({
  region,
  r,
  mode,
  perView,
  perRegion,
  editor,
  active,
  currentStop,
  onPress,
  onFocusChange,
}: {
  region: Region;
  r: number;
  mode: Mode;
  perView: boolean;
  perRegion: boolean;
  editor: Editor;
  active: boolean;
  currentStop: number | null;
  onPress: (control: Control) => void;
  onFocusChange: (r: number, c: number) => (isFocused: boolean) => void;
}) => (
  // The API this demo is about. `uniqueGroupIdentifier={false}` pins the system default,
  // whatever `Keyboard.configure` sets; a `groupIdentifier` wins over it.
  <K.GroupIdentifierProvider
    groupIdentifier={mode === 'named' ? region.id : undefined}
    uniqueGroupIdentifier={mode === 'unique'}
  >
    <View
      accessibilityRole={region.role}
      accessibilityLabel={region.name}
      collapsable={false}
      style={[
        styles.region,
        perRegion ? styles.regionStop : styles.regionLoose,
        perRegion && active && styles.regionActive,
      ]}
    >
      <View style={styles.regionHead}>
        <Text style={styles.regionName}>{region.name}</Text>
        <Text style={styles.regionId}>
          {mode === 'named'
            ? `"${region.id}"`
            : mode === 'unique'
            ? 'id per view'
            : 'no id'}
        </Text>
      </View>

      <View style={styles.controls}>
        {region.controls.map((control, c) => {
          const on = control.isOn(editor);
          const stop = flatIndex(r, c);
          return (
            <View key={control.key} style={styles.slot}>
              <Tile
                accessibilityRole={control.role}
                accessibilityLabel={control.label}
                accessibilityState={{ checked: on }}
                kind={on ? 'target' : 'default'}
                contentStyle={styles.tile}
                onPress={() => onPress(control)}
                onFocusChange={onFocusChange(r, c)}
              >
                {({ focused }) => (
                  <>
                    <Text
                      style={[
                        tileTextStyle('default', { focused }),
                        control.glyphStyle,
                      ]}
                    >
                      {control.glyph}
                    </Text>
                    {/* "On" mark, kept in layout so toggling never shifts the tile. */}
                    <View
                      style={[
                        styles.onMark,
                        focused && styles.onMarkFocused,
                        !on && styles.hidden,
                      ]}
                    />
                  </>
                )}
              </Tile>
              {perView ? (
                <StopBadge n={stop} current={currentStop === stop} />
              ) : null}
            </View>
          );
        })}
      </View>

      {perRegion ? (
        <StopBadge
          n={r}
          current={currentStop === r}
          style={styles.regionBadge}
        />
      ) : null}
    </View>
  </K.GroupIdentifierProvider>
);

/** Tab stop number on the corner of a tile or region. Decorative: the strip above has the text. */
const StopBadge = ({
  n,
  current,
  style,
}: {
  n: number;
  current: boolean;
  style?: StyleProp<ViewStyle>;
}) => (
  <View
    pointerEvents="none"
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
    style={[styles.tileBadge, style]}
  >
    <Badge value={n + 1} tone={current ? 'accent' : 'light'} />
  </View>
);

// --- Preview -----------------------------------------------------------------------------------

const Preview = ({ editor }: { editor: Editor }) => {
  const size = FONT_SIZE[editor.size];
  return (
    <View style={styles.paper}>
      <Text
        style={[
          styles.paperText,
          { fontSize: size, lineHeight: Math.round(size * 1.35) },
          { textAlign: editor.align },
          editor.bold && styles.paperBold,
          editor.italic && styles.paperItalic,
          editor.underline && styles.paperUnderline,
        ]}
      >
        The quick brown fox jumps over the lazy dog.
      </Text>
    </View>
  );
};

// --- Keys --------------------------------------------------------------------------------------

const KEY_ROWS: { caps: string[]; spoken: string; text: string }[] = [
  {
    caps: ['Tab', '⇧ Tab'],
    spoken: 'Tab, Shift Tab',
    text: HAS_GROUPS ? 'Next / previous group' : 'Next / previous view',
  },
  ...(HAS_GROUPS
    ? [
        {
          caps: ['Ctrl Tab', 'Ctrl ⇧ Tab'],
          spoken: 'Control Tab, Control Shift Tab',
          text: 'Next / previous view inside a group',
        },
      ]
    : []),
];

const Keys = () => (
  <Section title="Keys" label>
    {KEY_ROWS.map((row) => (
      <View
        key={row.spoken}
        accessible
        accessibilityLabel={`${row.spoken}: ${row.text}`}
        style={styles.keyRow}
      >
        <View style={styles.caps}>
          {row.caps.map((cap) => (
            <View key={cap} style={styles.keycap}>
              <Text style={styles.keycapText}>{cap}</Text>
            </View>
          ))}
        </View>
        <UIText variant="caption" tone="secondary" style={styles.keyText}>
          {row.text}
        </UIText>
      </View>
    ))}
  </Section>
);

const BADGE_OFFSET = -8;

const styles = StyleSheet.create({
  bold: { fontWeight: '700', color: colors.text.primary },
  code: {
    fontFamily: fontFamily.mono,
    fontWeight: '700',
    color: colors.text.accent,
    fontSize: 13,
  },

  picker: { gap: space.sm },

  stops: { flexDirection: 'row', gap: space.xs },
  stop: {
    flex: 1,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.xs,
    borderRadius: radius.sm,
    borderWidth: 2,
    borderColor: colors.surface.subtle,
    backgroundColor: colors.surface.subtle,
  },
  stopCurrent: {
    borderColor: palette.ink,
    backgroundColor: palette.azure,
  },
  stopUnknown: {
    borderStyle: 'dashed',
    borderColor: colors.border.strong,
    backgroundColor: 'transparent',
  },
  stopText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.text.primary,
  },
  stopTextCurrent: { color: colors.text.onAccent },

  stage: { gap: space.lg },

  region: {
    gap: space.sm,
    padding: space.sm + 2,
    borderRadius: radius.md + 2,
    borderWidth: 2,
  },
  regionStop: { borderColor: colors.border.onStage },
  regionLoose: {
    borderStyle: 'dashed',
    borderColor: colors.border.onStageSubtle,
  },
  regionActive: {
    borderColor: colors.state.accent,
    backgroundColor: 'rgba(7,7,7,0.18)',
  },
  regionHead: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingRight: space.lg,
  },
  regionName: { ...typography.label, color: colors.text.onStage },
  regionId: {
    ...typography.caption,
    fontFamily: fontFamily.mono,
    color: colors.text.onStageMuted,
  },
  regionBadge: { top: -10, right: -10 },

  controls: { flexDirection: 'row', gap: space.sm + 2 },
  slot: { flex: 1 },
  tile: { minHeight: 52 },
  tileBadge: { position: 'absolute', top: BADGE_OFFSET, right: BADGE_OFFSET },
  onMark: {
    width: 16,
    height: 3,
    marginTop: space.xs,
    borderRadius: 2,
    backgroundColor: colors.state.accent,
  },
  onMarkFocused: { backgroundColor: palette.ink },
  hidden: { opacity: 0 },

  paper: {
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface.card,
  },
  paperText: { color: colors.text.primary },
  paperBold: { fontWeight: '700' },
  paperItalic: { fontStyle: 'italic' },
  paperUnderline: { textDecorationLine: 'underline' },

  keyRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  caps: { flexDirection: 'row', gap: space.xs, width: 150 },
  keycap: {
    paddingHorizontal: space.sm - 2,
    paddingVertical: space.xxs,
    borderRadius: 6,
    borderWidth: 1.5,
    borderBottomWidth: 3,
    borderColor: colors.border.strong,
    backgroundColor: colors.surface.card,
  },
  keycapText: {
    fontFamily: fontFamily.mono,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    color: colors.text.primary,
  },
  keyText: { flex: 1 },
});
