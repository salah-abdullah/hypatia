---
name: git-workflow
description: Guides Git work in the Hypatia repo - branches, conventional commits, PRs to master, and merge-conflict resolution. Use when the user writes /git-workflow or asks for help with Git, branches, commits, PRs, or merge conflicts.
metadata:
  author: kambleakash0
  version: 1.0.0
source: https://github.com/kambleakash0/agent-skills/blob/main/skills/git-workflow/SKILL.md (adapted for Hypatia)
---

# Git Workflow (Hypatia)

## Detect context

```bash
git status
git log --oneline -10
```

Use the output to learn the current branch, uncommitted changes and recent history. If the user's goal isn't clear from their message, ask.

## Branching

The default branch is `master` (not `main`).

1. `git fetch origin` and confirm `master` is up to date.
2. Name branches `<type>/<short-description>`, e.g. `feat/kanban-due-dates`, `fix/widget-view-queue`.
3. `git switch -c <branch-name>`.

## Committing

This repo uses Conventional Commits with an optional scope:

```
<type>(<optional scope>): <short imperative summary>

[optional body explaining why]
```

Types used here: `feat`, `fix`, `refactor`, `chore`, `docs`, `test`, `perf`, `ci`, `style`.

- Summary: imperative, lowercase, no trailing period, about 50 characters.
- Base the message on `git diff --cached`. Stage specific files, not `git add -A`, so stray files (`dist/`, `dev-dist/`, Cypress videos, Android build output) stay out.
- Commit only when the user asks.

## Before opening a PR

1. Run the CI gate locally. All three must pass:
   ```bash
   npm run lint
   npm run build
   npm run test:unit -- --run
   ```
2. Bring the branch up to date: `git fetch origin && git rebase origin/master` (or merge if the branch is already shared).
3. Push only with the user's go-ahead: `git push -u origin <branch-name>`.
4. Open the PR against `master` with `gh pr create`, using:

```md
## What & Why

## How

## Testing
- [ ] npm run lint
- [ ] npm run build
- [ ] npm run test:unit -- --run
- [ ] Checked on Android (if widget/native code changed)
```

## Merge conflicts

1. List them: `git diff --name-only --diff-filter=U`.
2. For each file, show both sides and explain the intent of each.
3. Resolve, `git add <file>`, then `git rebase --continue` / `git merge --continue`.
4. `package-lock.json` conflicts: take one side, then run `npm install` to regenerate it.

## Fixing history

Interactive commands (`git rebase -i`, `git add -i`) don't work in this environment. Use these instead:

| Situation | Command |
| --- | --- |
| Reword last (unpushed) commit | `git commit --amend -m "..."` |
| Undo last commit, keep changes | `git reset --soft HEAD~1` |
| Squash last N commits | `git reset --soft HEAD~N && git commit -m "..."` |
| Revert a pushed commit | `git revert <sha>` |

Confirm with the user before any history rewrite or force-push. Never force-push `master`.

## Output

After each step, show the commands run, a short summary of their output, and the next step.
