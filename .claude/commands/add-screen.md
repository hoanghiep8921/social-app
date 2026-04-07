Create a new React Native screen in the frontend.

Arguments: $ARGUMENTS (screen name, e.g. "ProfileScreen" or "SettingsScreen")

Steps:
1. Parse the screen name from arguments. If no name given, ask for one.
2. Create the screen file at `frontend/src/screens/{ScreenName}.js` following the same pattern as existing screens (HomeScreen.js).
3. Use React Native components: View, Text, StyleSheet, SafeAreaView.
4. Include proper navigation setup (useNavigation hook if needed).
5. Register the screen in the navigation stack if a navigator file exists, otherwise instruct the user where to add it.
6. Report what was created and what the user needs to do next.
