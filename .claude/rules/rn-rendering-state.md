---
description: React Native rendering safety and state management rules. Apply when writing JSX, managing component state, or handling conditional rendering.
globs: ["frontend/**/*.tsx", "frontend/**/*.ts", "frontend/**/*.jsx", "frontend/**/*.js"]
---

# Rendering Safety (MEDIUM)

## Wrap strings in Text components
Bare strings outside `<Text>` crash the app on native.

```tsx
// Bad - CRASHES on native
<View>{showLabel && "Hello"}</View>

// Good
<View>{showLabel && <Text>Hello</Text>}</View>
```

## Never use && with potentially falsy values
`0 && <Component />` renders "0" as text on screen. Use ternary or Boolean().

```tsx
// Bad - renders "0" if count is 0
{count && <Badge count={count} />}

// Good
{count > 0 ? <Badge count={count} /> : null}
{Boolean(count) && <Badge count={count} />}
```

## Never track scroll position in useState
`useState` triggers re-render on every scroll frame. Use `useSharedValue` from Reanimated.

```tsx
// Bad - 60 re-renders per second
const [scrollY, setScrollY] = useState(0)

// Good
const scrollY = useSharedValue(0)
const scrollHandler = useAnimatedScrollHandler({
  onScroll: (e) => { scrollY.value = e.contentOffset.y }
})
```

# State Management (MEDIUM)

## Minimize state subscriptions
Only subscribe to the specific state slices you need. Avoid subscribing to entire store.

## Use dispatch updaters for derived state
When new state depends on current state, use the updater form.

```tsx
// Bad - stale closure risk
setCount(count + 1)

// Good
setCount(prev => prev + 1)
```

## Show fallback on first render
Use fallback/placeholder state instead of null initial state to avoid layout jumps.

## State must represent ground truth
Store the source of truth, derive everything else. Don't store computed values in state.

```tsx
// Bad - storing derived data
const [items, setItems] = useState([])
const [filteredItems, setFilteredItems] = useState([])

// Good - derive from source
const [items, setItems] = useState([])
const [filter, setFilter] = useState('')
const filteredItems = useMemo(() => items.filter(i => i.name.includes(filter)), [items, filter])
```

# React Compiler Compatibility

## Destructure functions early in render
The React Compiler optimizes better when functions are destructured at the top of the component.

## Use .get() and .set() for Reanimated shared values
React Compiler may incorrectly memoize `.value` access. Use `.get()` and `.set()` methods instead.
