/** Historical roster for Napoleonic and Civil War forces.
 *
 * Profiles use the 0–1 stat scale. Costs are stored in hundredths of a point.
 * Unit prices are about half the first starter set so a 100-point battle can
 * field more regiments. Leader prices stay in the previous band.
 *
 * Sources for names, nationality and active years: Wikipedia biographies of
 * the named commanders; David Chandler, The Campaigns of Napoleon (1966);
 * Digby Smith, The Greenhill Napoleonic Wars Data Book (1998); Wikipedia
 * “List of Marshals of the First French Empire” and “List of Spanish generals
 * of the Peninsular War”. Stats are playable estimates from reputation, not
 * tournament ratings. See docs/roster.md.
 */

import { MODEL } from './model.js'
import { ARMY_COLORS } from './colors.js'
import { toHundredths } from './numbers.js'

export const YEARS = [1805, 1806, 1807, 1809, 1812, 1813, 1814, 1815, 1861, 1862, 1863, 1864, 1865]

const NAP = [1805, 1806, 1807, 1809, 1812, 1813, 1814, 1815]
const CW = [1861, 1862, 1863, 1864, 1865]

export const ARMIES = [
  { id: 'france', name: 'France', period: 'napoleonic', years: NAP, colors: ARMY_COLORS.france },
  { id: 'britain', name: 'Britain', period: 'napoleonic', years: [1809, 1812, 1813, 1814, 1815], colors: ARMY_COLORS.britain },
  { id: 'prussia', name: 'Prussia', period: 'napoleonic', years: [1806, 1807, 1813, 1814, 1815], colors: ARMY_COLORS.prussia },
  { id: 'austria', name: 'Austria', period: 'napoleonic', years: [1805, 1809, 1813, 1814, 1815], colors: ARMY_COLORS.austria },
  { id: 'russia', name: 'Russia', period: 'napoleonic', years: [1805, 1806, 1807, 1812, 1813, 1814, 1815], colors: ARMY_COLORS.russia },
  { id: 'spain', name: 'Spain', period: 'napoleonic', years: [1809, 1812, 1813, 1814], colors: ARMY_COLORS.spain },
  { id: 'portugal', name: 'Portugal', period: 'napoleonic', years: [1809, 1812, 1813, 1814], colors: ARMY_COLORS.portugal },
  { id: 'ottoman', name: 'Ottoman Empire', period: 'napoleonic', years: [1805, 1806, 1807, 1809, 1812], colors: ARMY_COLORS.ottoman },
  { id: 'bavaria', name: 'Bavaria', period: 'napoleonic', years: [1805, 1806, 1807, 1809, 1812, 1813], colors: ARMY_COLORS.bavaria },
  { id: 'union', name: 'United States', period: 'civil-war', years: CW, colors: ARMY_COLORS.union },
  { id: 'confederacy', name: 'Confederate States', period: 'civil-war', years: CW, colors: ARMY_COLORS.confederacy },
]

const unit = (id, army, name, type, years, stats, cost, limit) => ({
  id, army, name, type, years, limit,
  scale: type === 'skirmisher' ? 'independent' : 'regiment',
  costHundredths: toHundredths(cost),
  ...stats,
})

const half = cost => Math.round(cost * 50) / 100

