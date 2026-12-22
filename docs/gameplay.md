# From the first army to the last rout

[Purpose and accepted rules](design.md) · [Ordered tasks and status](../TASKS.md) · [Player chapters](../src/rules.js) · [Quick reference](../src/reference.js)

**Implementation plan, not playable software.** The goal is for two people to finish a battle on one phone without a referee, spreadsheet or network connection once the app is cached. Players choose orders, measure inches, judge terrain and move the miniatures. The phone remembers the things people would have to write down. Each exchange should answer “Whose decision is it?”, “What can I try?” and “What do we do on the table now?”

The chapters govern play. The screen structure, local storage and module names below are recommended engineering choices. They can evolve with evidence. The task ledger owns priority and completion. Never use a sample number, a prototype or a screen default to settle a game rule.

## Build in playable steps

1. **Practice privately** (APP-009–APP-011). Make a separate development entry with clearly labelled fixtures. Render a neutral pass screen, reveal a sample unit, choose a move, show a scripted partial refusal, acknowledge and pass. Exercise Back, reload and chapter help. Keep the public reader and disabled Start control intact.
2. **Prepare a table** (APP-003, APP-004). Replace sample setup with two validated armies and locked entrances. Test independently of the final formulas. Then apply approved arrival rulings.
3. **Resolve an activation** (APP-005, APP-006). Replace scripted prompts with the shared engine one action family at a time. Verify physical instructions and the next decision against recorded cases.
4. **Finish and recover** (APP-007). Prove the same battle works disconnected and after interruption. Compare against the developer runner. Keep the release candidate separate until playtesting, balance review and approval under PROJ-003 and APP-008.

Use the [queue](../TASKS.md) for exact prerequisites. Independent screens can use fixture prompts while integrations wait for rulings. The first release assumes cooperative pass-and-play on one device. Accounts, remote synchronisation, automated terrain detection and a digital map are outside this plan.

## Navigation and disclosure

Home → new or resume → year and sides → private army review for each player → mark the table → private entrance plans → battle clock → activation → order → possible reaction → resolution → tabletop acknowledgement → clock or final result. Leaders also activate. Follow engine prompts for arrivals and reactions. Never alternate sides by tap count.

**Shared phone protocol** (APP-010, RULE-007, RULE-008, MECH-012). Use these conservative prototype views until the designer confirms field-level permissions. A viewer only receives fields explicitly allowed for that phase.

| View | Show | Keep out |
| --- | --- | --- |
| Shared table | Chosen year and sides, battle clock, allowed actor announcement, rout progress, shared physical instructions and winner | Unrevealed entrances, private estimates, detailed stats and orders still being edited |
| Pass device | “Pass to Blue” or “Pass to Red”, why the phone is moving, explicit “I’m ready” | Previous panel, nested dialogs, toast, input defaults, focus text, underlying content and private history |
| Acting player | Own selection or active piece, relevant own stats, resources, legal actions, reasons, guidance and public target labels | Other side’s condition details, plans, probabilities and future activation queue |
| Defender | Permitted incoming charge facts, own unit’s eligible response, roll prompt and own consequences | Attacker’s private stats, concealed choices and unrelated units |
| Engine only | Complete authoritative state, resolved random draws and concealed information | Never pass the raw record, seed, hidden die or combined total to a player renderer, URL, analytics or accessible announcement |

Remove private DOM before handing over. Move focus to the neutral heading. Require confirmation before revealing a private screen, including after returning from background, history navigation or reload. Close help and clear live regions. Store only public route names in history. Recompute the viewer from the pending decision. A mistaken recipient can pass again without consuming an action. This protects against accidental disclosure between cooperative players. It cannot prevent inspection of local data by the device owner.

**Shared controls** (APP-011). Use a single primary action, clear side and piece labels, and readable text alongside colour. Prefer choice buttons for categories. For quantities and measurements, show a suggested value, unit, −5, −1, +1, +5 and a correction path for allowed precision. Disable impossible adjustments with reasons. Preserve zero where valid and distinguish missing input. Do not impose a maximum from a suggestion. Keep controls usable by touch and keyboard with visible focus and no horizontal scrolling at 320 CSS pixels. Use WCAG 2.2 AA as the accessibility target. Announce only permitted changes.

