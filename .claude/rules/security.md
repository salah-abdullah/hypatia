---
source: https://github.com/affaan-m/everything-claude-code/blob/main/rules/common/security.md (adapted for Hypatia)
---

# Security Guidelines

Hypatia is a client-only, offline-first app (no backend). The relevant risks are in the browser and the Android shell.

## Checks before any commit

- [ ] No hardcoded secrets — the Gemini API key comes only from user settings, never from source or `.env` committed to git
- [ ] No `v-html` with LLM output, imported backups or user-entered card text unless sanitized
- [ ] LLM output parsed via `cleanAndParseTopicJSON` and shape-checked before entering stores
- [ ] Imported JSON backups validated before `localforage.clear()` runs
- [ ] Error messages/toasts don't echo the API key or raw stack traces

## Secret Management

- NEVER hardcode secrets in source code
- If a key was ever committed, treat it as exposed and rotate it

## If a security issue is found

1. Stop and fix CRITICAL issues before continuing
2. Rotate any exposed secrets
3. Check the codebase for the same pattern elsewhere
