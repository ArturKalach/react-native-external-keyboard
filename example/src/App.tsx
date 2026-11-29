import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Home } from './screens/Home/Home';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  NavigationContainer,
  type NavigationProp,
} from '@react-navigation/native';
import {
  FocusOrderScreen,
  FocusOrderExampleScreen,
  DPadOrderScreen,
  LinkOrderScreen,
  MixedOrderScreen,
  MixedDPadScreen,
  MixedPositionOrderScreen,
  OrderRandomizerScreen,
  LinkRandomizerScreen,
  MixedRandomizerScreen,
  MixedPositionRandomizerScreen,
  MazeExampleScreen,
} from './components/FocusOrderExample/FocusOrderScreen';
import { PressableTest } from './components/Pressables/PressableTest';
import { KeyboardPressableScreen } from './components/Pressables/KeyboardPressableScreen';
import { ListsTest } from './components/Lists/ListsText';
import { ComponentsPlayground } from './components/BaseKeyboardView/ComponentsPlayground';
import { FocusLockExample } from './components/FocusLockExample/FocusLockExample';
import { NativeFocusStyleScreen } from './components/NativeFocusStyle/NativeFocusStyleScreen';
import { ProgrammaticFocusScreen } from './components/ProgrammaticFocus/ProgrammaticFocusScreen';
import { FocusOrderAnimatedScreen } from './components/FocusOrderAnimated/FocusOrderAnimatedScreen';
import { KeyboardPressableShowcaseScreen } from './components/KeyboardPressableShowcase/KeyboardPressableShowcaseScreen';
import { KeyboardInputScreen } from './components/KeyboardInputFocusType/KeyboardInputScreen';
import { KeyboardInputLegacyScreen } from './components/KeyboardInputFocusType/KeyboardInputLegacyScreen';
import { OrderMaze } from './components/OrderMaze/OrderMaze';
import { withDemoNav } from './components/DemoNav/DemoNav';
import { FocusSandbox } from './components/FocusSandbox/FocusSandbox';
import { FocusGuideScreen } from './components/FocusGuide/FocusGuideScreen';
import { FocusGuideDemoScreen } from './components/FocusGuide/FocusGuideDemoScreen';
import { KeyboardGroupingScreen } from './components/KeyboardGrouping/KeyboardGroupingScreen';
import { KeyboardGroupingDemoScreen } from './components/KeyboardGrouping/KeyboardGroupingDemoScreen';
import { Badge, Divider, ListRow, Section, colors, radius, space } from './ui';

type NavItem = {
  name: string;
  title: string;
  description: string;
  /** Previous design of a demo, listed next to it and left out of the demo numbering. */
  legacy?: boolean;
};

type NavGroup = {
  group: string;
  items: NavItem[];
};

const NAV_GROUPS: NavGroup[] = [
  {
    group: 'Demos',
    items: [
      {
        name: 'KeyboardPressableShowcase',
        title: 'Pressable Focus',
        description: 'Focus × press across render modes',
      },
      {
        name: 'NativeFocusStyle',
        title: 'Focus Styling',
        description: 'Native halo, tint & custom ring',
      },
      {
        name: 'ProgrammaticFocus',
        title: 'Programmatic Focus',
        description: 'Jump focus imperatively with ref.focus()',
      },
      {
        name: 'KeyboardInput',
        title: 'TextInput',
        description: 'focusType — navigate, then edit',
      },
      {
        name: 'KeyboardInputLegacy',
        title: 'TextInput (legacy)',
        description: 'Previous design of the focusType demo',
        legacy: true,
      },
      {
        name: 'FocusOrderAnimated',
        title: 'Focus Order',
        description: 'Custom Tab order traced along a spiral',
      },
      {
        name: 'FocusGuideDemo',
        title: 'Focus Guide',
        description: 'Redirect keyboard focus to a chosen view',
      },
      {
        name: 'KeyboardGroupingDemo',
        title: 'Focus Groups',
        description: 'Tab between groups, Ctrl+Tab inside one',
      },
    ],
  },
  {
    group: 'Tests',
    items: [
      {
        name: 'Details',
        title: 'Components',
        description: 'Buttons, inputs, modals & key tracker',
      },
      {
        name: 'FocusOrder',
        title: 'Focus Order',
        description: 'Custom keyboard navigation ordering',
      },
      {
        name: 'FocusLock',
        title: 'Focus Lock',
        description: 'Trap keyboard focus within a region',
      },
      {
        name: 'PressableTest',
        title: 'Pressables',
        description: 'Test pressable and touchable variants',
      },
      {
        name: 'KeyboardPressable',
        title: 'Keyboard Pressable',
        description: 'children, renderContent & renderFocusable',
      },
      {
        name: 'ListTest',
        title: 'Lists',
        description: 'Focusable scrollable list',
      },
      {
        name: 'ComponentsPlayground',
        title: 'Components Playground',
        description: 'Focus, key press, halo & lockFocus',
      },
      {
        name: 'FocusSandbox',
        title: 'Focus Sandbox',
        description: 'Tab order across nine content shapes',
      },
      {
        name: 'FocusGuide',
        title: 'Focus Guide Cases',
        description: 'Grid, stacked guides, long list, modes',
      },
      {
        name: 'KeyboardGrouping',
        title: 'Keyboard Grouping',
        description: 'iOS focus groups: Tab vs Ctrl+Tab',
      },
    ],
  },
];

