import type { ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { NavFooter } from '../../ui';

/** Ordered list of the demo screens, shared by the Prev/Next footer. */
export const DEMO_ORDER: { name: string; title: string }[] = [
  { name: 'KeyboardPressableShowcase', title: 'Pressable Focus' },
  { name: 'NativeFocusStyle', title: 'Focus Styling' },
  { name: 'ProgrammaticFocus', title: 'Programmatic Focus' },
  { name: 'KeyboardInput', title: 'TextInput' },
  { name: 'FocusOrderAnimated', title: 'Focus Order' },
  { name: 'FocusGuideDemo', title: 'Focus Guide' },
  { name: 'KeyboardGroupingDemo', title: 'Focus Groups' },
];

type Step = (typeof DEMO_ORDER)[number];

const DemoFooter = ({ prev, next }: { prev?: Step; next?: Step }) => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<any>>();

  return (
    <NavFooter
      groupIdentifier="demo-nav-footer"
      bottomInset={insets.bottom}
      prev={
        prev && {
          label: prev.title,
          onPress: () => navigation.replace(prev.name),
        }
      }
      next={
        next && {
          label: next.title,
          onPress: () => navigation.replace(next.name),
        }
      }
    />
  );
};

/** Wraps a demo screen, adding a Prev/Next footer based on {@link DEMO_ORDER}. */
export function withDemoNav<P extends object>(
  Screen: ComponentType<P>,
  name: string
): ComponentType<P> {
  const index = DEMO_ORDER.findIndex((d) => d.name === name);
  const prev = index > 0 ? DEMO_ORDER[index - 1] : undefined;
  const next =
    index >= 0 && index < DEMO_ORDER.length - 1
      ? DEMO_ORDER[index + 1]
      : undefined;

  return function DemoNavWrapper(props: P) {
    return (
      <View style={styles.flex}>
        <View style={styles.flex}>
          <Screen {...props} />
        </View>
        <DemoFooter prev={prev} next={next} />
      </View>
    );
  };
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
});
