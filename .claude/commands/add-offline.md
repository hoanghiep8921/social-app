---
description: "Add offline support for Guardian for Elderly demo. Cache data locally with AsyncStorage, sync with Supabase when online."
---

# Add Offline Support: $ARGUMENTS

## Step 1: Install
```bash
cd frontend && npm install @react-native-async-storage/async-storage @react-native-community/netinfo
```

## Step 2: Offline Cache
Create `frontend/src/shared/services/offlineCache.ts`:
- Cache Supabase query results in AsyncStorage
- TanStack Query `persistQueryClient` with AsyncStorage adapter
- Auto-serve cached data when offline

## Step 3: Network Status
Create `frontend/src/shared/hooks/useNetworkStatus.ts`:
- Monitor with NetInfo
- Show "Ngoại tuyến" banner (Vietnamese, large font, clear styling)
- Queue risk events when offline → sync on reconnect

## Step 4: UI (Elderly-friendly)
- `OfflineBanner.tsx` — Large, warm-colored banner "Đang ngoại tuyến"
- Subtle indicator on cached data: "Dữ liệu được lưu cục bộ"
- Smooth animation for banner show/hide

Keep it simple — this is a demo app, basic offline cache is sufficient.