Each panel offers a short “Why?” and the relevant chapter below. Open help over the current prompt or save its draft and return to it. Keep chapter hashes, reader bookmarks and quick reference working offline. Opening help, pausing or thinking takes no battle time. Review inputs before committing. After commit show the stored result. Never offer Back as a way to reverse an unfavourable roll.

## Setup and deployment

### Home, session and year — APP-009, APP-012, APP-027 · armies

Until release, retain Coming soon. In the approved build, offer Start a battle, Resume when a save exists and Read rules. Show only safe save metadata such as sides and battle time. Explain that a save is local to this browser. Confirm replacement before discarding progress. Keep a valid save until replacement succeeds.

Select a shared year from supported data. Show available armies for both sides and explain missing periods. Distinguish Blue and Red with names and text throughout. An earlier edit previews which dependent selections will be invalidated. Cancel preserves both drafts. Revalidate confirmed changes and send affected picks back to their owners. Do not create unsupported armies to fill an empty list.

### Army builder and review — APP-013, APP-014, APP-003 · armies, units, leaders

Pass to the owner. Choose 2–3 historical leaders available that year, inspect their abilities and costs, then choose one energy state (well rested, marched, tired) and one casualty state (minor, significant, major). Show how these choices affect prices and how many units will be affected. If the model leaves the result uncertain, describe that uncertainty. Apply the actual effects once when the engine initialises the force.

List available unit types, profile details, quantity and remaining historical allowance. Add or remove individual instances with stable labels such as “Infantry 2” matching the table. Keep a running total for units and leaders against the standard 100 points per side. Store costs in integer hundredths, sum exact values and round up each displayed unit price and the independently calculated army total. For example, two illustrative 2.25 point units display as 3 each and 5 together. Test exact totals of 99.99, 100 and 100.01. Do not sum rounded labels. Block overspend and explain which constraint fails.

Review the complete force with edit links and all validation failures before confirming. Pass to the second owner with a fresh private view. Both forces must validate against the same roster version before deployment. Use MECH-003 and MECH-004 for data, year bounds, limits, sourcing and proposal status.

### Entrances, readiness and arrival — APP-015, APP-016, APP-004 · deployment, movement

Ask players to mark A–D on each side, preferably on roads. For each owner in private, show every unit once with four choices, an unassigned count, edit and a final review. Require a choice for each unit. Lock privately, clear the screen and pass. Show only readiness to the other player. Preserve assignments through reload. Do not assume each letter can serve only one unit.

On the engine’s entry prompt, identify the unit and disclose its entrance only as permitted. Require the March Move checks below. Instruct placement and movement once, then acknowledge. Keep pending arrivals distinct from routed units. For a blocked entrance, render the approved options only. While unresolved, stop the prototype at a labelled case and preserve the state. Never silently substitute a different entrance or Standard Move.

## Resolve play

### Clock, actor and order sheet — APP-017, APP-018, APP-005 · activation, units

Show elapsed battle minutes and an hours/minutes equivalent. The intended 6–12 hours describe simulated duration, never a real timer or an automatic ending. Use the engine’s scheduled next activation, including ties and delays. At unit activation resolve rout **before** offering orders. If routed, instruct removal, remove future activations, check victory immediately and skip the order sheet. A surviving unit may still refuse **after** an order. Leaders never refuse.

On the owner’s sheet show identity, training, bravery, intensity, ranged and melee strengths, next activation, morale, energy, casualties, ammunition, cover and in-play status. Show temporary command effects and their source. Prompt for actual table facts when needed, including changes in light, medium or heavy cover. Keep unknown cover distinct from confirmed absence. Apply approved cover rules only.

List March Move, Standard Move, Fast Move, Rest, Light Fire, Sustained Fire, Volley Fire and Charge. Separate **unavailable** with a reason from **available but risky**. Show distance guidance in inches for movement. For attacks show morale as a percentage with green 75–100, yellow 50–74, red 25–49 and deep red 0–24. Test 0, 24, 25, 49, 50, 74, 75 and 100. Use the approved precision policy for fractions. Never promise success from the colour.

