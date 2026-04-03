---
description: "Create a detailed implementation plan for a Guardian for Elderly task WITHOUT writing code. Pass a TASK-ID (e.g., MOB-006, SRV-004)."
---

# Implementation Plan: $ARGUMENTS

## Load Task Context

```bash
TASK_ID="$ARGUMENTS"
if [[ "$TASK_ID" == MOB-* ]]; then
  echo "=== TASK ENTRY ==="
  sed -n "/### ${TASK_ID}:/,/^### MOB-/p" docs/tasks-mobile.md | head -30
elif [[ "$TASK_ID" == SRV-* ]]; then
  echo "=== TASK ENTRY ==="
  sed -n "/### ${TASK_ID}:/,/^### SRV-/p" docs/tasks-server.md | head -30
fi
echo ""
echo "=== EXISTING FRONTEND ==="
find frontend/src -type d -maxdepth 3 2>/dev/null | sort
echo ""
echo "=== EXISTING BACKEND ==="
find backend/packages -type d -maxdepth 2 2>/dev/null | sort
```

## Instructions

You are in **PLAN MODE**. Do NOT write any code. Instead:

1. Read the task entry from the appropriate tasks file
2. Read the relevant SRS document
3. Search codebase for related existing code
4. Produce a detailed plan:

```markdown
## Plan: [Task ID] — [Task Name]

### Overview
[What this feature does and why — in context of protecting elderly users]

### SRS Requirements
[Key requirements extracted from SRS]

### Architecture Decision
- Which service(s) are affected?
- Any new Kafka topics or events?
- Any new DB models?
- Frontend: which feature slice?

### Files to Create
| File | Purpose | Layer |
|------|---------|-------|
| backend/packages/{service}/src/routes/{name}.ts | API routes | Backend |
| frontend/src/features/{name}/screens/{Name}Screen.tsx | Screen | Frontend |

### Files to Modify
| File | Change | Reason |
|------|--------|--------|

### Data Flow
[Request/event flow through microservices]

### Error Handling Plan
| Error Type | Detection | Response |
|------------|-----------|----------|

### Security Considerations
- Input validation (Zod schemas)
- Auth requirements
- PII handling

### Elderly UX Considerations (if Mobile task)
- Font sizes, touch targets, Vietnamese text
- Accessibility features needed

### Implementation Steps (in order)
1. [Step with specific file and what to do]
2. ...

### Risks & Edge Cases
[What could go wrong]

### Estimated Effort
[S/M/L/XL with rationale]
```

After presenting the plan, ask: **"Approve this plan? If yes, run `/feature $ARGUMENTS` to execute."**