export const UNITS = [
  unit('fr-line', 'france', 'Line Infantry', 'foot', NAP,
    { bravery: 0.62, training: 0.64, intensity: 0.58, ranged: 0.60, melee: 0.63 }, half(12.5), 8),
  unit('fr-voltigeur', 'france', 'Voltigeurs', 'skirmisher', NAP,
    { bravery: 0.58, training: 0.72, intensity: 0.70, ranged: 0.66, melee: 0.42 }, half(8), 4),
  unit('fr-cuirassier', 'france', 'Cuirassiers', 'cavalry', NAP,
    { bravery: 0.70, training: 0.68, intensity: 0.74, ranged: 0.18, melee: 0.82 }, half(16), 3),
  unit('fr-guard-arty', 'france', 'Foot Artillery', 'artillery', NAP,
    { bravery: 0.60, training: 0.70, intensity: 0.50, ranged: 0.84, melee: 0.28 }, half(15.5), 3),

  unit('br-line', 'britain', 'Line Infantry', 'foot', [1809, 1812, 1813, 1814, 1815],
    { bravery: 0.68, training: 0.74, intensity: 0.55, ranged: 0.72, melee: 0.64 }, half(13.25), 8),
  unit('br-rifle', 'britain', 'Riflemen', 'skirmisher', [1809, 1812, 1813, 1814, 1815],
    { bravery: 0.64, training: 0.78, intensity: 0.68, ranged: 0.80, melee: 0.40 }, half(8.75), 4),
  unit('br-hvy-cav', 'britain', 'Heavy Cavalry', 'cavalry', [1809, 1812, 1813, 1814, 1815],
    { bravery: 0.72, training: 0.66, intensity: 0.70, ranged: 0.16, melee: 0.80 }, half(16.5), 3),
  unit('br-arty', 'britain', 'Foot Artillery', 'artillery', [1809, 1812, 1813, 1814, 1815],
    { bravery: 0.62, training: 0.72, intensity: 0.48, ranged: 0.82, melee: 0.26 }, half(15.25), 3),

  unit('pr-line', 'prussia', 'Musketeers', 'foot', [1806, 1807, 1813, 1814, 1815],
    { bravery: 0.64, training: 0.70, intensity: 0.56, ranged: 0.66, melee: 0.62 }, 6.4, 8),
  unit('pr-jager', 'prussia', 'Jägers', 'skirmisher', [1806, 1807, 1813, 1814, 1815],
    { bravery: 0.60, training: 0.74, intensity: 0.66, ranged: 0.74, melee: 0.38 }, 4.2, 4),
  unit('pr-cuir', 'prussia', 'Cuirassiers', 'cavalry', [1806, 1807, 1813, 1814, 1815],
    { bravery: 0.68, training: 0.64, intensity: 0.70, ranged: 0.16, melee: 0.78 }, 8.1, 3),
  unit('pr-arty', 'prussia', 'Foot Artillery', 'artillery', [1806, 1807, 1813, 1814, 1815],
    { bravery: 0.60, training: 0.68, intensity: 0.48, ranged: 0.80, melee: 0.26 }, 7.6, 3),

  unit('au-line', 'austria', 'German Infantry', 'foot', [1805, 1809, 1813, 1814, 1815],
    { bravery: 0.60, training: 0.62, intensity: 0.52, ranged: 0.60, melee: 0.60 }, 6.1, 8),
  unit('au-grenzer', 'austria', 'Grenzers', 'skirmisher', [1805, 1809, 1813, 1814, 1815],
    { bravery: 0.62, training: 0.66, intensity: 0.68, ranged: 0.70, melee: 0.44 }, 4.3, 4),
  unit('au-cuir', 'austria', 'Cuirassiers', 'cavalry', [1805, 1809, 1813, 1814, 1815],
    { bravery: 0.68, training: 0.64, intensity: 0.68, ranged: 0.16, melee: 0.78 }, 8, 3),
  unit('au-arty', 'austria', 'Artillery', 'artillery', [1805, 1809, 1813, 1814, 1815],
    { bravery: 0.60, training: 0.70, intensity: 0.48, ranged: 0.82, melee: 0.26 }, 7.7, 3),

  unit('ru-line', 'russia', 'Musketeers', 'foot', [1805, 1806, 1807, 1812, 1813, 1814, 1815],
    { bravery: 0.70, training: 0.58, intensity: 0.54, ranged: 0.58, melee: 0.68 }, 6.2, 8),
  unit('ru-jager', 'russia', 'Jägers', 'skirmisher', [1805, 1806, 1807, 1812, 1813, 1814, 1815],
    { bravery: 0.64, training: 0.66, intensity: 0.64, ranged: 0.68, melee: 0.42 }, 4.1, 4),
  unit('ru-hussar', 'russia', 'Hussars', 'cavalry', [1805, 1806, 1807, 1812, 1813, 1814, 1815],
    { bravery: 0.66, training: 0.60, intensity: 0.72, ranged: 0.20, melee: 0.74 }, 7.6, 3),
  unit('ru-arty', 'russia', 'Artillery', 'artillery', [1805, 1806, 1807, 1812, 1813, 1814, 1815],
    { bravery: 0.62, training: 0.64, intensity: 0.48, ranged: 0.80, melee: 0.26 }, 7.5, 3),

  unit('sp-line', 'spain', 'Line Infantry', 'foot', [1809, 1812, 1813, 1814],
    { bravery: 0.58, training: 0.52, intensity: 0.56, ranged: 0.56, melee: 0.58 }, 5.6, 8),
  unit('sp-guer', 'spain', 'Light Infantry', 'skirmisher', [1809, 1812, 1813, 1814],
    { bravery: 0.60, training: 0.58, intensity: 0.70, ranged: 0.64, melee: 0.42 }, 3.9, 4),
  unit('sp-cav', 'spain', 'Cavalry', 'cavalry', [1809, 1812, 1813, 1814],
    { bravery: 0.56, training: 0.50, intensity: 0.62, ranged: 0.18, melee: 0.64 }, 7.1, 3),
  unit('sp-arty', 'spain', 'Artillery', 'artillery', [1809, 1812, 1813, 1814],
    { bravery: 0.56, training: 0.54, intensity: 0.46, ranged: 0.74, melee: 0.22 }, 7.1, 3),

  unit('pt-line', 'portugal', 'Line Infantry', 'foot', [1809, 1812, 1813, 1814],
    { bravery: 0.62, training: 0.66, intensity: 0.54, ranged: 0.64, melee: 0.60 }, 6, 8),
  unit('pt-cac', 'portugal', 'Caçadores', 'skirmisher', [1809, 1812, 1813, 1814],
    { bravery: 0.62, training: 0.72, intensity: 0.68, ranged: 0.74, melee: 0.40 }, 4.2, 4),
  unit('pt-cav', 'portugal', 'Cavalry', 'cavalry', [1809, 1812, 1813, 1814],
    { bravery: 0.58, training: 0.56, intensity: 0.62, ranged: 0.18, melee: 0.66 }, 7.2, 3),
  unit('pt-arty', 'portugal', 'Artillery', 'artillery', [1809, 1812, 1813, 1814],
    { bravery: 0.58, training: 0.64, intensity: 0.46, ranged: 0.78, melee: 0.24 }, 7.3, 3),

  unit('ot-line', 'ottoman', 'Nizam Infantry', 'foot', [1805, 1806, 1807, 1809, 1812],
    { bravery: 0.60, training: 0.50, intensity: 0.58, ranged: 0.54, melee: 0.62 }, 5.5, 8),
  unit('ot-skirm', 'ottoman', 'Irregular Foot', 'skirmisher', [1805, 1806, 1807, 1809, 1812],
    { bravery: 0.58, training: 0.48, intensity: 0.66, ranged: 0.60, melee: 0.44 }, 3.7, 4),
  unit('ot-sipahi', 'ottoman', 'Sipahi Cavalry', 'cavalry', [1805, 1806, 1807, 1809, 1812],
    { bravery: 0.62, training: 0.50, intensity: 0.70, ranged: 0.22, melee: 0.70 }, 7.3, 3),
  unit('ot-arty', 'ottoman', 'Artillery', 'artillery', [1805, 1806, 1807, 1809, 1812],
    { bravery: 0.56, training: 0.52, intensity: 0.46, ranged: 0.72, melee: 0.22 }, 7, 3),

  unit('by-line', 'bavaria', 'Line Infantry', 'foot', [1805, 1806, 1807, 1809, 1812, 1813],
    { bravery: 0.62, training: 0.64, intensity: 0.56, ranged: 0.62, melee: 0.62 }, 6.1, 8),
  unit('by-light', 'bavaria', 'Light Infantry', 'skirmisher', [1805, 1806, 1807, 1809, 1812, 1813],
    { bravery: 0.58, training: 0.68, intensity: 0.66, ranged: 0.68, melee: 0.40 }, 4.1, 4),
  unit('by-cav', 'bavaria', 'Cavalry', 'cavalry', [1805, 1806, 1807, 1809, 1812, 1813],
    { bravery: 0.64, training: 0.62, intensity: 0.68, ranged: 0.18, melee: 0.74 }, 7.7, 3),
  unit('by-arty', 'bavaria', 'Artillery', 'artillery', [1805, 1806, 1807, 1809, 1812, 1813],
    { bravery: 0.60, training: 0.66, intensity: 0.48, ranged: 0.80, melee: 0.26 }, 7.5, 3),

  unit('us-inf', 'union', 'Infantry Regiment', 'foot', CW,
    { bravery: 0.60, training: 0.58, intensity: 0.56, ranged: 0.64, melee: 0.58 }, half(12), 8),
  unit('us-sharp', 'union', 'Sharpshooters', 'skirmisher', CW,
    { bravery: 0.62, training: 0.70, intensity: 0.66, ranged: 0.78, melee: 0.38 }, half(8.5), 4),
  unit('us-cav', 'union', 'Cavalry Regiment', 'cavalry', CW,
    { bravery: 0.58, training: 0.55, intensity: 0.64, ranged: 0.42, melee: 0.66 }, half(14.5), 3),
  unit('us-arty', 'union', 'Field Artillery', 'artillery', CW,
    { bravery: 0.60, training: 0.62, intensity: 0.46, ranged: 0.80, melee: 0.24 }, half(15), 3),

  unit('cs-inf', 'confederacy', 'Infantry Regiment', 'foot', CW,
    { bravery: 0.66, training: 0.56, intensity: 0.68, ranged: 0.62, melee: 0.64 }, half(12.25), 8),
  unit('cs-sharp', 'confederacy', 'Sharpshooters', 'skirmisher', CW,
    { bravery: 0.64, training: 0.68, intensity: 0.72, ranged: 0.76, melee: 0.40 }, half(8.25), 4),
  unit('cs-cav', 'confederacy', 'Cavalry Regiment', 'cavalry', CW,
    { bravery: 0.64, training: 0.58, intensity: 0.74, ranged: 0.40, melee: 0.70 }, half(14.75), 3),
  unit('cs-arty', 'confederacy', 'Field Artillery', 'artillery', CW,
    { bravery: 0.58, training: 0.54, intensity: 0.48, ranged: 0.76, melee: 0.22 }, half(14.5), 3),
]