### Movement and Rest — APP-019 · movement

| Order | Input and validation | Resolution to show |
| --- | --- | --- |
| March Move | Desired inches. Check time since incoming fire against the training-dependent 60–120 battle minutes. Ask whether the **entire** path stays more than 12 inches from every enemy, including both endpoints. | Fastest move, normal energy use. Explain remaining wait or failed path check. Exactly 12 inches fails. |
| Standard Move | Desired inches, including under fire | Normal energy use. Show actual distance and time outcome. |
| Fast Move | Same distance choice, including under fire | Less time than Standard for equal distance, much higher energy cost. |
| Rest | No move or target | Show morale recovery and updated activation. |

A shorter order is likely to succeed. Longer moves risk refusal before movement or partway through. Display **actual** inches to move and where to stop, including a clear “Do not move” result. Never instruct players to move the requested distance before resolution. Test a path with safe endpoints passing 10 inches from an enemy and recovery just before and at the allowed time.

### Dice and fire — APP-021, APP-022 · rolls, fire

Use one roll prompt for every attack and Rally. Identify the rolling player and action. Offer physical 2d6 total entry (integers 2–12) or a device roll of two independent d6. Review physical input before submitting. The engine adds one independent hidden d6 exactly once per roll and uses 3d6. Return the visible dice or entered sum and permitted effects only. A retry must retrieve the same result. Check all 216 triples in MECH-001. Never infer a new roll from a re-render.

For ranged fire select an eligible enemy by table label, confirm target, measured range in inches and relevant cover. Explain disabled orders. Light Fire uses little ammunition and energy, inflicts few casualties and little morale loss, and delays the target. Sustained Fire spends more ammunition and causes minor losses, accumulating morale loss and delay. Volley Fire is costly in ammunition and energy and can cause major losses and severe morale damage. Show the permitted shooter outcome, then any private target update through handoff.

Record incoming fire for march recovery even when no casualty occurs. Handle loss of Volley, then Sustained, then Light Fire as ammunition declines. Apply morale penalties for the first two losses. Test crossing multiple thresholds and resupply without applying penalties on every render. Range effectiveness falls exponentially. Casualties reduce shooting linearly and melee effectiveness polynomially. Leave coefficients to MECH-005–MECH-007.

### Charge, response and melee — APP-023 · charge, rolls

1. Offer Charge separately. Select enemy, measure distance, ask whether the attack is frontal, flank or rear, and confirm the order. Resolve willingness and approach before promising contact.
2. For an eligible frontal response, pass to the defender. Show charge facts and choices to decline or fire. Longer approaches improve defensive fire. If accepted, resolve the required attack before contact. For flank or rear skip the response entirely. Never reveal the defender’s ammunition by displaying a private reason on the attacker’s screen.
3. Persist the reaction and return through a neutral handoff. Follow the engine if the approach ends early. At contact apply the attacker’s energy and intensity bonus and request the attacker’s melee roll. Do not reuse a defensive roll.
4. Show physical instructions, losses and any removal or follow-up prompt permitted by the ruling. Test closing the browser after defensive fire and before melee. Neither the defender’s expenditure nor roll can occur twice.

### Leader panel and army resources — APP-024, APP-025, APP-006 · leaders

Display identity, leadership, strategy, courage, health, next activation, command link and remaining army reserves and supplies. Show unavailable actions with reasons. When attached the only action is Leave a Unit. Light wounds prevent leading. Heavy wounds prevent both leading and Rally. Remove killed leaders. Use an explicit ruling for a wound during command.

