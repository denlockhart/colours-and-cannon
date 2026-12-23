# What the game and apps need to do

[Project status and task IDs](../TASKS.md) · [Full rules](../src/rules.js) · [Quick reference](../src/reference.js)

Colours & Cannon is a phone-assisted tabletop game for Civil War and Napoleonic battles with 15 mm miniatures at regiment scale. Players move models, measure on the table and make decisions. The app teaches the rules and can run a complete shared-phone battle. Developer comparison tools remain future work.

## Purpose and direction

Keep the players’ attention on the table. A commander decides whether to risk a long move, measures it and moves the figures. The phone remembers previous fire, resolves willingness, reports where to stop and schedules the next activation. Success means two people can finish a battle using the phone and the published rules without external bookkeeping or a referee.

The first playable target is a shared phone, two historically compatible forces and a complete offline battle. The developer tools exist to test whether the same decisions give reproducible outcomes and whether unit prices reflect battlefield performance. Prefer a complete, independently tested battle over additional periods or speculative features. Keep the illustrated manual usable on its own.

The seven authorised revisions of 23 December 2026 introduced regiment-scale skirmishers, two fire types, unrestricted march distance, 0–1 stats, status circles, no shot tracking, and Rest that recovers energy as well as morale. They supersede the earlier march-distance, three-fire-order and magazine rules.

The [gameplay plan](gameplay.md) describes screens, contracts and release evidence. [TASKS.md](../TASKS.md) records what has actually shipped. Review both and this purpose on every change. Record approved changes of direction and their reasons here.

## Established rulings

Use the full chapters for exceptions. Preserve these distinctions in player examples, mechanics tests and simulations.

| Situation | Required behaviour |
| --- | --- |
| Building an army | A standard battle gives each side 100 points. Units and leaders cost points. Choose 2–3 leaders per army. The year limits armies, units and historical leaders. Foot troops fight as regiments. Skirmishers are an independent unit type. Starting energy and casualties affect cost and the number of affected units. Every stat is stored from 0 to 1 and shown as a whole-number percentage. |
| Arrival | Each side has entrances A–D, preferably on roads. Each unit secretly receives an entrance and enters by March Move. |
| Clock and victory | Activations use minutes from the start of battle. The intended 6–12 hours are in-game time. Victory comes from routing 50% of opposing units. |
| Morale | A unit may rout at activation before orders. It may refuse after an order, including partway through a longer move. Leaders never refuse an available order. Rest restores morale and energy. |
| Movement | Suggested distances are guidance. A March Move has no minimum distance from the enemy. After fire, wait 1–2 hours of battle time. Better-trained units can march sooner. |
| Dice and combat | Attacks and Rally use two player dice and one hidden die. The only fire types are Light Fire and Volley Fire. Charge is a separate action. Defensive fire is optional, improves with charge distance and is unavailable against flank or rear charges. Energy and intensity affect the attacker’s melee bonus. |
| Resources | Reinforce replaces casualties without restoring morale. Supply raises morale. Keep supplies and reserves separate. Units do not track remaining shots. |
| Reinforcement position | Players check that no enemy is closer to the receiving unit’s own board edge than the receiving unit is. Do not automate this tabletop judgement. |
| Leaders | A leader can move 18 inches when not leading a unit. While attached, the only action is Leave a Unit. Light wounds prevent leading. Heavy wounds prevent leading and rallying. Death removes the leader. |

## Player app requirements

- Keep the rulebook available on a phone and offline. Retain the network-first service worker and single-page navigation. Keep secret information out of the opponent’s view, including during device handoffs.
- Filter historical rosters by year and constrain composition. Unit costs have up to two decimal places. Round **up** only when displaying the unit or army total. Avoid text entry. Offer a suggested number and adjustments of −5, −1, +1 and +5.
- Track stats, announce the next activation, and distinguish permitted actions from likely willingness. Show movement guidance in inches. On the unit card, show morale, energy and casualties as coloured circles: green 75–100, yellow 50–74, red 25–49 and dark red 0–24. Casualties invert the scale so a fresh unit is green. Keep percentages readable independently of colour.
- Accept physical 2d6 results or roll in the app. Keep the third die hidden. Prompt for flank or rear charges and explain the reasons for available actions with discreet help.
- Stop activating routed units. The blue and red rout display starts at 50/50 and changes as units rout. The initial display does not mean either side has won.

## Mechanics and developer tools

The rules specify relationships, including exponential range falloff, linear degradation of shooting with casualties and polynomial degradation of melee with casualties. The first playable coefficients are recorded in [model.md](model.md) as `playable-1`. Later balance review can revise those numbers. Developer comparison tools remain planned. Track outstanding work in [TASKS.md](../TASKS.md).

Plan one shared engine so a developer can reproduce a player outcome with the same inputs. Separate random draws from the screen, keep test data identifiable and preserve a replayable record of simulation inputs. A developer-only UI and CLI should compare unit types, stat profiles and point costs. Change one variable at a time, use paired scenarios with sides exchanged, and report uncertainty and unfinished battles. A simulation finding is a reason to review a rule or price. It does not automatically change the game.
