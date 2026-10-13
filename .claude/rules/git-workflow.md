---
source: https://github.com/affaan-m/everything-claude-code/blob/main/rules/common/git-workflow.md (adapted for Hypatia)
---

# Git Workflow

## Commit Message Format

```
<type>: <description>

<optional body>
```

Types: feat, fix, refactor, docs, test, chore, perf, ci

The main branch is `master`. CI must pass (`npm run lint`, `npm run build`, `npm run test:unit -- --run`).

## Pull Request Workflow

When creating PRs:

1. Analyze full commit history (not just latest commit)
2. Use `git diff master...HEAD` to see all changes
3. Draft comprehensive PR summary
4. Include test plan with TODOs
5. Push with `-u` flag if new branch