| Action | Interaction and effect |
| --- | --- |
| Move | When unattached, show the 18-inch allowance and confirm tabletop movement. |
| Rally | Choose an eligible friendly unit and use the shared dice prompt. Leadership influences morale recovery. |
| Strategize | Review the friendly army affected. Show the temporary reduction in action times and expiry. Strategy governs effectiveness. |
| Reinforce | Select a recipient with casualties and check reserves. Ask “Is any enemy closer to this unit’s own board edge than this unit is?” Yes prevents reinforcement. Equal distance alone does not. Require a human answer. Replace casualties, spend reserves as approved and keep morale unchanged. |
| Supply | Select the recipient, check the shared supplies pool, restore ammunition, raise morale and refresh permitted fire orders. Leave reserves untouched. |
| Lead a Unit | Select an eligible unit. Link both records and show the morale and bravery benefit while attached. Courage affects bravery. |
| Leave a Unit | Show the attachment being ended and remove its temporary effects. Other orders become possible on later activations. |

Test two leaders consuming the same army pool, an exhausted pool, a cancelled order and an unaffected opposing army. A failed eligibility check must not spend resources.

### Results, history and victory — APP-020, APP-028 · activation, armies

Separate a private outcome from the shared instruction to move or remove a miniature. Summarise action, actual effect, permitted changes and next step. Acknowledge physical work without resolving the action again. Provide a read-only, filtered history for recovery. Never rebuild a prior private screen from a public log.

Start the blue/red progress bar at 50/50. Label both sides and show routed counts against approved starting totals so bar position cannot be confused with victory. Recompute on every rout. End immediately when a side routes 50% of opposing units under the approved counting policy. Suppress further prompts and show the winner, reason, counts, elapsed battle time and permitted summary. Acknowledge outstanding physical removal, return to the rulebook or confirm a new battle. Test unequal forces, odd totals and simultaneous outcomes after rulings.

## Implementation contracts

Keep the existing Vite and JavaScript reader. Suggested boundaries below are future files. The engine must also run under Node without window, storage, network or DOM access.

| Boundary | Responsibility and test |
| --- | --- |
| src/engine/ and versioned data | MECH-002–MECH-009. Validate profiles, create state, determine available actions, resolve commands, schedule events and project allowed views. Use injected random draws. Test inputs, outputs and boundary cases independently of screens. |
| src/battle/ | APP-009 onward. Render prompts from projections and collect human decisions. Keep uncommitted edits separate. Use existing styles, chapter IDs and accessible dialog behaviour. No formulas in click handlers. |
| Session adapter | APP-026, APP-027. Own the authoritative state and commit transitions locally. Render only a successfully stored projection. Keep private saves out of the service worker cache. |
| Development entry and CLI | SIM-001–SIM-007. Import the same engine. Keep scripts, scenario fixtures, detailed traces and experimental data outside the production import graph and public directory. Inspect dist and generated worker paths. |

### State and command protocol — MECH-011, MECH-012

- **Session** holds schema, rules, roster and model versions, battle ID, revision, phase, current battle minute, pending prompt, viewer, scheduled activations, temporary effects, victory state and a record of committed outcomes.
- **Army** holds side, year, profile IDs, chosen conditions, exact points, leaders, units, reserves, supplies and the approved starting denominator. **Piece** holds a unique instance ID, profile reference, status, current stats, next minute, attachments and effects. Include private entrance and arrival state for units, last incoming fire minute or absent, and health for leaders.
- **Prompt** names the responsible side, actor, allowed commands and needed table facts. **Command** carries a unique submission ID, expected revision, prompt ID, side, actor, action, target and relevant facts. Table facts include measured distance, path clearance, cover, facing and the human edge check. Require only applicable inputs. Record physical dice separately from generated dice.
- **Transition** validates prompt, actor, revision, eligibility and input before consuming randomness. Produce next state, ordered events, outcome and next prompt or terminal result. Repeated submission IDs return their prior outcome without drawing again. Reject stale or invalid input with a safe reason and no mutation. Recheck victory immediately on a rout. A pending reaction suspends its parent order.
- **Projection** takes state and viewer and returns only allowed data. Test with distinctive private values and search serialised views, DOM, accessible names, errors and history for leaks. Simulator replay may use complete synthetic traces. Never expose those through player help or export.

Example fixture for an already offered movement prompt, with illustrative IDs and distance only:

~~~json
{"submissionId":"s9","expectedRevision":8,"promptId":"p8","side":"blue","actor":"b2","action":"standardMove","facts":{"distanceInches":11}}
~~~