const leader = (id, army, name, years, leadership, strategy, courage, cost) => ({
  id, army, name, years, leadership, strategy, courage, costHundredths: toHundredths(cost),
})

export const LEADERS = [
  leader('napoleon', 'france', 'Napoleon Bonaparte', NAP, 0.92, 0.90, 0.84, 14),
  leader('ney', 'france', 'Michel Ney', NAP, 0.78, 0.62, 0.90, 10),
  leader('davout', 'france', 'Louis-Nicolas Davout', [1805, 1806, 1807, 1809, 1812, 1813, 1814], 0.86, 0.84, 0.76, 11.5),
  leader('soult', 'france', 'Jean-de-Dieu Soult', NAP, 0.74, 0.76, 0.70, 9.25),
  leader('lannes', 'france', 'Jean Lannes', [1805, 1806, 1807, 1809], 0.84, 0.72, 0.92, 11.25),
  leader('massena', 'france', 'André Masséna', [1805, 1806, 1807, 1809, 1812], 0.82, 0.80, 0.78, 11),
  leader('berthier', 'france', 'Louis-Alexandre Berthier', NAP, 0.70, 0.88, 0.58, 10.5),
  leader('murat', 'france', 'Joachim Murat', [1805, 1806, 1807, 1809, 1812, 1813], 0.72, 0.60, 0.88, 9.75),
  leader('bessieres', 'france', 'Jean-Baptiste Bessières', [1805, 1806, 1807, 1809, 1812], 0.74, 0.66, 0.80, 9.5),
  leader('marmont', 'france', 'Auguste de Marmont', [1805, 1809, 1812, 1813, 1814], 0.70, 0.74, 0.68, 9),
  leader('oudinot', 'france', 'Nicolas Oudinot', NAP, 0.72, 0.64, 0.82, 9.25),
  leader('victor', 'france', 'Claude Victor-Perrin', [1807, 1809, 1812, 1813, 1814], 0.70, 0.66, 0.76, 8.75),
  leader('mortier', 'france', 'Édouard Mortier', NAP, 0.72, 0.68, 0.74, 9),
  leader('saintcyr', 'france', 'Laurent Gouvion Saint-Cyr', [1805, 1809, 1812, 1813], 0.76, 0.82, 0.64, 10),
  leader('suchet', 'france', 'Louis-Gabriel Suchet', [1809, 1812, 1813, 1814], 0.80, 0.82, 0.72, 10.75),
  leader('grouchy', 'france', 'Emmanuel de Grouchy', [1812, 1813, 1814, 1815], 0.68, 0.64, 0.70, 8.5),
  leader('augereau', 'france', 'Pierre Augereau', [1805, 1806, 1807, 1809, 1813, 1814], 0.70, 0.62, 0.78, 8.75),
  leader('macdonald', 'france', 'Étienne Macdonald', [1809, 1812, 1813, 1814], 0.74, 0.72, 0.74, 9.5),

  leader('wellington', 'britain', 'Duke of Wellington', [1809, 1812, 1813, 1814, 1815], 0.88, 0.90, 0.78, 13.5),
  leader('picton', 'britain', 'Thomas Picton', [1809, 1812, 1813, 1814, 1815], 0.76, 0.64, 0.86, 9.5),
  leader('uxbridge', 'britain', 'Lord Uxbridge', [1815], 0.74, 0.70, 0.80, 9.75),
  leader('hill', 'britain', 'Rowland Hill', [1809, 1812, 1813, 1814, 1815], 0.72, 0.74, 0.72, 9),
  leader('moore', 'britain', 'John Moore', [1809], 0.82, 0.80, 0.78, 11),
  leader('graham', 'britain', 'Thomas Graham', [1809, 1812, 1813, 1814], 0.76, 0.72, 0.80, 9.75),
  leader('beresford', 'britain', 'William Beresford', [1809, 1812, 1813, 1814], 0.70, 0.68, 0.72, 9),
  leader('cotton', 'britain', 'Stapleton Cotton', [1809, 1812, 1813, 1814], 0.72, 0.66, 0.78, 9.25),
  leader('cole', 'britain', 'Lowry Cole', [1809, 1812, 1813, 1814], 0.70, 0.66, 0.74, 8.75),
  leader('pakenham', 'britain', 'Edward Pakenham', [1812, 1813, 1814], 0.74, 0.64, 0.82, 9.25),
  leader('craufurd', 'britain', 'Robert Craufurd', [1809, 1812], 0.78, 0.70, 0.84, 10),
  leader('hope', 'britain', 'John Hope', [1813, 1814], 0.72, 0.70, 0.74, 9),

  leader('blucher', 'prussia', 'Gebhard Leberecht von Blücher', [1806, 1807, 1813, 1814, 1815], 0.84, 0.70, 0.90, 12),
  leader('gneisenau', 'prussia', 'August von Gneisenau', [1807, 1813, 1814, 1815], 0.78, 0.88, 0.70, 11.25),
  leader('scharnhorst', 'prussia', 'Gerhard von Scharnhorst', [1806, 1807, 1813], 0.76, 0.86, 0.68, 11),
  leader('yorck', 'prussia', 'Ludwig Yorck von Wartenburg', [1812, 1813, 1814], 0.74, 0.72, 0.76, 9.5),
  leader('bulow', 'prussia', 'Friedrich Wilhelm von Bülow', [1813, 1814, 1815], 0.76, 0.74, 0.74, 9.75),
  leader('kleist', 'prussia', 'Friedrich von Kleist', [1813, 1814, 1815], 0.72, 0.70, 0.72, 9),
  leader('tauentzien', 'prussia', 'Bogislav von Tauentzien', [1806, 1813, 1814], 0.68, 0.66, 0.70, 8.5),
  leader('ziethen', 'prussia', 'Hans Ernst von Zieten', [1813, 1814, 1815], 0.74, 0.68, 0.78, 9.25),
  leader('lestoq', 'prussia', 'Anton Wilhelm von L\'Estocq', [1806, 1807], 0.70, 0.68, 0.72, 8.75),
  leader('borstell', 'prussia', 'Ludwig von Borstell', [1813, 1814, 1815], 0.70, 0.66, 0.76, 8.75),

  leader('charles', 'austria', 'Archduke Charles', [1805, 1809, 1813], 0.84, 0.86, 0.74, 12.25),
  leader('schwarzenberg', 'austria', 'Karl Philipp of Schwarzenberg', [1805, 1812, 1813, 1814, 1815], 0.76, 0.80, 0.68, 10.75),
  leader('radetzky', 'austria', 'Joseph Radetzky', [1805, 1809, 1813, 1814, 1815], 0.78, 0.76, 0.74, 10.25),
  leader('bellegarde', 'austria', 'Heinrich von Bellegarde', [1805, 1809, 1813, 1814, 1815], 0.72, 0.74, 0.66, 9.25),
  leader('hiller', 'austria', 'Johann von Hiller', [1809], 0.70, 0.68, 0.74, 8.75),
  leader('mack', 'austria', 'Karl Mack von Leiberich', [1805], 0.52, 0.58, 0.50, 7.5),
  leader('gyulai', 'austria', 'Ignác Gyulay', [1809, 1813, 1814], 0.68, 0.66, 0.70, 8.5),
  leader('klenau', 'austria', 'Johann von Klenau', [1809, 1813], 0.70, 0.68, 0.72, 8.75),
  leader('liechtenstein', 'austria', 'Johann I of Liechtenstein', [1805, 1809], 0.72, 0.70, 0.74, 9),
  leader('colloredo', 'austria', 'Hieronymus von Colloredo-Mansfeld', [1809, 1813, 1814], 0.70, 0.68, 0.76, 8.75),
  leader('bianchi', 'austria', 'Vinzenz Ferrerius Bianchi', [1813, 1814, 1815], 0.72, 0.70, 0.74, 9),

  leader('kutuzov', 'russia', 'Mikhail Kutuzov', [1805, 1812, 1813], 0.82, 0.84, 0.70, 12),
  leader('barclay', 'russia', 'Michael Andreas Barclay de Tolly', [1807, 1812, 1813, 1814, 1815], 0.80, 0.82, 0.72, 11.25),
  leader('langenau', 'russia', 'Louis Alexandre Andrault de Langeron', [1813, 1814, 1815], 0.72, 0.70, 0.70, 9),
  leader('bagration', 'russia', 'Pyotr Bagration', [1805, 1806, 1807, 1812], 0.82, 0.72, 0.90, 11.5),
  leader('bennigsen', 'russia', 'Levin August von Bennigsen', [1806, 1807, 1812, 1813], 0.74, 0.76, 0.70, 10),
  leader('wittgenstein', 'russia', 'Peter Wittgenstein', [1812, 1813, 1814], 0.74, 0.72, 0.74, 9.5),
  leader('miloradovich', 'russia', 'Mikhail Miloradovich', [1805, 1812, 1813, 1814], 0.76, 0.64, 0.88, 10),
  leader('dokhturov', 'russia', 'Dmitry Dokhturov', [1805, 1807, 1812, 1813], 0.74, 0.68, 0.80, 9.5),
  leader('tormasov', 'russia', 'Alexander Tormasov', [1812, 1813], 0.70, 0.70, 0.68, 8.75),
  leader('platov', 'russia', 'Matvei Platov', [1807, 1812, 1813, 1814], 0.72, 0.64, 0.84, 9.25),
  leader('osten', 'russia', 'Fabian Osten-Sacken', [1813, 1814], 0.72, 0.70, 0.74, 9),
  leader('raevsky', 'russia', 'Nikolay Raevsky', [1812, 1813, 1814], 0.78, 0.70, 0.84, 10),

  leader('castanos', 'spain', 'Francisco Javier Castaños', [1809, 1812, 1813], 0.74, 0.72, 0.70, 9.5),
  leader('cuesta', 'spain', 'Gregorio de la Cuesta', [1809], 0.58, 0.54, 0.64, 7.5),
  leader('blake', 'spain', 'Joaquín Blake', [1809, 1812], 0.66, 0.64, 0.68, 8.25),
  leader('palafox', 'spain', 'José de Palafox', [1809], 0.70, 0.58, 0.86, 8.75),
  leader('ballesteros', 'spain', 'Francisco Ballesteros', [1812, 1813], 0.68, 0.64, 0.74, 8.5),
  leader('freire', 'spain', 'Manuel Freire', [1813, 1814], 0.70, 0.68, 0.72, 8.75),
  leader('girón', 'spain', 'Pedro Agustín Girón', [1812, 1813, 1814], 0.68, 0.66, 0.72, 8.5),
  leader('espana', 'spain', 'Carlos de España', [1812, 1813, 1814], 0.70, 0.66, 0.76, 8.75),
  leader('morillo', 'spain', 'Pablo Morillo', [1812, 1813, 1814], 0.72, 0.68, 0.78, 9),
  leader('alarcon', 'spain', 'José Pascual de Zayas', [1812, 1813], 0.68, 0.64, 0.74, 8.25),

  leader('forjaz', 'portugal', 'Miguel Pereira Forjaz', [1809, 1812, 1813, 1814], 0.70, 0.78, 0.60, 9),
  leader('silveira', 'portugal', 'Francisco da Silveira', [1809, 1812], 0.66, 0.62, 0.72, 8.25),
  leader('lecor', 'portugal', 'Carlos Lecor', [1809, 1812, 1813, 1814], 0.68, 0.66, 0.70, 8.5),
  leader('gomes', 'portugal', 'Gomes Freire de Andrade', [1809], 0.70, 0.66, 0.74, 8.75),
  leader('leite', 'portugal', 'Francisco de Paula Leite', [1809, 1812, 1813], 0.66, 0.64, 0.70, 8.25),
  leader('bacelar', 'portugal', 'Manuel Pinto de Morais Bacelar', [1809, 1812, 1813, 1814], 0.68, 0.66, 0.72, 8.5),
  leader('freire-pt', 'portugal', 'Bernardim Freire de Andrade', [1809], 0.62, 0.58, 0.66, 7.75),
  leader('moura', 'portugal', 'José Maria de Moura', [1809, 1812, 1813, 1814], 0.66, 0.64, 0.70, 8.25),

  leader('alemdar', 'ottoman', 'Alemdar Mustafa Pasha', [1806, 1807, 1809], 0.70, 0.68, 0.78, 9),
  leader('yusuf', 'ottoman', 'Yusuf Ziya Pasha', [1805, 1806, 1807, 1809], 0.64, 0.66, 0.62, 8),
  leader('husrev', 'ottoman', 'Koca Hüsrev Mehmed Pasha', [1805, 1806, 1807, 1809, 1812], 0.66, 0.70, 0.64, 8.5),
  leader('hurshid', 'ottoman', 'Hurshid Ahmed Pasha', [1809, 1812], 0.68, 0.66, 0.70, 8.5),
  leader('pehlivan', 'ottoman', 'Pehlivan Ibrahim Pasha', [1809, 1812], 0.66, 0.60, 0.76, 8.25),
  leader('kör', 'ottoman', 'Kör Yusuf Ziyaüddin Pasha', [1805, 1806, 1807], 0.62, 0.64, 0.60, 7.75),
  leader('ebubekir', 'ottoman', 'Ebubekir Pasha', [1806, 1807, 1809], 0.60, 0.58, 0.66, 7.5),
  leader('laz', 'ottoman', 'Laz Aziz Ahmed Pasha', [1809, 1812], 0.64, 0.60, 0.72, 8),

  leader('wrede', 'bavaria', 'Karl Philipp von Wrede', [1805, 1806, 1807, 1809, 1812, 1813], 0.78, 0.76, 0.80, 10.5),
  leader('deroy', 'bavaria', 'Bernhard Erasmus von Deroy', [1805, 1806, 1807, 1809, 1812], 0.74, 0.70, 0.76, 9.5),
  leader('raglovich', 'bavaria', 'Clemens von Raglovich', [1809, 1812, 1813], 0.68, 0.66, 0.70, 8.5),
  leader('siebein', 'bavaria', 'Justus von Siebein', [1809, 1812, 1813], 0.66, 0.64, 0.70, 8.25),
  leader('preysing', 'bavaria', 'Maximilian von Preysing-Moos', [1812, 1813], 0.68, 0.64, 0.74, 8.5),
  leader('vincenti', 'bavaria', 'Karl von Vincenti', [1805, 1806, 1807, 1809], 0.70, 0.68, 0.72, 8.75),
  leader('beckers', 'bavaria', 'Karl von Beckers', [1812, 1813], 0.66, 0.64, 0.70, 8.25),
  leader('lamotte', 'bavaria', 'Peter de Lamotte', [1812, 1813], 0.68, 0.66, 0.72, 8.5),

  leader('grant', 'union', 'Ulysses S. Grant', CW, 0.86, 0.84, 0.80, 13),
  leader('meade', 'union', 'George G. Meade', [1863, 1864, 1865], 0.78, 0.80, 0.70, 10.5),
  leader('hancock', 'union', 'Winfield S. Hancock', [1862, 1863, 1864, 1865], 0.80, 0.70, 0.86, 10.25),
  leader('sherman', 'union', 'William T. Sherman', [1862, 1863, 1864, 1865], 0.82, 0.86, 0.76, 11.75),
  leader('thomas', 'union', 'George H. Thomas', [1862, 1863, 1864, 1865], 0.82, 0.80, 0.74, 11.25),
  leader('sheridan', 'union', 'Philip Sheridan', [1863, 1864, 1865], 0.80, 0.74, 0.86, 10.75),
  leader('mcclellan', 'union', 'George B. McClellan', [1861, 1862], 0.70, 0.76, 0.58, 9.5),
  leader('burnside', 'union', 'Ambrose Burnside', [1862, 1863, 1864], 0.62, 0.58, 0.70, 8.25),
  leader('hooker', 'union', 'Joseph Hooker', [1862, 1863, 1864], 0.72, 0.70, 0.78, 9.5),
  leader('reynolds', 'union', 'John F. Reynolds', [1862, 1863], 0.78, 0.74, 0.82, 10),
  leader('sedgwick', 'union', 'John Sedgwick', [1862, 1863, 1864], 0.74, 0.68, 0.80, 9.5),
  leader('warren', 'union', 'Gouverneur K. Warren', [1863, 1864, 1865], 0.72, 0.74, 0.70, 9.25),

  leader('lee', 'confederacy', 'Robert E. Lee', [1862, 1863, 1864, 1865], 0.90, 0.88, 0.82, 13.75),
  leader('jackson', 'confederacy', 'Thomas J. Jackson', [1861, 1862, 1863], 0.84, 0.80, 0.88, 12),
  leader('longstreet', 'confederacy', 'James Longstreet', CW, 0.80, 0.78, 0.76, 10.75),
  leader('stuart', 'confederacy', 'J. E. B. Stuart', [1861, 1862, 1863, 1864], 0.74, 0.72, 0.86, 9.5),
  leader('johnston', 'confederacy', 'Joseph E. Johnston', CW, 0.78, 0.80, 0.70, 10.75),
  leader('hill-ap', 'confederacy', 'A. P. Hill', [1862, 1863, 1864, 1865], 0.76, 0.68, 0.84, 10),
  leader('ewell', 'confederacy', 'Richard S. Ewell', [1862, 1863, 1864, 1865], 0.72, 0.70, 0.74, 9.25),
  leader('early', 'confederacy', 'Jubal Early', [1862, 1863, 1864, 1865], 0.74, 0.72, 0.78, 9.5),
  leader('hood', 'confederacy', 'John Bell Hood', [1862, 1863, 1864], 0.74, 0.64, 0.88, 9.75),
  leader('forrest', 'confederacy', 'Nathan Bedford Forrest', [1862, 1863, 1864, 1865], 0.76, 0.70, 0.90, 10.25),
  leader('hampton', 'confederacy', 'Wade Hampton', [1862, 1863, 1864, 1865], 0.74, 0.70, 0.80, 9.5),
  leader('pickett', 'confederacy', 'George Pickett', [1862, 1863, 1864, 1865], 0.68, 0.60, 0.80, 8.75),
]

