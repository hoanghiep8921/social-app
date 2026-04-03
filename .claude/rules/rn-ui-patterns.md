---
description: React Native UI patterns and component best practices. Apply when building screens, components, or UI elements.
globs: ["frontend/**/*.tsx", "frontend/**/*.ts", "frontend/**/*.jsx", "frontend/**/*.js"]
---

# UI Patterns (HIGH)

## Use expo-image for all images
`expo-image` handles caching, placeholders, transitions, and blurhash. Never use React Native's `Image`.

```tsx
// Bad
import { Image } from 'react-native'

// Good
import { Image } from 'expo-image'
<Image source={{ uri }} placeholder={{ blurhash }} transition={200} />
```

## Use Pressable instead of TouchableOpacity
`TouchableOpacity` is legacy. `Pressable` supports hover, focus, and custom feedback.

```tsx
// Bad
<TouchableOpacity onPress={onPress}>

// Good
<Pressable onPress={onPress} style={({ pressed }) => [styles.btn, pressed && styles.pressed]}>
```

## Handle safe areas in ScrollViews
Use `contentInsetAdjustmentBehavior="automatic"` instead of wrapping in `SafeAreaView`.

```tsx
<ScrollView contentInsetAdjustmentBehavior="automatic">
  {/* content */}
</ScrollView>
```

## Use native modals over JS-based bottom sheets
Prefer `react-native-screens` modal or native modal presentation over JS-based bottom sheet libraries when possible.

## Use native context menus
Use `zeego` or `@react-native-menu/menu` for dropdown/context menus instead of custom JS popover components.

## Use onLayout for measuring views
Never use `measure()` or `measureInWindow()` — use `onLayout` callback instead.

```tsx
// Bad
ref.current?.measure((x, y, w, h) => { ... })

// Good
<View onLayout={(e) => setSize(e.nativeEvent.layout)} />
```

## Use StyleSheet.create or NativeWind
Always use `StyleSheet.create` for static styles. Consider NativeWind (Tailwind for RN) for utility-first styling.

## Use native navigators
Use `@react-navigation/native-stack` (not `@react-navigation/stack`) and `react-native-screens` for native transitions and memory efficiency.
