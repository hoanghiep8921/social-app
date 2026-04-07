---
description: React Native animation best practices with Reanimated. Apply when implementing animations, gestures, or transitions.
globs: ["frontend/**/*.tsx", "frontend/**/*.ts", "frontend/**/*.jsx", "frontend/**/*.js"]
---

# Animation (HIGH)

## Animate only transform and opacity (GPU properties)
Only `transform` and `opacity` run on the GPU. Animating `width`, `height`, `margin`, `padding`, `top`, `left` triggers layout recalculation on the JS thread.

```tsx
// Bad - triggers layout recalculation
useAnimatedStyle(() => ({
  height: withTiming(expanded ? 200 : 0),
  marginTop: withTiming(expanded ? 20 : 0),
}))

// Good - GPU only
useAnimatedStyle(() => ({
  transform: [{ scaleY: withTiming(expanded ? 1 : 0) }],
  opacity: withTiming(expanded ? 1 : 0),
}))
```

## Prefer useDerivedValue over useAnimatedReaction
`useDerivedValue` is declarative and more efficient for computed animations.

```tsx
// Bad
useAnimatedReaction(
  () => scrollY.value,
  (val) => { headerOpacity.value = interpolate(val, [0, 100], [1, 0]) }
)

// Good
const headerOpacity = useDerivedValue(() =>
  interpolate(scrollY.value, [0, 100], [1, 0])
)
```

## Use GestureDetector for animated press states
Use `Gesture.Tap` from `react-native-gesture-handler` instead of `Pressable` when combining press with Reanimated animations — avoids bridge roundtrips.
