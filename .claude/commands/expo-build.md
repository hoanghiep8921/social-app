---
description: "Configure and create Expo builds. Pass target: 'dev-client', 'preview', 'production', or 'config-only'."
---

# Expo Build: $ARGUMENTS

## Parse Target

- **config-only** — Just set up `eas.json` and `app.json` without building
- **dev-client** — Development build with custom native modules
- **preview** — Internal testing build (APK for Android, Ad Hoc for iOS)
- **production** — Store-ready build

## Step 1: Check Prerequisites

1. Verify `eas-cli` is installed: `npx eas --version` (if not: `npm install -g eas-cli`)
2. Check `frontend/app.json` has required fields: `name`, `slug`, `version`, `ios.bundleIdentifier`, `android.package`
3. Check if `frontend/eas.json` exists

## Step 2: Configure

Create/update `frontend/eas.json`:
```json
{
  "cli": { "version": ">= 3.0.0" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" }
    },
    "production": {}
  }
}
```

Update `frontend/app.json` with any missing required fields.

## Step 3: Build (if not config-only)

Report the command to run (user should run it themselves as it requires EAS login):

- Dev client: `cd frontend && eas build --profile development --platform {ios|android}`
- Preview: `cd frontend && eas build --profile preview --platform {ios|android}`
- Production: `cd frontend && eas build --profile production --platform {ios|android}`

## Output

Report configuration status and the exact build command to run.
