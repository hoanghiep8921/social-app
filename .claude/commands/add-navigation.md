---
description: "Add or modify React Navigation structure. Pass navigation type (e.g., 'tab', 'drawer', 'modal', 'nested-stack') or screen name to register."
---

# Navigation Setup: $ARGUMENTS

## Analyze Current Navigation

1. Search for navigation-related files: `NavigationContainer`, `createNativeStackNavigator`, `createBottomTabNavigator`, `createDrawerNavigator`.
2. Read the main App.js/App.tsx or navigation entry file.
3. List all currently registered screens and their hierarchy.

## Actions Based on Arguments

### If `$ARGUMENTS` is a navigation type:

- **tab** — Add `@react-navigation/bottom-tabs`, create a `BottomTabNavigator` with existing screens as tabs. Use appropriate icons.
- **drawer** — Add `@react-navigation/drawer`, create a `DrawerNavigator`. Install `react-native-gesture-handler` and `react-native-reanimated` if needed.
- **modal** — Add a modal stack group to existing stack navigator with `presentation: 'modal'`.
- **nested-stack** — Create a nested stack navigator inside an existing tab or drawer.

### If `$ARGUMENTS` is a screen name:

- Find the navigator where it should be registered.
- Add the screen import and `<Stack.Screen>` entry.
- Set up appropriate screen options (title, headerStyle, etc.).

## Implementation

1. Install any required packages with `cd frontend && npm install {package}`.
2. Create/modify navigator files.
3. Update App.js to use the new navigation structure.
4. Ensure all existing screens are still accessible.

## Verify

- List the final navigation tree structure.
- Report any screens that need to be connected.
