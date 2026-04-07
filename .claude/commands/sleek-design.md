Design mobile app screens using Sleek API. Pass a description of what to design (e.g., 'sleek-design a social media app with feed, profile, and chat screens').

Requires: SLEEK_API_KEY environment variable.

## Overview

[sleek.design](https://sleek.design) is an AI-powered mobile app design tool. Interact via REST API at `/api/v1/*` to create projects, describe what you want built in plain language, and get back rendered screens.

**Base URL**: `https://sleek.design`
**Auth**: `Authorization: Bearer $SLEEK_API_KEY` on every `/api/v1/*` request
**Content-Type**: `application/json`

## Workflow

### 1. Create a Project
```http
POST /api/v1/projects
{ "name": "Project Name" }
```

### 2. Send Chat Message (describe what to build)
```http
POST /api/v1/projects/:id/chat/messages?wait=true
{
  "message": { "text": "User's description here" },
  "imageUrls": ["https://example.com/ref.png"],  // optional
  "target": { "screenId": "scr_abc" }             // optional, for editing specific screen
}
```

- **Async** (default `wait=false`): Returns `runId`, poll with `GET /api/v1/projects/:id/chat/runs/:runId`
- **Sync** (`wait=true`): Blocks up to 300s, returns result directly
- **Polling**: Start at 2s interval, back off to 5s after 10s, give up after 5 minutes
- **One run at a time**: Only one active run per project. `409 CONFLICT` = wait for current run

### 3. Show Results (ALWAYS take screenshots after chat runs)
```http
POST /api/v1/screenshots
{
  "componentIds": ["cmp_xyz"],
  "projectId": "proj_abc",
  "format": "png",
  "scale": 2,
  "background": "transparent"
}
```
Response: raw binary image. Save to project directory.

### 4. Implement Designs (when user wants code)
```http
GET /api/v1/projects/:id/components/:componentId
```
- HTML code = implementation reference (structure, layout, colors, spacing, icons)
- Screenshots = visual target

#### Icons
Sleek uses Iconify format `prefix:name` (e.g., `solar:heart-bold`). Fetch SVGs:
```
GET https://api.iconify.design/{prefix}/{name}.svg
```
For React Native: use `react-native-svg`'s `SvgXml` component.

#### Fonts
Extract from `<link>` tags in HTML `<head>`. Use same families and weights.

## All Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/projects` | List projects |
| POST | `/api/v1/projects` | Create project |
| GET | `/api/v1/projects/:id` | Get project |
| DELETE | `/api/v1/projects/:id` | Delete project |
| GET | `/api/v1/projects/:id/components` | List components |
| GET | `/api/v1/projects/:id/components/:cid` | Get component |
| POST | `/api/v1/projects/:id/chat/messages` | Send chat message |
| GET | `/api/v1/projects/:id/chat/runs/:rid` | Poll run status |
| POST | `/api/v1/screenshots` | Render screenshot |

## Tips
- Pass user's request to Sleek as-is — don't add details the user didn't ask for
- Sleek produces richer designs when given room to plan
- Use `background: "transparent"` for all screenshots unless user requests otherwise
- Save component HTML directly to file via shell (avoid writing large HTML through text output)
- Use `idempotency-key` header for replay-safe re-sends
