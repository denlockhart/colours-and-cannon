# Project status and task queue

[Shared instructions](AGENTS.md) · [Game and app design](docs/design.md) · [Gameplay specification](docs/gameplay.md) · [Open pull requests](https://github.com/megazear7/colours-and-cannon/pulls?q=is%3Apr+is%3Aopen)

**Purpose** — Keep attention on the physical battlefield. Let two opponents play a historical battle on a shared phone without manually scheduling actions, calculating odds or exposing secret choices.

**Current milestone** — The [illustrated rulebook](https://coloursandcannon.megazear7.com/) is live. The next milestone is a reproducible battle using the same mechanics in the player app and the developer tools. Battle play remains labelled **Coming soon**.

| Area | What works today | What remains |
| --- | --- | --- |
| Game definition | Nine chapters describe play from building armies to victory. The quick reference summarises them. | Resolve the open rulings, specify numerical effects and test whether players reach the same outcomes. |
| Battle mechanics | The rules describe timing, odds and effects in words. | Define and implement a shared battle engine and historical profiles. There is no playable engine yet. |
| Player app | Offline rulebook, illustrations, bookmarks, grid and list views, chapter links and quick reference. | The screen plan is defined. Build the private setup and activation prototype first, then connect combat, command, saves and victory. |
| Developer app | No simulator, command-line runner or comparison screen yet. | Reproducible battles, unit and cost comparisons, and a development-only interface. |

**Every change must maintain this record.** Review purpose, direction, goals, shipped behaviour, current milestone, blockers and next steps against the actual diff. Update this file in the same PR, including evidence on the affected IDs. Follow [the maintenance checklist](AGENTS.md#maintain-the-project-record-on-every-change). A specification, fixture, working integration and public release are different milestones.

## How to read the queue

Run `npm run next` from a current checkout. It checks all open PRs, including drafts. Review their scope as well as their IDs. The first eligible row below is next. Row order sets priority across areas. ID numbers stay fixed when priorities change.

- **todo** means eligible once all IDs in **Needs** are done on the default branch. A dash means no prerequisites.
- **In progress** comes from an open PR that claims the ID. A draft counts. An unmerged PR never satisfies a dependency. Closing it without merging releases the claim.
- **blocked** means an explicit decision or other external input is missing. The last column states what would unblock it. Record the answer and change the state when it arrives.
- **done** means the completion check passed. A change to done on a PR takes effect when it merges. Replace the check with evidence or add evidence alongside it.

Read [the screen and engine contracts](docs/gameplay.md) alongside the rows. Build the prototype screens starting with APP-009 against labelled fixtures while decisions are pending. The original APP-003 through APP-007 are integration checks, each with smaller prerequisites below. These rows describe future work. A task to decide a rule does not decide that rule.

## Work in priority order

| ID | State | Needs | Task | Completion check or blocker |
| --- | --- | --- | --- | --- |
| APP-009 | todo | APP-002 | Create the development-only battle shell | Open a fixture session from a separate Vite development entry. Navigate setup, handoff, active, result and resume states. Test Back and reload. Production home, bundles and worker exclude prototypes. |
| APP-010 | todo | APP-009 | Build the shared phone handoff | Clear the previous view, focus and live messages before passing. Test explicit reveal, backgrounding, reload and wrong-side history on setup and defender turns. |
| APP-011 | todo | APP-009 | Build shared battle inputs and contextual help | Exercise suggested values, −5/−1/+1/+5, direct choices, units, invalid input, accessible reasons, chapter help and return with draft intact. Test keyboard and 320 px. |
| RULE-002 | todo | RULE-001 | Add worked examples for orders and movement | In the activation and movement chapters, show a rout before orders, a refusal partway through a longer move, and a march with legal endpoints that passes 10 inches from an enemy. Test the examples in the reader. Use only established rulings. |
| MECH-001 | todo | RULE-001 | Specify and test the dice procedure | Document the input and output for two player dice and one hidden die. Enumerate all 216 equally likely triples, test the distribution and keep the hidden value out of player output. Leave outcome modifiers undecided. |
| SIM-001 | todo | RULE-001 | Define a reproducible matchup | Document the scenario format with a small example. Record unit versions, conditions, facing, distance, action policy, seed, side swaps and run limits. Identify illustrative values as test data. |
| RULE-003 | todo | RULE-001 | Prepare unresolved rulings for review | Write minimal tabletop cases for odd force sizes, simultaneous activations, an obstructed entry march, measuring a charge, defensive fire costs and a leader wounded while attached. Separate established answers from questions. |
| RULE-004 | blocked | RULE-003 | Settle deployment, timing and victory | Needs designer rulings on blocked entry, activation ties, which units count and the 50% threshold for odd totals. Record outcomes and update both rule texts. |
| RULE-005 | blocked | RULE-003 | Settle combat and command exceptions | Needs designer rulings on range, facing, cover, melee aftermath, leader attachment and wounds. Publish the answers with examples and keep the two rule texts consistent. |
| MECH-002 | todo | RULE-001 | Define battle state and events | Specify units, leaders, army pools, clock minutes, orders and outcomes. Test a serialisable state with a stable identity for each participant and a player view that excludes hidden information. |
| RULE-007 | todo | APP-002 | Prepare information and session policy cases | List public, owner, defender and engine fields for each phase. Show paired sample screens, entry disclosure timing, interruption and mistaken input cases for designer review. |
| RULE-008 | blocked | RULE-007 | Confirm disclosure and correction rules | Needs designer approval of the field matrix, entrance reveal point, public outcome detail and corrections after committing. Update the contract and privacy fixtures. |
| RULE-009 | blocked | RULE-003 | Confirm setup and scheduling details | Needs rulings on force legality, initial deployment and leader arrival, initial activation minutes, cover changes, refusal costs, reaction timing and simultaneous defeat. Add boundary cases to the rules and reference. |
| MECH-011 | todo | MECH-002, APP-002 | Specify the player and simulator interface | Implement typed or JSDoc contracts for commands, prompts, projections, table facts, results and errors. Exercise mock transitions, revisions, redaction and replay with Node tests. |
| MECH-012 | todo | MECH-011, RULE-008 | Enforce actor and phase permissions | Use approved field allowlists and legal commands per phase. Reject stale, wrong-side and duplicate submissions. Snapshot public, active and defender outputs including errors and history. |
| MECH-003 | todo | MECH-002 | Define roster and pricing data | Validate year availability, army limits, historical leaders, unit profiles, costs in hundredths and starting-condition effects. Check the difference between display rounding and budget calculations. Flag unresolved prices and constraints. |
| MECH-004 | todo | MECH-003 | Build a documented starter roster | Add sourced historical entries for a playable pair of armies in a common year. Distinguish proposed stat values and prices from accepted values. Validate availability and legal rosters. |
| MECH-005 | todo | MECH-001, MECH-002 | Specify the action and timing calculations | Propose equations and boundary examples for action duration, energy, morale, routing, refusal, partial movement, training and march recovery. Mark unapproved numbers as proposals. |
| MECH-006 | todo | MECH-001, MECH-002 | Specify combat and leader effects | Propose tables or functions for dice results, delay, range, cover, casualties, ammunition, charges, Rally, command, wounds and army pools. Include expected outcomes and edge cases. |
| MECH-007 | blocked | MECH-004, MECH-005, MECH-006 | Approve the initial numerical model | Needs designer decisions on the proposed tables, prices, starting modifiers, precision and thresholds. Version the accepted values and record reference cases with expected results. |
| MECH-008 | todo | MECH-007, RULE-004, RULE-009, MECH-011 | Implement activations, movement and victory | Exercise a deterministic sequence through entry, a refused order, Rest, rescheduling, rout removal and victory. Check every segment of a march and both ends of the recovery interval. |
| MECH-009 | todo | MECH-008, RULE-005 | Implement combat and leaders | Match approved cases for all fire orders, ammunition losses, Charge, melee, wounds and each leader action. Verify separate pools and that Reinforce grants no morale. |
| APP-012 | todo | APP-010, APP-011 | Build new battle and side selection | Confirm a new session without overwriting a save. Filter both sides by shared year. Test incompatible choices, edits with dependent data, and switching owners. |
| APP-013 | todo | APP-012, MECH-003 | Build army and leader selection | Filter roster cards, inspect core stats, adjust counts, enforce historical limits and 2–3 leaders. Show exact-budget validation with rounded display and remove invalid selections after confirmation. |
| APP-014 | todo | APP-013 | Build starting conditions and army review | Preview all nine condition pairs, affected counts and recalculated prices. Explain unavailable combinations, edit and confirm both armies independently using fixtures. |
| APP-003 | todo | APP-014 | Integrate two-player army setup with test data | Exercise both owners from year to locked armies. Assert distinct IDs for duplicate types, no shared edits, legal limits and precision. Keep entry disabled in production. |
| APP-015 | todo | APP-003 | Build the secret entrance planner | Guide road markers, assign A–D per unit, show outstanding choices and review privately. Test edit, lock, handoff and reload with no disclosure. |
| APP-016 | todo | APP-015, APP-018 | Guide opening marches | Show only the permitted entrance, collect whole-path measurements, handle obstructed and completed entry fixtures and never place a unit twice. |
| APP-004 | todo | APP-016, RULE-004, RULE-008, RULE-009 | Integrate private deployment | Verify both sides can enter according to approved timing and blocked-entry cases with no leaks via DOM, Back, reload or help. |
| APP-017 | todo | APP-010, MECH-011 | Build battle clock and activation dashboard | Show battle minutes, actor, side, rout bar and pass prompt. Test pre-order rout, tie prompt, leader activation and removal with fixture events. Never advance with wall time. |
| APP-018 | todo | APP-017, APP-011 | Build unit detail and order selection | Render all unit stats, cover input, availability reasons, guidance and attack morale bands. Test all eight actions, percentage boundaries and redacted opponent view. |
| APP-019 | todo | APP-018 | Build movement and Rest resolution | Test short and long orders, full refusal, partial movement, complete move, march time and path failures, energy consequences and Rest. Show actual tabletop instructions. |
| APP-020 | todo | APP-017, APP-011 | Build the outcome and acknowledgement view | Render permitted deltas, physical steps and next handoff. Distinguish editable draft from committed result. Reject double submission, stale revisions and backtracking to reroll. |
| APP-005 | todo | APP-004, APP-019, APP-020, MECH-008, MECH-012 | Integrate the activation loop | Use engine scheduling from entry through movement, refusal, recovery, Rest and rout. Verify exact time, next actor, no orders after rout and safe handoffs. |
| APP-021 | todo | APP-011, MECH-001, MECH-011 | Build the shared dice prompt | Test physical totals 2–12, invalid totals, device rolls, cancel before commit and retry without reroll. Never display the hidden die or combined result. |
| APP-022 | todo | APP-018, APP-020, APP-021 | Build target and ranged fire views | Validate target, range and cover. Test all three fire orders, target delays, incoming fire timestamp, staged ammunition losses and morale penalties. |
| APP-023 | todo | APP-022 | Build Charge and defensive reaction | Collect distance and facing. Exercise optional frontal response, flank and rear suppression, interrupted approach, contact and melee. Test defender handoff and resume between rolls. |
| APP-024 | todo | APP-017, APP-020, APP-021 | Build the leader panel and command actions | Show stats, health, attachment and move. Exercise Rally, Strategize, Lead and Leave, temporary effects, blocked commands and leader removal without refusal. |
| APP-025 | todo | APP-024 | Build reserves and supply views | Exercise manual edge check including equal distance, depleted pools shared by leaders and separate armies. Verify only Supply adds morale of these two actions. |
| APP-006 | todo | APP-005, APP-023, APP-025, MECH-009 | Connect attacks and leader actions | Replay approved combat and leader cases including reactions and wounds. Compare event traces with engine tests. Check permissions at each handoff. |
| APP-026 | todo | MECH-011, APP-009 | Implement durable session storage | Round-trip setup, committed outcomes, pending prompts and versioned state in IndexedDB. Test write failure, incompatible schema, competing tabs and recovery without reroll. |
| APP-027 | todo | APP-026, APP-010, APP-020 | Build pause, resume and recovery | Resume behind a neutral screen. Exercise offline relaunch, interrupted reactions, update with an old save, failed writes, discard confirmation and independent bookmarks. |
| APP-028 | todo | APP-017, APP-020, RULE-004 | Build rout progress and results | Show 50/50 initial bar, accessible counts, winner, safe history and exit. Test odd sizes, immediate threshold, no more orders and no private data on replay. |
| APP-029 | todo | APP-006, APP-027, APP-028, MECH-007 | Connect approved roster and full session | Start with approved profiles and prices, apply starting effects once, persist model versions and verify complete setup through victory against an engine trace. |
| APP-030 | todo | APP-029 | Audit the shared phone experience | Run the gameplay verification matrix with keyboard, touch, screen reader, narrow viewport, offline cache and interrupted turns. Record evidence and assign IDs to gaps. |
| APP-007 | todo | APP-030 | Complete the offline battle loop | From a warm cache in a release candidate, complete a disconnected battle including reload during a reaction, safe resume, victory, new setup and rulebook return. |
| SIM-002 | todo | SIM-001, MECH-009 | Run seeded battles from the command line | Use the player engine with scripted choices. Accept a scenario, seed and run count. Export results and a replayable event log. Report unfinished runs separately. |
| SIM-003 | todo | SIM-002 | Compare units and point costs | Run matched trials with shared seeds and swapped sides. Report sample size, wins, routs, losses, battle duration, cost and uncertainty. Identical profiles must not show a consistent side advantage. |
| SIM-004 | todo | SIM-003 | Build the developer comparison screen | Select profiles, vary one stat or price, run comparisons and inspect traces. Match CLI output for the same inputs. Verify production assets and the offline cache exclude the developer tools. |
| SIM-006 | todo | SIM-004 | Inspect and reproduce a trial | Drill into one trial, compare event sequence with CLI and export a sanitised scenario and seed. Verify cancelled, invalid and unfinished runs stay distinct. |
| SIM-007 | todo | SIM-004 | Build the experimental profile editor | Clone a versioned profile, validate a single stat or price change, show the difference, reset and export without modifying accepted data. Test isolated storage. |
| SIM-005 | todo | SIM-006, SIM-007 | Establish a balance baseline | Save versioned scenarios, results and tolerances. Demonstrate a changed profile can be identified and replayed. Keep proposed balance changes separate from accepted stats. |
| RULE-006 | todo | RULE-004, RULE-005, APP-007 | Blind playtest the rulebook | Have independent players resolve the same recorded cases. Compare rulings with the engine and log discrepancies with IDs, without supplying the intended answers. |
| MECH-010 | todo | MECH-007 | Expand period coverage | Track sourced armies, units, years and leaders for major Napoleonic participants and Civil War forces. Validate availability, costs and limits for each supported period. |
| PROJ-003 | todo | RULE-006, SIM-005, APP-007 | Verify readiness for playable battles | Record playtest findings, simulation results, privacy and offline checks. Keep the start control disabled until the release is approved. |
| APP-008 | blocked | PROJ-003 | Release the battle companion | Needs release approval. Enable Start a battle, update Coming soon text and tests, and verify a complete battle and rulebook access in the production build. |

## Completed work

| ID | State | Needs | Task | Evidence |
| --- | --- | --- | --- | --- |
| RULE-001 | done | - | Publish the player rules | Nine chapters in [rules.js](src/rules.js) and reminders in [reference.js](src/reference.js), delivered in [PR #1](https://github.com/megazear7/colours-and-cannon/pull/1). |
| APP-001 | done | RULE-001 | Ship the illustrated offline reader | [Browser tests](tests/rulebook.spec.js) cover reading, bookmarks, phone layout, keyboard use and offline reload. |
| PROJ-001 | done | APP-001 | Host the rulebook on Netlify | [Live site](https://coloursandcannon.megazear7.com/) serves the verified build over HTTPS. [Build configuration](netlify.toml) publishes `dist/`. |
| PROJ-002 | done | PROJ-001 | Share project status and coordinate coding assistants | [Instructions](AGENTS.md), [PR template](.github/pull_request_template.md) and `npm run check:tasks` cover ID tracking and selection. |
| APP-002 | done | APP-001 | Define the two-player screen flow | [Gameplay plan](docs/gameplay.md) maps all nine chapters to owner, shared and defender views, offline handoffs and pending rulings. Battle entry remains disabled. |
| PROJ-004 | done | PROJ-002 | Maintain the project record on every change | [Shared checklist](AGENTS.md#maintain-the-project-record-on-every-change), tool entry points and PR template require a direction and status review. [PR checks](scripts/tasks.test.js) reject unchanged claimed rows. The queue tracks implementation and verification separately. |
| PROJ-005 | done | PROJ-002 | Invite contributions from the homepage | [Contribution guide](CONTRIBUTING.md) and [browser tests](tests/rulebook.spec.js) cover beginner GitHub and optional coding harness setup, static instructions, repository links, keyboard access and reader navigation. |
