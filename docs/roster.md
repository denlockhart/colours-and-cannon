# Historical roster

[Purpose](design.md) · [Playable model](model.md) · [Tasks](../TASKS.md)

`src/engine/roster.js` is the playable roster for `period-2`. Names, nationality and active years follow the commanders’ Wikipedia biographies, the Wikipedia lists of Marshals of the First French Empire and Spanish generals of the Peninsular War, David Chandler’s *The Campaigns of Napoleon*, and Digby Smith’s *The Greenhill Napoleonic Wars Data Book*. Civil War names follow the standard army-command biographies for Grant, Lee and their contemporaries.

Stats and prices are playable estimates from reputation. They are not a claim of tournament balance. Unit prices are about half the first starter set so a 100-point battle can field more regiments. Leader prices stay in the previous band.

## Years and armies

Supported years: 1805, 1806, 1807, 1809, 1812, 1813, 1814, 1815, 1861–1865.

| Army | Years | Notes |
| --- | --- | --- |
| France | 1805–1815 listed years | Grande Armée line, voltigeurs, cuirassiers, foot artillery |
| Britain | 1809, 1812–1815 | Peninsular and Waterloo forces |
| Prussia | 1806–1807, 1813–1815 | Absent as a field army in 1809 and 1812 in this roster |
| Austria | 1805, 1809, 1813–1815 | |
| Russia | 1805–1807, 1812–1815 | |
| Spain | 1809, 1812–1814 | Peninsular War |
| Portugal | 1809, 1812–1814 | Includes Portuguese commanders of the reformed army |
| Ottoman Empire | 1805–1812 listed years | Russo-Turkish War period |
| Bavaria | 1805–1807, 1809, 1812–1813 | Confederation of the Rhine contingent |
| United States | 1861–1865 | |
| Confederate States | 1861–1865 | |

Each army has foot, independent skirmishers, cavalry and artillery. Leaders are filtered by the chosen year. A commander appears only in years when they held field command.

## Display colours

Army primaries live in `src/engine/colors.js`. They are distinct from the status reds `#b4332a` and `#6d1614` used for casualties and low energy. If two chosen armies clash, the second seat uses its alternate shade.
