---
description: "Analyze a new document (requirement, API spec, design doc) and propose tasks to add to the registry. Pass the file path."
---

# Analyze Document: $ARGUMENTS

## Load Document

```bash
echo "=== DOCUMENT ==="
if [ -f "$ARGUMENTS" ]; then
    wc -l "$ARGUMENTS"
    echo ""
    head -50 "$ARGUMENTS"
else
    echo "File not found: $ARGUMENTS"
    echo "Available docs:"
    find docs/ -type f | sort
fi
echo ""
echo "=== CURRENT MOBILE TASKS ==="
grep -E "^### MOB-" docs/tasks-mobile.md
echo ""
echo "=== CURRENT SERVER TASKS ==="
grep -E "^### SRV-" docs/tasks-server.md
```

## Analysis

Delegate to the **analyst** sub-agent:

> Analyze the document at: $ARGUMENTS
>
> 1. Summarize the document's key requirements
> 2. Cross-reference with SRS docs (`docs/SRS_Mobile_ReactNative.docx`, `docs/SRS_Server_NodeJS.docx`)
> 3. Cross-reference with existing tasks (`docs/tasks-mobile.md`, `docs/tasks-server.md`) — what's already planned?
> 4. Identify new features/changes needed
> 5. Propose new task entries (MOB-xxx for mobile, SRV-xxx for server)

## Output

```markdown
## Document Analysis: [filename]

### Summary
[What this document describes]

### New Requirements (not in current tasks)
| # | Requirement | Type (Mobile/Server) | Priority | Complexity |
|---|-------------|---------------------|----------|------------|

### Overlapping Requirements (already planned)
| # | Requirement | Task ID | Differences |
|---|-------------|---------|-------------|

### Proposed New Tasks
| Task ID | Feature | Dependencies | Priority |
|---------|---------|--------------|----------|
| MOB-xxx | [name] | [deps] | Px |
| SRV-xxx | [name] | [deps] | Px |

### Recommended Next Steps
1. [action items in order]
```

Ask: **"Should I add these tasks to `docs/tasks-mobile.md` and/or `docs/tasks-server.md`?"**