function HomeScreen({ navigation }: { navigation: NavigationProp<any> }) {
  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        style={styles.scroll}
      >
        {NAV_GROUPS.map((group) => (
          <Section key={group.group} title={group.group} label>
            <View style={styles.sectionCard}>
              {group.items.map((item, index) => (
                <View key={item.name}>
                  <ListRow
                    title={item.title}
                    description={item.description}
                    onPress={() => navigation.navigate(item.name)}
                    leading={
                      group.group === 'Demos' && !item.legacy ? (
                        <Badge
                          value={
                            group.items
                              .slice(0, index + 1)
                              .filter((i) => !i.legacy).length
                          }
                          tone="active"
                          size="lg"
                          shape="square"
                        />
                      ) : (
                        <Badge
                          value={item.title.charAt(0)}
                          tone="dark"
                          size="lg"
                          shape="square"
                        />
                      )
                    }
                  />
                  {index < group.items.length - 1 && <Divider inset={64} />}
                </View>
              ))}
            </View>
          </Section>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

export function DetailsScreen() {
  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaView style={styles.container} edges={['bottom']}>
        <Home />
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

function MazeScreen() {
  return <OrderMaze />;
}

// Demo screens get a shared Prev/Next footer (order defined in DemoNav).
const KeyboardPressableShowcaseDemo = withDemoNav(
  KeyboardPressableShowcaseScreen,
  'KeyboardPressableShowcase'
);
const NativeFocusStyleDemo = withDemoNav(
  NativeFocusStyleScreen,
  'NativeFocusStyle'
);
const ProgrammaticFocusDemo = withDemoNav(
  ProgrammaticFocusScreen,
  'ProgrammaticFocus'
);
const KeyboardInputDemo = withDemoNav(KeyboardInputScreen, 'KeyboardInput');
const FocusOrderAnimatedDemo = withDemoNav(
  FocusOrderAnimatedScreen,
  'FocusOrderAnimated'
);
const FocusGuideDemo = withDemoNav(FocusGuideDemoScreen, 'FocusGuideDemo');
const KeyboardGroupingDemo = withDemoNav(
  KeyboardGroupingDemoScreen,
  'KeyboardGroupingDemo'
);

const Stack = createNativeStackNavigator();

export function App() {
  return (
    <GestureHandlerRootView style={styles.flex}>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen
            name="Details"
            component={DetailsScreen}
            options={{ title: 'Components' }}
          />
          <Stack.Screen
            name="FocusOrder"
            component={FocusOrderScreen}
            options={{ title: 'Focus Order' }}
          />
          <Stack.Screen
            name="FocusOrderExample"
            component={FocusOrderExampleScreen}
            options={{ title: 'Focus Order' }}
          />
          <Stack.Screen
            name="DPadOrderExample"
            component={DPadOrderScreen}
            options={{ title: 'DPad Order' }}
          />
          <Stack.Screen
            name="LinkOrderExample"
            component={LinkOrderScreen}
            options={{ title: 'Focus Link Order' }}
          />
          <Stack.Screen
            name="MixedOrderExample"
            component={MixedOrderScreen}
            options={{ title: 'Mixed Order' }}
          />
          <Stack.Screen
            name="MixedDPadExample"
            component={MixedDPadScreen}
            options={{ title: 'Mixed DPad' }}
          />
          <Stack.Screen
            name="MixedPositionOrderExample"
            component={MixedPositionOrderScreen}
            options={{ title: 'Mixed Position Order' }}
          />
          <Stack.Screen
            name="LinkRandomizerExample"
            component={LinkRandomizerScreen}
            options={{ title: 'Link Randomizer' }}
          />
          <Stack.Screen
            name="MixedRandomizerExample"
            component={MixedRandomizerScreen}
            options={{ title: 'Mixed Randomizer' }}
          />
          <Stack.Screen
            name="MixedPositionRandomizerExample"
            component={MixedPositionRandomizerScreen}
            options={{ title: 'Mixed Position Randomizer' }}
          />
          <Stack.Screen
            name="OrderRandomizerExample"
            component={OrderRandomizerScreen}
            options={{ title: 'Order Randomizer' }}
          />
          <Stack.Screen
            name="MazeExample"
            component={MazeExampleScreen}
            options={{ title: 'Maze' }}
          />
          <Stack.Screen name="PressableTest" component={PressableTest} />
          <Stack.Screen
            name="KeyboardPressable"
            component={KeyboardPressableScreen}
            options={{ title: 'Keyboard Pressable' }}
          />
          <Stack.Screen name="ListTest" component={ListsTest} />
          <Stack.Screen
            name="ComponentsPlayground"
            component={ComponentsPlayground}
            options={{ title: 'Components Playground' }}
          />
          <Stack.Screen
            name="FocusSandbox"
            component={FocusSandbox}
            options={{ title: 'Focus Sandbox' }}
          />
          <Stack.Screen
            name="FocusGuide"
            component={FocusGuideScreen}
            options={{ title: 'Focus Guide Cases' }}
          />
          <Stack.Screen
            name="KeyboardGrouping"
            component={KeyboardGroupingScreen}
            options={{ title: 'Keyboard Grouping' }}
          />
          <Stack.Screen name="FocusLock" component={FocusLockExample} />
          <Stack.Screen
            name="NativeFocusStyle"
            component={NativeFocusStyleDemo}
            options={{ title: 'Native Focus Styling' }}
          />
          <Stack.Screen
            name="ProgrammaticFocus"
            component={ProgrammaticFocusDemo}
            options={{ title: 'Programmatic Focus' }}
          />
          <Stack.Screen
            name="FocusOrderAnimated"
            component={FocusOrderAnimatedDemo}
            options={{ title: 'Focus Order' }}
          />
          <Stack.Screen
            name="FocusGuideDemo"
            component={FocusGuideDemo}
            options={{ title: 'Focus Guide' }}
          />
          <Stack.Screen
            name="KeyboardGroupingDemo"
            component={KeyboardGroupingDemo}
            options={{ title: 'Focus Groups' }}
          />
          <Stack.Screen
            name="KeyboardPressableShowcase"
            component={KeyboardPressableShowcaseDemo}
            options={{ title: 'Keyboard Pressable' }}
          />
          <Stack.Screen
            name="KeyboardInput"
            component={KeyboardInputDemo}
            options={{ title: 'Keyboard Input' }}
          />
          <Stack.Screen
            name="KeyboardInputLegacy"
            component={KeyboardInputLegacyScreen}
            options={{ title: 'Keyboard Input (legacy)' }}
          />
          <Stack.Screen name="Maze" component={MazeScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: { flex: 1, backgroundColor: colors.surface.subtle },
  scroll: { flex: 1, backgroundColor: colors.surface.subtle },
  scrollContent: { padding: space.lg, gap: space.xl },
  container: { flex: 1, backgroundColor: colors.surface.subtle },
  sectionCard: {
    backgroundColor: colors.surface.card,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
});
