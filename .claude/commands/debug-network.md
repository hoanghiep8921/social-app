---
description: "Debug network connectivity between the React Native app and backend server. Diagnoses common issues like wrong IP, CORS, timeout."
---

# Debug Network: $ARGUMENTS

## Step 1: Check Backend

1. Is the backend running? Check port 3001: `lsof -i :3001`
2. Can we reach it locally? `curl -s http://localhost:3001/api/todos`
3. What's the machine's local IP? `ifconfig | grep "inet " | grep -v 127.0.0.1`

## Step 2: Check Frontend Config

1. Read `frontend/src/services/api.js` — what's the `API_BASE` URL?
2. Compare the IP in `API_BASE` with the machine's actual local IP.
3. If they don't match, this is the problem. Fix the IP.

## Step 3: Common Issues Checklist

- **Wrong IP**: The API_BASE IP must match the machine's WiFi IP (not localhost/127.0.0.1 for physical devices)
- **Port not exposed**: Backend must listen on `0.0.0.0` (not just `localhost`) for device access
- **CORS**: Check if `cors()` middleware is configured in backend
- **Firewall**: macOS firewall may block incoming connections
- **Timeout**: Default axios timeout may be too short on slow networks
- **Android cleartext**: Android requires `android:usesCleartextTraffic="true"` for HTTP (non-HTTPS)
- **iOS ATS**: iOS App Transport Security may block HTTP connections

## Step 4: Fix & Verify

1. Apply fixes for any issues found.
2. Test with curl from the machine: `curl http://{LOCAL_IP}:3001/api/todos`
3. Report what was wrong and what was fixed.