export const UNIT_TYPES = {
  foot: { id: 'foot', label: 'Foot regiment', scale: 'regiment' },
  skirmisher: { id: 'skirmisher', label: 'Skirmishers', scale: 'independent' },
  cavalry: { id: 'cavalry', label: 'Cavalry regiment', scale: 'regiment' },
  artillery: { id: 'artillery', label: 'Artillery battery', scale: 'regiment' },
}

export function armiesForYear(year) {
  return ARMIES.filter(army => army.years.includes(year))
}

export function unitsFor(armyId, year) {
  return UNITS.filter(unit => unit.army === armyId && unit.years.includes(year))
}

export function leadersFor(armyId, year) {
  return LEADERS.filter(leader => leader.army === armyId && leader.years.includes(year))
}

export function armyById(id) {
  return ARMIES.find(army => army.id === id)
}

export function profileById(id) {
  return UNITS.find(unit => unit.id === id) || LEADERS.find(leader => leader.id === id)
}

export function unitCostHundredths(profile, conditions) {
  const energy = MODEL.starting.costDeltaHundredths[conditions.energy] ?? 0
  const casualties = MODEL.starting.costDeltaHundredths[conditions.casualties] ?? 0
  return Math.max(100, profile.costHundredths + energy + casualties)
}

export function emptyArmyDraft(side) {
  return {
    side,
    armyId: null,
    leaders: [],
    units: {},
    conditions: { energy: 'wellRested', casualties: 'minor' },
    confirmed: false,
  }
}

