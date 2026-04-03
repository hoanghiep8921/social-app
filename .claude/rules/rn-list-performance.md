---
description: React Native list performance optimization rules. Apply when working with FlatList, FlashList, SectionList, or any scrollable list component.
globs: ["frontend/**/*.tsx", "frontend/**/*.ts", "frontend/**/*.jsx", "frontend/**/*.js"]
---

# List Performance (CRITICAL)

## Use FlashList for large lists
Replace FlatList/SectionList with `@shopify/flash-list` for lists with many items. FlashList recycles views instead of creating new ones.

```tsx
// Bad
import { FlatList } from 'react-native'

// Good
import { FlashList } from '@shopify/flash-list'
<FlashList data={items} renderItem={renderItem} estimatedItemSize={80} />
```

## Memoize list item components
Wrap list item components with `React.memo()` and pass primitives instead of objects.

```tsx
// Bad - item re-renders every time parent re-renders
const Item = ({ item }) => <Text>{item.title}</Text>

// Good - only re-renders when props change
const Item = React.memo(({ title, id }) => <Text>{title}</Text>)
const renderItem = ({ item }) => <Item title={item.title} id={item.id} />
```

## Stabilize callback references
Hoist callbacks to root level or use `useCallback` — never define functions inline in `renderItem`.

```tsx
// Bad - new function reference every render
renderItem={({ item }) => <Item onPress={() => handlePress(item.id)} />}

// Good
const handlePress = useCallback((id: string) => { /* ... */ }, [])
```

## Avoid inline style objects
Inline objects `{{ margin: 10 }}` create new references every render, breaking memoization.

```tsx
// Bad
<View style={{ padding: 10 }} />

// Good
const styles = StyleSheet.create({ container: { padding: 10 } })
<View style={styles.container} />
```

## Use compressed images in lists
Use `expo-image` with proper sizing. Never load full-resolution images in list items.

## Keep list items lightweight
Move expensive computations outside list items. Use `useDerivedValue` or pre-compute in the data layer.

## Use item types for heterogeneous lists
When mixing different item layouts, provide `getItemType` to help the virtualizer recycle views correctly.
