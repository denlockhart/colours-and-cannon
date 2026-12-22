# Project status and task queue

[Shared instructions](AGENTS.md) · [Game and app design](docs/design.md) · [Open pull requests](https://github.com/megazear7/colours-and-cannon/pulls?q=is%3Apr+is%3Aopen)

**Current milestone** — The [illustrated rulebook](https://coloursandcannon.megazear7.com/) is live. The next milestone is a reproducible battle using the same mechanics in the player app and the developer tools. Battle play remains labelled **Coming soon**.

| Area | What works today | What remains |
| --- | --- | --- |
| Game definition | Nine chapters describe play from building armies to victory. The quick reference summarises them. | Resolve the open rulings, specify numerical effects and test whether players reach the same outcomes. |
| Battle mechanics | The rules describe timing, odds and effects in words. | Define and implement a shared battle engine and historical profiles. There is no playable engine yet. |
| Player app | Offline rulebook, illustrations, bookmarks, grid and list views, chapter links and quick reference. | Army building, secret setup, orders, battle state and results. |
| Developer app | No simulator, command-line runner or comparison screen yet. | Reproducible battles, unit and cost comparisons, and a development-only interface. |

## How to read the queue

Run `npm run next` from a current checkout. It checks all open PRs, including drafts. Review their scope as well as their IDs. The first eligible row below is next. Row order sets priority across areas. ID numbers stay fixed when priorities change.

- **todo** means eligible once all IDs in **Needs** are done on the default branch. A dash means no prerequisites.
- **In progress** comes from an open PR that claims the ID. A draft counts. An unmerged PR never satisfies a dependency. Closing it without merging releases the claim.
- **blocked** means an explicit decision or other external input is missing. The last column states what would unblock it. Record the answer and change the state when it arrives.
- **done** means the completion check passed. A change to done on a PR takes effect when it merges. Replace the check with evidence or add evidence alongside it.

These rows describe future work. A task to decide a rule does not decide that rule.

## Work in priority order

| ID | State | Needs | Task | Completion check or blocker |
| --- | --- | --- | --- | --- |
| RULE-002 | todo | RULE-001 | Add worked examples for orders and movement | In the activation and movement chapters, show a rout before orders, a refusal partway through a longer move, and a march with legal endpoints that passes 10 inches from an enemy. Test the examples in the reader. Use only established rulings. |
| MECH-001 | todo | RULE-001 | Specify and test the dice procedure | Document the input and output for two player dice and one hidden die. Enumerate all 216 equally likely triples, test the distribution and keep the hidden value out of player output. Leave outcome modifiers undecided. |
| APP-002 | todo | APP-001 | Define the two-player screen flow | Document the screens and data visible at each handoff from army selection to results. Include secret entrances, help, a shared phone, offline use and the private die. Keep battle entry disabled. |
| SIM-001 | todo | RULE-001 | Define a reproducible matchup | Document the scenario format with a small example. Record unit versions, conditions, facing, distance, action policy, seed, side swaps and run limits. Identify illustrative values as test data. |
| RULE-003 | todo | RULE-001 | Prepare unresolved rulings for review | Write minimal tabletop cases for odd force sizes, simultaneous activations, an obstructed entry march, measuring a charge, defensive fire costs and a leader wounded while attached. Separate established answers from questions. |
| RULE-004 | blocked | RULE-003 | Settle deployment, timing and victory | Needs designer rulings on blocked entry, activation ties, which units count and the 50% threshold for odd totals. Record outcomes and update both rule texts. |
| RULE-005 | blocked | RULE-003 | Settle combat and command exceptions | Needs designer rulings on range, facing, cover, melee aftermath, leader attachment and wounds. Publish the answers with examples and keep the two rule texts consistent. |
| MECH-002 | todo | RULE-001 | Define battle state and events | Specify units, leaders, army pools, clock minutes, orders and outcomes. Test a serialisable state with a stable identity for each participant and a player view that excludes hidden information. |
| MECH-003 | todo | MECH-002 | Define roster and pricing data | Validate year availability, army limits, historical leaders, unit profiles, costs in hundredths and starting-condition effects. Check the difference between display rounding and budget calculations. Flag unresolved prices and constraints. |
| MECH-004 | todo | MECH-003 | Build a documented starter roster | Add sourced historical entries for a playable pair of armies in a common year. Distinguish proposed stat values and prices from accepted values. Validate availability and legal rosters. |
| MECH-005 | todo | MECH-001, MECH-002 | Specify the action and timing calculations | Propose equations and boundary examples for action duration, energy, morale, routing, refusal, partial movement, training and march recovery. Mark unapproved numbers as proposals. |
| MECH-006 | todo | MECH-001, MECH-002 | Specify combat and leader effects | Propose tables or functions for dice results, delay, range, cover, casualties, ammunition, charges, Rally, command, wounds and army pools. Include expected outcomes and edge cases. |
| MECH-007 | blocked | MECH-004, MECH-005, MECH-006 | Approve the initial numerical model | Needs designer decisions on the proposed tables, prices, starting modifiers, precision and thresholds. Version the accepted values and record reference cases with expected results. |
| MECH-008 | todo | MECH-007, RULE-004 | Implement activations, movement and victory | Exercise a deterministic sequence through entry, a refused order, Rest, rescheduling, rout removal and victory. Check every segment of a march and both ends of the recovery interval. |
| MECH-009 | todo | MECH-008, RULE-005 | Implement combat and leaders | Match approved cases for all fire orders, ammunition losses, Charge, melee, wounds and each leader action. Verify separate pools and that Reinforce grants no morale. |
| APP-003 | todo | APP-002, MECH-003 | Build army setup with test data | Choose year, sides, energy, casualties, units and 2–3 leaders. Show rounded totals, explain invalid choices and test historical limits. Keep unfinished screens out of the live flow. |
| APP-004 | todo | APP-003, RULE-004 | Build private deployment | Assign each unit an entrance A–D and test the pass-device screen. A second player must not see the first player’s choices. Exercise blocked entry as ruled. |
| APP-005 | todo | APP-004, MECH-008 | Show the active unit and resolve orders | Display battle time, permitted actions, willingness and movement guidance. Test player visibility, all morale colour boundaries, refusals and rout removal. |
| APP-006 | todo | APP-005, MECH-009 | Connect attacks and leader actions | Test physical and on-device dice, facing prompts, hidden results, reserve and supply totals, the manual edge check and explanations for unavailable actions. |
| APP-007 | todo | APP-006 | Complete the offline battle loop | Save and resume without leaking hidden information. Play through the changing rout bar to the victory screen offline, using the accepted roster and engine. |
| SIM-002 | todo | SIM-001, MECH-009 | Run seeded battles from the command line | Use the player engine with scripted choices. Accept a scenario, seed and run count. Export results and a replayable event log. Report unfinished runs separately. |
| SIM-003 | todo | SIM-002 | Compare units and point costs | Run matched trials with shared seeds and swapped sides. Report sample size, wins, routs, losses, battle duration, cost and uncertainty. Identical profiles must not show a consistent side advantage. |
| SIM-004 | todo | SIM-003 | Build the developer comparison screen | Select profiles, vary one stat or price, run comparisons and inspect traces. Match CLI output for the same inputs. Verify production assets and the offline cache exclude the developer tools. |
| SIM-005 | todo | SIM-004 | Establish a balance baseline | Save versioned scenarios, results and tolerances. Demonstrate a changed profile can be identified and replayed. Keep proposed balance changes separate from accepted stats. |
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
