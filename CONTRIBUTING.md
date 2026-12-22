# Contribute with your AI assistant

A small contribution can help two people play with miniatures while the phone handles the bookkeeping. Choose a coding assistant you already use. It runs under your account and uses your credits. Set a budget there and review its changes. GitHub access is needed to publish a PR. Never paste a token into a prompt.

## A prompt to give your assistant

> Help me contribute one task to https://github.com/megazear7/colours-and-cannon. Read AGENTS.md, TASKS.md, docs/design.md and docs/gameplay.md on the latest main. Check open and draft PRs for overlapping work with npm run next and inspect their changes. Pick the first eligible unclaimed task. Follow the shared instructions, preserve approved rules and stop at unresolved decisions. Use a branch, update the project record, test your work and show me the diff and evidence. With my permission, open a pull request listing the task IDs. Leave merging and deployment to maintainers.

## From checkout to review

1. Clone the repository with Git or GitHub CLI. If you lack write access, fork it and clone your fork. Add the original as upstream with `git remote add upstream https://github.com/megazear7/colours-and-cannon.git`. For a fork, substitute `upstream/main` for `origin/main` in the [shared workflow](AGENTS.md). Push only to your fork.
2. Use Node 24 and an authenticated GitHub CLI. Fetch the original main before running `npm run next`. Check [open PRs including drafts](https://github.com/megazear7/colours-and-cannon/pulls) even if the titles have no IDs. Verify the proposed task against [the queue](TASKS.md) and read its completion check.
3. Create a branch named for the task. When authorised, open a draft against the original repository’s main as soon as there is a commit. List every claimed ID in the title or body. A recommendation alone does not reserve work.
4. Follow the [setup and testing instructions](README.md#local-development). Run `npm run check:tasks` and `npm test`. Include new regression tests, evidence, remaining risks and any checks you could not run. Update the queue, project status, goals and affected specifications in the same change.
5. Review the diff for secrets, generated files and unrelated edits. Recheck other PRs and mark yours ready for review. If you cannot publish, share a local patch with its task IDs and checks for review.
