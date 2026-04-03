---
name: feature
description: "Develop a feature end-to-end for Guardian for Elderly. Pass a TASK-ID (e.g., MOB-006 or SRV-004) to auto-load SRS + task context. Orchestrates: context → analysis → parallel test writing → design → implement → independent QC loop until DONE."
disable-model-invocation: true
allowed-tools: Bash(git *), Bash(npm *), Bash(npx *), Bash(sed *), Bash(grep *), Bash(head *), Bash(tail *), Bash(cat *), Bash(echo *), Read, Write, Edit, Glob, Grep, MultiEdit, Task
---

# Feature Development: $ARGUMENTS

## Execution Rules

1. **Execute every step in order.** Do NOT skip or merge steps.
2. **Each step has a CHECKPOINT.** Verify all items before moving to the next step.
3. **Sub-agent fallback.** If a sub-agent file does not exist, perform that step's work yourself.
4. **SRS is mandatory.** Every feature MUST cross-reference the SRS documents.
5. **Completion means QC-passed.** A feature is DONE only when: every requirement is implemented, independent review has ZERO critical AND ZERO warning issues, all tests pass (count > 0), build succeeds, and lint has zero new errors.
6. **Tests are specification-driven.** Tests MUST be derived from SRS requirements, NOT from the implementation code.
7. **Reviews must be independent.** Code review MUST be performed by a Task agent that receives ONLY the diff and review checklist.

---

## Step 0: Load Task Context

**0a. Identify task source:**
- If `$ARGUMENTS` starts with `MOB-` → read from `docs/tasks-mobile.md`
- If `$ARGUMENTS` starts with `SRV-` → read from `docs/tasks-server.md`
- Find the section `### $ARGUMENTS:` and extract: feature name, Status, SRS ref, Branch, Dependencies, Priority, Requirements, Acceptance Criteria.

**0b. Check dependency status:**
For each dependency, check its Status. If any is NOT `done`, STOP and inform the user.

**0c. Check current git state:**
Run `git branch --show-current` and `git status --short`.

**0d. Load SRS context:**
Read the relevant SRS document referenced in the task entry. Extract functional requirements, validation rules, and quality requirements.

**CHECKPOINT Step 0:**
- [ ] Task entry parsed (feature name, SRS ref, branch, deps)
- [ ] Dependencies verified — all `done` (or STOPPED if not)
- [ ] SRS context loaded

---

## Step 1: Setup Branch + Update Status

Create or checkout the feature branch. Update task status to `in-progress`.

---

## Step 2: Analysis + Spawn Test Writer

Use the **analyst** agent. Analysis scope:

1. Review SRS requirements
2. Search codebase for related code
3. Identify affected files, data models, API endpoints, Kafka topics
4. Produce analysis with numbered requirements (REQ-01, REQ-02, etc.)

**For Mobile tasks (MOB-*):**
- Consider elderly UX requirements (font 16-24sp, touch ≥ 48dp, Vietnamese text)
- Reference `.claude/rules/rn-*.md`

**For Server tasks (SRV-*):**
- Consider microservice boundaries (which service owns this?)
- Consider Kafka events, Outbox Pattern, idempotency
- Consider security (Zod validation, JWT, encryption)

**Spawn parallel test writer Task agent** with SRS requirements.

---

## Step 3: Design

Use the **designer** agent for Mobile tasks.
For Server tasks, produce API contract design (request/response schemas, Kafka event schemas).

---

## Step 4: Implementation

Use the **coder** agent. Implementation must follow:
- **Frontend**: Feature-Sliced Design, Zustand + TanStack Query, elderly UX
- **Backend**: Fastify, Prisma/Mongoose, Kafka, BullMQ, Zod validation

After implementation, collect test files from parallel agent. Verify build.

---

## Step 5–7: QC Loop

### 5A: Independent Code Review (Task Agent)

Spawn reviewer with diff + checklist. Review criteria include:
- SRS compliance (every REQ-ID)
- Architecture (microservice boundaries, Feature-Sliced Design)
- Security (OWASP, Zod validation, JWT, encryption, rate limiting)
- Performance (RN best practices, DB queries, Kafka consumer)
- Elderly accessibility (font, contrast, touch targets, Vietnamese)

### 5B: Fix Issues
Fix all critical + warning issues. Spawn NEW reviewer for re-review.

### 5C: Run Specification-Driven Tests
Run tests. If fail → fix implementation (not test) unless test misinterprets SRS.

### 5D: Final Verification
```bash
# Frontend
cd frontend && npx tsc --noEmit && npx eslint src/ --quiet && npx jest --passWithNoTests
# Backend
cd backend && npx tsc --noEmit && npx eslint . --quiet && npx vitest run
```

### QC Exit Criteria
- [ ] Independent review: APPROVED (zero critical, zero warning)
- [ ] Every REQ-ID implemented and verified
- [ ] Build: PASS
- [ ] Type check: PASS
- [ ] Tests: ALL PASS (count > 0, specification-driven)
- [ ] Lint: zero new errors

---

## Step 8: Complete

1. Update task status to `done` in the appropriate tasks file.
2. Produce final summary with SRS compliance table, files created/modified, test results, review history.
3. Ask: **"Ready to commit? Run `/commit` to create a PR."**
