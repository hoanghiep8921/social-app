---
description: "Analyze performance of Guardian for Elderly — React Native app and backend microservices. Identifies common performance issues and suggests fixes."
---

# Performance Check: $ARGUMENTS

## Frontend Performance (React Native)

Read all screen and component files, then check for:

### Re-render Issues (ref: `.claude/rules/rn-rendering-state.md`)
- Components missing `React.memo()` for expensive renders
- Inline functions/objects in JSX props (new reference each render)
- Missing `useCallback`/`useMemo` for expensive computations
- State updates causing unnecessary tree re-renders
- Scroll position tracked in useState (should use useSharedValue)

### List Performance (ref: `.claude/rules/rn-list-performance.md`)
- Using FlatList instead of FlashList for large lists
- Missing `keyExtractor` / `estimatedItemSize`
- `renderItem` defined inline
- Inline style objects in list items
- Full-resolution images in lists

### Animation Performance (ref: `.claude/rules/rn-animation.md`)
- Animating layout properties (width, height, margin) instead of transform/opacity
- Using useAnimatedReaction instead of useDerivedValue
- Using Pressable instead of GestureDetector for animated press states

### Elderly UX Performance
- First Contentful Paint > 1s (target < 1s)
- Full data render > 3s (target < 2-3s)
- Skeleton not showing immediately
- TFLite inference > 100ms (target < 100ms)

### Bundle Size
- Large unused dependencies
- Full library imports vs tree-shakeable

## Backend Performance (Microservices)

### Database
- Missing indexes on frequently queried columns
- N+1 query patterns (Prisma/Mongoose)
- No pagination on list endpoints
- Over-fetching (SELECT * equivalent)

### Kafka & Queues
- Consumer lag growing
- Missing dead letter queue handling
- Blocking operations in consumer handlers
- Missing batch processing

### API Performance
- POST /guardian/events P95 > 400ms (target < 400ms)
- FCM delivery > 5s (target < 5s)
- Missing response caching (Redis)
- Missing circuit breaker for external APIs (Gemini/Claude)
- Synchronous operations blocking event loop

### Memory & Resources
- Unbounded collections
- Missing connection pooling
- Resource leaks (file handles, DB connections)

## Report

```markdown
## Performance Report — Guardian for Elderly

### Critical (fix now)
- [issue + file + fix + performance target]

### Recommended (fix soon)
- [issue + file + fix]

### Nice-to-have
- [optimization + expected benefit]

### Performance Targets Status
| Metric | Target | Current | Status |
|--------|--------|---------|--------|
| Cold start | < 2s | ? | |
| SMS detection | < 2s | ? | |
| TFLite inference | < 100ms | ? | |
| POST /guardian/events P95 | < 400ms | ? | |
| FCM delivery P95 | < 5s | ? | |
| Memory | < 80MB | ? | |
| Battery (Guardian) | < 3%/hr | ? | |
```
