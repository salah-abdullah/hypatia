---
source: https://github.com/affaan-m/everything-claude-code/blob/main/rules/common/code-review.md
---

# Code Review Standards

## Purpose

Code review ensures quality, security, and maintainability before code is merged. This rule defines when and how to conduct code reviews.

## When to Review

**MANDATORY review triggers:**

- After writing or modifying code
- Before any commit to shared branches
- When security-sensitive code is changed (auth, payments, user data)
- When architectural changes are made
- Before merging pull requests

**Pre-Review Requirements:**

Before requesting review, ensure:

- All automated checks (CI/CD) are passing
- Merge conflicts are resolved
- Branch is up to date with target branch

## Review Checklist

Before marking code complete:

- [ ] Code is readable and well-named
- [ ] Functions are focused (<50 lines)
- [ ] Files are cohesive (<800 lines)
- [ ] No deep nesting (>4 levels)
- [ ] Errors are handled explicitly
- [ ] No hardcoded secrets or credentials
- [ ] No leftover debug `console.log` (intentional `console.warn` / `console.error` are fine)
- [ ] Pure logic (parsers, sanitizers, store helpers) has Vitest coverage

## Security Review Triggers

**Do an explicit security pass (or run `/security-review`) when changing:**

- User input handling and JSON backup import (`importDatabase`)
- Rendering LLM output or user content (`v-html`)
- IndexedDB / localStorage / Capacitor Preferences writes
- External API calls (Gemini) and API-key handling
- Native Android code and Capacitor plugins

## Review Severity Levels

| Level    | Meaning                                  | Action                             |
| -------- | ---------------------------------------- | ---------------------------------- |
| CRITICAL | Security vulnerability or data loss risk | **BLOCK** - Must fix before merge  |
| HIGH     | Bug or significant quality issue         | **WARN** - Should fix before merge |
| MEDIUM   | Maintainability concern                  | **INFO** - Consider fixing         |
| LOW      | Style or minor suggestion                | **NOTE** - Optional                |

## Review Workflow

```
1. Run git diff to understand changes
2. Check security checklist first
3. Review code quality checklist
4. Run npm run lint, npm run build, npm run test:unit -- --run
5. Use the code-review-excellence skill for a detailed review
```

## Common Issues to Catch

### Security

- Hardcoded credentials (API keys, passwords, tokens)
- XSS via `v-html` with LLM output or imported data
- Trusting LLM JSON without `cleanAndParseTopicJSON` and shape checks
- Imported backup files not validated before replacing the database

### Code Quality

- Large functions (>50 lines) - split into smaller
- Large files (>800 lines) - extract modules
- Deep nesting (>4 levels) - use early returns
- Missing error handling - handle explicitly
- Mutating props or another store's state
- Missing tests - add test coverage

### Performance

- Sequential localforage writes that could be batched with `Promise.all`
- Rendering large card lists without virtualization or pagination
- Re-creating the WebLLM engine instead of reusing the shared instance

## Approval Criteria

- **Approve**: No CRITICAL or HIGH issues
- **Warning**: Only HIGH issues (merge with caution)
- **Block**: CRITICAL issues found
