import { useState, type PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { K } from 'react-native-external-keyboard';
import {
  Screen,
  Section,
  Stage,
  StatusBanner,
  Tile,
  Toggle,
  UIText,
  space,
} from '../../ui';

type ItemProps = {
  id: string;
  onFocus: (id: string) => void;
  uniqueGroupIdentifier?: boolean;
  orderIndex?: number;
};

const Item = ({
  id,
  onFocus,
  uniqueGroupIdentifier,
  orderIndex,
}: ItemProps) => (
  <Tile
    title={id}
    tintType="none"
    accessibilityRole="button"
    accessibilityLabel={id}
    uniqueGroupIdentifier={uniqueGroupIdentifier}
    orderIndex={orderIndex}
    onFocus={() => onFocus(id)}
    style={styles.item}
  />
);

type RegionProps = PropsWithChildren<{
  title: string;
  /** The API that sets up the region, shown in monospace. */
  api?: string;
  hint?: string;
}>;

const Region = ({ title, api, hint, children }: RegionProps) => (
  <Section title={title}>
    {api ? (
      <UIText variant="code" tone="accent">
        {api}
      </UIText>
    ) : null}
    {hint ? (
      <UIText variant="caption" tone="secondary">
        {hint}
      </UIText>
    ) : null}
    {children}
  </Section>
);

const Row = ({
  prefix,
  onFocus,
  ...item
}: Omit<ItemProps, 'id'> & { prefix: string }) => (
  <Stage>
    <View style={styles.row}>
      {[1, 2, 3].map((n) => (
        <Item key={n} id={`${prefix}${n}`} onFocus={onFocus} {...item} />
      ))}
    </View>
  </Stage>
);

/**
 * iOS keyboard focus groups: Tab / Shift+Tab move between groups, Ctrl+Tab / Ctrl+Shift+Tab
 * inside one. Android has no focus groups, so every region behaves the same there.
 */
export const KeyboardGroupingScreen = () => {
  const [focused, setFocused] = useState<string | null>(null);
  const [unique, setUnique] = useState(false);
  const [orderUnique, setOrderUnique] = useState(false);

  return (
    <Screen description="iOS: Tab / Shift+Tab move between focus groups, Ctrl+Tab / Ctrl+Shift+Tab move inside one. Connect a keyboard (or turn on Full Keyboard Access) and compare the regions. Android has no focus groups.">
      <StatusBanner message={`Focused: ${focused ?? '—'}`} active={!!focused} />

      <Region
        title="Default"
        api="no group id"
        hint="No id is generated, so iOS applies its own grouping."
      >
        <Row prefix="D" onFocus={setFocused} />
      </Region>

      <Region
        title="Named group"
        api='K.GroupIdentifierProvider groupIdentifier="grouping-toolbar"'
        hint="One Tab stop for the row; Ctrl+Tab moves between T1–T3."
      >
        <K.GroupIdentifierProvider groupIdentifier="grouping-toolbar">
          <Row prefix="T" onFocus={setFocused} />
        </K.GroupIdentifierProvider>
      </Region>

      <Region
        title="Unique"
        api="K.GroupIdentifierProvider uniqueGroupIdentifier"
        hint="Every view is its own group, so Tab stops at U1, U2 and U3 (the pre-0.14 behavior)."
      >
        <K.GroupIdentifierProvider uniqueGroupIdentifier>
          <Row prefix="U" onFocus={setFocused} />
        </K.GroupIdentifierProvider>
      </Region>

      <Region title="Per view" api="uniqueGroupIdentifier on each view">
        <Toggle
          label="uniqueGroupIdentifier"
          value={unique}
          onValueChange={setUnique}
          style={styles.toggle}
        />
        <Row prefix="V" onFocus={setFocused} uniqueGroupIdentifier={unique} />
      </Region>

      <Region
        title="Order"
        api="orderIndex (O3 → O2 → O1)"
        hint="The index order runs right to left. Unique ids off: Ctrl+Tab follows it and Tab moves on to the next group. Unique ids on: plain Tab follows it."
      >
        <Toggle
          label="uniqueGroupIdentifier"
          value={orderUnique}
          onValueChange={setOrderUnique}
          style={styles.toggle}
        />
        <K.GroupIdentifierProvider uniqueGroupIdentifier={orderUnique}>
          <K.Order groupId="grouping-order">
            <Stage>
              <View style={styles.row}>
                {[1, 2, 3].map((n) => (
                  <Item
                    key={n}
                    id={`O${n}`}
                    orderIndex={3 - n}
                    onFocus={setFocused}
                  />
                ))}
              </View>
            </Stage>
          </K.Order>
        </K.GroupIdentifierProvider>
      </Region>
    </Screen>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm + 2 },
  item: { flex: 1 },
  toggle: { alignSelf: 'flex-start' },
});