export function countUnits(draft) {
  return Object.values(draft.units || {}).reduce((sum, n) => sum + n, 0)
}

export function armyHundredths(draft) {
  if (!draft?.armyId) return 0
  let total = 0
  for (const leaderId of draft.leaders || []) {
    const item = LEADERS.find(entry => entry.id === leaderId)
    if (item) total += item.costHundredths
  }
  for (const [unitId, count] of Object.entries(draft.units || {})) {
    const profile = UNITS.find(item => item.id === unitId)
    if (profile && count > 0) total += unitCostHundredths(profile, draft.conditions) * count
  }
  return total
}

export function validateArmy(draft, year) {
  const errors = []
  if (!draft?.armyId) errors.push('Choose an army.')
  const army = ARMIES.find(item => item.id === draft.armyId)
  if (draft.armyId && (!army || !army.years.includes(year))) errors.push('That army is not available in the chosen year.')
  const leaders = draft.leaders || []
  if (leaders.length < 2 || leaders.length > 3) errors.push('Choose 2–3 leaders.')
  const unique = new Set(leaders)
  if (unique.size !== leaders.length) errors.push('Each leader may be chosen only once.')
  for (const id of leaders) {
    const item = LEADERS.find(entry => entry.id === id)
    if (!item || item.army !== draft.armyId || !item.years.includes(year)) {
      errors.push('A chosen leader is not available.')
    }
  }
  const available = unitsFor(draft.armyId, year)
  let units = 0
  for (const profile of available) {
    const count = draft.units?.[profile.id] || 0
    if (count < 0) errors.push('Unit counts cannot be negative.')
    if (count > profile.limit) errors.push(`${profile.name} exceeds the historical limit of ${profile.limit}.`)
    units += count
  }
  if (units < 2) errors.push('Take at least two units.')
  const hundredths = armyHundredths(draft)
  if (hundredths > 10000) errors.push('The army exceeds 100 points.')
  if (!['wellRested', 'marched', 'tired'].includes(draft.conditions?.energy)) errors.push('Choose a starting energy condition.')
  if (!['minor', 'significant', 'major'].includes(draft.conditions?.casualties)) errors.push('Choose a starting casualty condition.')
  return { ok: errors.length === 0, errors, hundredths, units }
}

export function expandArmy(draft, year, side) {
  const check = validateArmy(draft, year)
  if (!check.ok) throw Object.assign(new Error(check.errors[0]), { code: 'illegal-army', errors: check.errors })
  const units = []
  const labels = {}
  for (const profile of unitsFor(draft.armyId, year)) {
    const count = draft.units[profile.id] || 0
    for (let i = 1; i <= count; i++) {
      labels[profile.id] = (labels[profile.id] || 0) + 1
      units.push({
        profileId: profile.id,
        label: `${profile.name} ${labels[profile.id]}`,
        type: profile.type,
        scale: profile.scale,
      })
    }
  }
  return {
    side,
    armyId: draft.armyId,
    year,
    conditions: { ...draft.conditions },
    hundredths: check.hundredths,
    leaders: draft.leaders.map(id => ({ profileId: id })),
    units,
    reserves: MODEL.pools.reserves,
    supplies: MODEL.pools.supplies,
  }
}
