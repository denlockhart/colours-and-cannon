# First playable numerical model

[Purpose](design.md) · [Gameplay plan](gameplay.md) · [Tasks](../TASKS.md)

This note records the working numbers used by the shared engine in `src/engine/`. Stats live on a 0–1 scale, stored to two decimal places. Player cards show `clamp(round(v × 9) + 1, 1, 10)`. Developer views keep the exact decimal and percentage. Point costs use an integer hundredths ledger and round up only when a unit price or army total is displayed.

The model version is `playable-2`. It is sufficient for a complete offline battle. Later balance review can change coefficients without restoring removed rules.

## Authorised rule changes

These rulings supersede the earlier published text.

1. The game is fought at regiment scale. Skirmishers are an independent unit type, distinct from foot troop regiments.
2. The only fire types are Light Fire and Volley Fire.
3. A March Move has no minimum distance from the enemy. The remaining march limit is the wait after incoming fire.
4. Every stat is stored from 0 to 1 and shown on cards as a whole number from 1 to 10.
5. The unit card shows morale, energy and casualties as coloured circles: green, yellow, red or dark red. Core stats use an army-coloured ring.
8. Entrances are numbered 1–4. Unknown cover is treated as none.
9. Unit prices are about half the first starter set.
6. Units do not track remaining shots or magazines. Fire orders are limited by energy, range and unit type.
7. Rest recovers both morale and energy.

## Timing and condition

- After incoming fire, a unit waits `120 − 60 × training` battle minutes before it may march. Training 0 waits 120 minutes; training 1 waits 60 minutes.
- Rest takes 30 minutes before training and energy modifiers, restores 0.18 morale and 0.22 energy, and does not move the unit.
- Suggested distances are guidance: March 12 inches, Standard 8, Fast 8, Charge 12. Players may order a shorter or longer move.
- Action time falls as training and energy rise. A Strategize order multiplies friendly action times for a limited period set by Strategy.

## Combat

- Light Fire and Volley Fire both use the shared 3d6 procedure. Effectiveness falls as `e^(−range/24)` and is reduced by cover.
- Casualties reduce shooting linearly and melee on a square of remaining strength.
- A frontal charge may draw Light Fire or Volley Fire from the defender. Flank and rear charges skip that response.
- The charging unit gains a melee bonus from energy and intensity.
- Supply spends one shared supply and restores 0.10 morale. Reinforce spends one reserve, replaces 0.20 casualties and leaves morale unchanged.

## Victory and disclosure

A side wins when it has routed at least half of the opposing starting units. The check uses the starting count, so three units require two routs. The hidden die, seed and opposing private stats stay out of player projections.

## Starter roster

`src/engine/roster.js` provides France, Britain, Prussia, Austria, Russia, Spain, Portugal, the Ottoman Empire, Bavaria, the United States and the Confederate States. Each army has foot regiments, independent skirmishers, cavalry and artillery, plus historical leaders. Sources and year coverage are in [roster.md](roster.md). Values are the playable set, not a claim of final tournament balance.