Script a partial refusal after 6 inches. Assert one stored order, an instruction to move 6 inches, one rescheduling and no duplicate event after retry. Supply a different result fixture without changing the screen. Real probabilities and time costs require approval.

### Offline lifecycle — APP-026, APP-027, APP-029

Keep the existing network-first reader and precache approved player assets and required roster versions. Store the session in IndexedDB separately from reader preferences. Persist setup confirmations, pending decisions, roll results and acknowledgements. In one read/write transaction check the saved revision and write state, events, random continuation and receipt together. Protect pending results during retry. A second tab must reload through handoff if its revision is stale.

If storage is unavailable, explain the limitation before starting. On failed write, keep the prior committed record, retain the pending result for retry and stop progression. On reload validate schema and pinned versions before resuming. Migrate a copy only with a tested path. If incompatible or corrupt, preserve the original and offer recovery information or explicit discard. Never silently start over or recalculate with newer stats. Pause returns to a neutral screen. Discarding a battle must not clear bookmarks.

## Decisions that block live play

| Owner | Cases to settle before integration |
| --- | --- |
| RULE-003, RULE-004, RULE-009 | Force legality, initial scheduling, leader arrival, blocked marches, ties, refusal timing, simultaneous defeat, which pieces count, odd denominators and how counts map to bar width. |
| RULE-005, RULE-009 | Measurement precision, cover changes and absence, target legality, facing, charge interruption, defensive costs and timing, melee aftermath, leader range, attachment conflicts and wounds. |
| RULE-007, RULE-008 | Disclosure by phase, public outcomes, entrance reveal, corrections after commitment and recovery from mistaken handoff. |
| MECH-003–MECH-007 | Approved profiles, cost rounding policy for calculations, starting effects, pool sizes, modifiers, duration, scheduling, stat curves, morale thresholds, wound chances and dice outcome tables. |

When a decision arrives, record its scope, source, examples and boundary tests. Refresh the affected task, player chapters, quick reference, engine fixtures and simulation baseline together. Do not make an unresolved choice the default just to complete a demo.

## Developer views and independent verification

**Scenario builder** (SIM-001, SIM-002, SIM-007). Choose versioned forces, starting conditions, terrain, range, facing, scripted policies, seed, run limit and side swap. Validate units, legal choices and termination bounds. Clone one profile to vary a single stat or cost. Preview the difference, reset or export the experiment without altering accepted profiles. Label illustrative data.

**Comparison and trial detail** (SIM-003–SIM-006). Show progress, cancel, sample size, paired wins by side, routs, casualties, duration, cost and uncertainty. Separate invalid, cancelled and unfinished trials. Select a trial to inspect inputs, seed, timed events and first divergence. Re-run via CLI and compare the full event stream. Save versioned baselines and tolerances. Identical profiles with sides exchanged provide a control. A different result warrants investigation before changing prices.

**Release evidence** (APP-030, APP-007, RULE-006, PROJ-003). Save reproducible cases, build revision, model version, device, observed result and linked defect IDs. Require independent players to follow the chapters without coaching. Compare their recorded rulings to the approved cases and engine trace.

| Exercise | Evidence to capture |
| --- | --- |
| Two players choose forces, edit year, lock distinct entrances and enter | Valid budget and labels, no cross-side disclosure, correct blocked entry and one placement per unit |
| Activate, rout, refuse, move partway, Rest and recover from fire | Clock and order sequence match the fixture. Removed actors never return. No wall-clock advance. |
| Fire through ammunition thresholds, Supply, charge from three facings, react and reload | Separate accepted rolls, no hidden total or leaked private detail, exactly one reaction where chosen |
| Attach, leave, suffer wounds, Rally, Strategize and Reinforce | Correct action restrictions, expiry and pools. Replacing casualties leaves morale unchanged. |
| Disconnect after first cache, restart mid-prompt, finish and start again | Same pending decision and outcome, correct winner, terminal lock, working help and intact reader preferences |
| Repeat a scripted battle in the CLI and comparison screen | Same versioned inputs and event sequence, documented discrepancies and no developer assets in the player build |
