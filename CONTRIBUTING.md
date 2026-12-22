# Contribute with your AI assistant

A small contribution can help two people play with miniatures while the phone handles the bookkeeping. Choose a coding assistant you already use. It runs under your account and uses your credits. Set a budget there and review its changes. GitHub access is needed to publish a PR. Never paste a token into a prompt.

## Help your human get started

If someone sends you the website URL, ask what they already have and what device they use. Skip any steps they have completed. Use plain language, offer one step at a time and check that it worked before moving on.

1. **GitHub account.** Explain that GitHub hosts the project files and records proposed changes. Help your human [sign in](https://github.com/login) or [create an account](https://github.com/signup). Let them complete sign-in privately. Never ask for passwords, tokens or verification codes.
2. **GitHub repository.** A repository is the project folder and its change history. If your human needs their own copy, open [the project](https://github.com/megazear7/colours-and-cannon), choose **Fork**, select their account as owner and choose **Create fork**. Reuse an existing fork if available. Check that the copy lists their username and points back to the original project. Explain that the fork and contributions to this public project are public.
3. **Optional coding harness.** If the current assistant can already edit files and run tests, use it. Otherwise offer to help set up a coding tool such as Codex. Explain any costs and permissions first. If they agree, guide them through connecting GitHub, granting access only to their fork where possible and opening it in a workspace. Verify that the tool can read `AGENTS.md` and run `npm run check:tasks`. If they prefer to stay in chat, help them draft a small documentation edit using GitHub’s browser editor.
4. **First contribution.** Explain that a branch keeps their edits separate and a pull request asks the maintainers to review them. Show your human the proposed changes in plain language, what you tested and what will be public. Get their permission before publishing.

## A prompt to give your assistant

> Ask what I already have and walk me through GitHub setup if needed. Offer to help me set up a coding tool if I need one. Help me contribute one task to https://github.com/megazear7/colours-and-cannon. Read AGENTS.md, TASKS.md, docs/design.md and docs/gameplay.md on the latest main. Check open and draft PRs for overlapping work with npm run next and inspect their changes. Pick the first eligible unclaimed task. Follow the shared instructions, preserve approved rules and stop at unresolved decisions. Use a branch, update the project record, test your work and show me the diff and evidence. With my permission, open a pull request listing the task IDs. Leave merging and deployment to maintainers.

## From checkout to review

1. Clone the repository with Git or GitHub CLI. If you lack write access, fork it and clone your fork. Add the original as upstream with `git remote add upstream https://github.com/megazear7/colours-and-cannon.git`. For a fork, substitute `upstream/main` for `origin/main` in the [shared workflow](AGENTS.md). Push only to your fork.
2. Use Node 24 and an authenticated GitHub CLI. Fetch the original main before running `npm run next`. Check [open PRs including drafts](https://github.com/megazear7/colours-and-cannon/pulls) even if the titles have no IDs. Verify the proposed task against [the queue](TASKS.md) and read its completion check.
3. Create a branch named for the task. When authorised, open a draft against the original repository’s main as soon as there is a commit. List every claimed ID in the title or body. A recommendation alone does not reserve work.
4. Follow the [setup and testing instructions](README.md#local-development). Run `npm run check:tasks` and `npm test`. Include new regression tests, evidence, remaining risks and any checks you could not run. Update the queue, project status, goals and affected specifications in the same change.
5. Review the diff for secrets, generated files and unrelated edits. Recheck other PRs and mark yours ready for review. If you cannot publish, share a local patch with its task IDs and checks for review.
