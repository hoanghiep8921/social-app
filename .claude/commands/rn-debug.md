---
description: "Debug React Native / Expo issues. Pass error message or symptom (e.g., 'red screen', 'metro crash', 'build failed')."
---

# React Native Debug: $ARGUMENTS

## Step 1: Identify Issue Type

Parse `$ARGUMENTS` to categorize:

### Metro Bundler Issues
- Check if Metro is running: `lsof -i :8081`
- Clear Metro cache: `cd frontend && npx expo start --clear`
- Check for circular imports or syntax errors in source files

### Build / Compilation Errors
- Read the full error output
- Check `frontend/package.json` for dependency version conflicts
- Verify Expo SDK compatibility: `npx expo-doctor`
- For iOS: check `frontend/ios/Podfile.lock` issues → `cd frontend/ios && pod install`
- For Android: check Gradle issues → `cd frontend/android && ./gradlew clean`

### Runtime Crashes (Red Screen)
- Parse the error message and stack trace from `$ARGUMENTS`
- Search codebase for the file/line mentioned in the stack trace
- Common causes: undefined is not an object, null reference, missing navigation params

### Rendering Issues
- Check for missing key props in FlatList/map
- Look for incorrect flex layout
- Verify SafeAreaView usage
- Check Platform-specific code (Platform.OS)

### Dependency Issues
- `cd frontend && npm ls --depth=0` to check installed versions
- Look for peer dependency warnings
- Check native module linking

## Step 2: Diagnose

1. Search the codebase for patterns related to the error.
2. Read the relevant files.
3. Identify the root cause.

## Step 3: Fix & Verify

1. Apply the fix.
2. Suggest how to verify (restart Metro, rebuild, etc.).
3. If the fix requires clearing caches:
   ```bash
   cd frontend && rm -rf node_modules/.cache
   cd frontend && npx expo start --clear
   ```
