# Working on Colours & Cannon

This file is the shared repository guide for Codex, GitHub Copilot, Claude Code, Cursor and other contributors. Keep tool-specific files short and point them here. Read [TASKS.md](TASKS.md) for status and priority, then [docs/design.md](docs/design.md) for the game and product brief. Everything needed for a handoff belongs in Git.

## Maintain the project record on every change

**This is part of the work on every PR, including small fixes, documentation, tests and infrastructure.** A new contributor must be able to explain why the project exists, what works, what comes next and why from the repository alone. Never leave that information solely in chat, issues or a PR.

1. **Before editing**, read the purpose, goals and boundaries in [design.md](docs/design.md), the [gameplay plan](docs/gameplay.md) and the current status and queue in [TASKS.md](TASKS.md). Identify the goal this change serves and the evidence that will prove it.
2. **With each change**, compare actual behaviour and decisions with the project purpose, direction, milestones, game definition, engine, player app and simulation status. Correct every affected statement in the same change. Preserve the agreed vision unless a change of direction was authorised. Record the reason for any new direction and what it supersedes.
3. **Every PR must update TASKS.md.** Add or update each claimed row with concrete progress, evidence or the remaining blocker. Keep the status summary, dependencies, priority and next achievable step accurate. An open draft may report partial progress. Do not mark work complete on the strength of a plan.
4. **Before handoff**, reconcile the README, design, screen contracts, chapters, reference, tests, tool instructions and public contribution links where affected. Review the diff as a new contributor. State in the PR which goals or statuses changed, what remained true and what comes next. Do not churn unchanged prose to tick a box.

## First-time contributors

When someone points you at the website to contribute, [help your human get started](CONTRIBUTING.md#help-your-human-get-started). Explain GitHub account and repository setup if needed and offer optional coding harness setup. Adapt to their experience and let them control sign-in, permissions and publication.

## Pick up work

1. Check `git status --short --branch`. Preserve local work. Fetch the latest `origin/main` and start from it for new tasks. For an existing PR, inspect its head and unfinished work first.
2. Run `npm run next` on Node 24 with GitHub CLI access. Review **all** open and draft PRs, including titles, descriptions and overlapping changes. The command recommends a candidate and lists claims. It does not reserve work.
3. If the command cannot check GitHub, inspect [open PRs](https://github.com/megazear7/colours-and-cannon/pulls?q=is%3Apr+is%3Aopen) through GitHub or a connected tool. An unavailable list is not an empty list. If you cannot verify it, report the gap before claiming autonomous work.
4. Follow an explicit assignment first. Otherwise take the first `todo` row in table order whose dependencies are all `done` on main and whose scope is free. Skip blocked and claimed tasks. Coordinate overlapping work in the existing PR. If nothing is available, name the blocker or question that would unlock work.
5. Use a branch named for the ID and purpose. When authorised to publish, open a draft PR early and recheck for competing claims. If someone else claimed it first, coordinate or move to the next free task. A local branch alone is invisible to other assistants.

## Record progress in the same change

- Every task needs a stable ID, including fixes, documentation and infrastructure. Use the next unused three-digit number within `RULE`, `MECH`, `APP`, `SIM` or `PROJ`. Check main and open PRs before allocating. Never renumber, delete or reuse an ID.
- Keep one row per task in [TASKS.md](TASKS.md). Put new work in priority order with prerequisites and a testable outcome. Include any decision needed for blocked work. To split a task, give the remaining work its own ID and record the relationship.
- **Every PR, including drafts, must name all included IDs in its title, description or both.** Prefer a title such as `[RULE-002] Illustrate march restrictions` or a separate body line such as `Tasks: RULE-002, APP-002`. Only name IDs you are claiming. Link related PRs by number. Add new IDs to the ledger in that PR.
- An open PR is the live claim. In its description, record what changed, checks run, unfinished steps and decisions needed. Recheck the PR list before handoff. Keep a partial task open as a draft, or record the remaining work explicitly if it must merge.
- When the acceptance check passes, move the row to completed work in the same PR, change it to `done` and include evidence. Refresh the status summary and affected documentation. Only the merged version counts for other tasks. Never mark planned mechanics or unverified deployments as shipped.

## Change and verify

- Keep player-facing text in [src/rules.js](src/rules.js) and [src/reference.js](src/reference.js) consistent. Preserve chapter IDs used in saved bookmarks and URLs. Keep proposed mechanics and tuning separate from accepted rules.
- Use the same rules engine for players and simulations. Keep developer tools out of player builds and offline caches. Never expose a hidden roll or the other side’s private information in a player view.
- `npm run check:tasks` checks the ledger and task-selection tests with Node alone. Use `npm ci` for app dependencies and `npm test` for the production build and Playwright suite. See [README.md](README.md) for Chromium setup. Test changed behaviour, including phone layouts and offline reading when relevant.
- Keep changes scoped to the task. Report any unrun checks. Do not commit credentials, generated builds or local Netlify state. A PR does not by itself authorise a production release.
