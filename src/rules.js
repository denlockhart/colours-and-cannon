export const chapters = [
  {
    id: 'armies',
    title: 'Building an Army',
    summary: 'Victory, points, leaders and starting conditions',
    body: `
      <p><em>Colours &amp; Cannon</em> is a tabletop game for Civil War and Napoleonic battles fought with 15 mm miniatures at <strong>regiment scale</strong>. Foot, cavalry and artillery fight as regiments. <strong>Skirmishers</strong> are an independent unit type, distinct from foot troop regiments.</p>
      <aside><strong>Victory.</strong> The battle ends as soon as one side has routed <strong>50% of the opposing units</strong>. That side wins. After each rout, the companion says how many more of that army’s units can rout before the battle is lost.</aside>

      <h2>Choose your forces</h2>
      <p>In a standard battle, each of the two sides has <strong>100 points</strong> to spend on units and <a href="#leaders">leaders</a>.</p>
      <ol>
        <li>Choose the year of the battle. It determines which armies, units and leaders are available.</li>
        <li>Select <strong>2–3 leaders per army</strong>. Each should be a historical figure available in the chosen year.</li>
        <li>Choose your army’s starting conditions below and select your units. Foot troops are taken as regiments. Skirmishers are chosen separately and do not count as foot regiments. The limits on how many units of each type you can take reflect historical army composition.</li>
      </ol>

      <h2>Starting conditions</h2>
      <p>Choose one option from each row for your army.</p>
      <table>
        <thead><tr><th scope="col">Condition</th><th scope="col">Options</th></tr></thead>
        <tbody>
          <tr><th scope="row">Energy</th><td>Well rested, marched or tired</td></tr>
          <tr><th scope="row">Casualties</th><td>Minor, significant or major</td></tr>
        </tbody>
      </table>
      <p>These choices change the point cost of each unit. They also affect how many units start the battle with reduced energy or existing casualties.</p>
    `,
  },
  {
    id: 'deployment',
    title: 'Deployment',
    summary: 'Secret entrances and the opening march',
    body: `
      <h2>Mark the entrances</h2>
      <p>Mark four entrances on each side of the battlefield. Label them <strong>1, 2, 3 and 4</strong>. Place the entrances on roads wherever possible.</p>

      <h2>Assign each unit an entrance</h2>
      <p>Both players secretly choose an entrance for each of their units. The battle companion lets each player make these choices privately.</p>

      <h2>Enter the battlefield</h2>
      <p>Every unit enters through its chosen entrance using a <a href="#movement">March Move</a>. The companion states how many inches the unit can move toward its destination. Check the conditions for marching along the entire route.</p>
    `,
  },
  {
    id: 'activation',
    title: 'Time & Activation',
    summary: 'The battle clock, orders, refusal and routing',
    body: `
      <p>A battle is intended to span <strong>6–12 hours of battle time</strong>. Battle time measures how much time passes on the battlefield, independently of the time you spend at the table.</p>
      <p>The battle clock determines which unit acts next. A unit’s <strong>next activation</strong> is the time, in minutes from the start of the battle, when it becomes active.</p>

      <h2>Resolve an activation</h2>
      <ol>
        <li><strong>Before the order.</strong> The unit may rout as soon as it activates. If it routs, remove it from play before giving it an order.</li>
        <li><strong>Give an order.</strong> If the unit remains in play, choose one of its available actions. You can see more information about your own active unit than your opponent can.</li>
        <li><strong>Resolve the order.</strong> The unit may refuse after you give the order. Lower morale makes both refusal and routing more likely.</li>
      </ol>
      <p>An available action is one the unit can attempt. To judge how willing the unit is to carry it out, use the indicated distance for movement and the unit’s current morale for an attack.</p>

      <h2>Unit actions</h2>
      <ul>
        <li><a href="#movement">Movement and rest</a> include March Move, Standard Move, Fast Move and Rest.</li>
        <li><a href="#fire">Ranged fire</a> includes Light Fire and Volley Fire.</li>
        <li><a href="#charge">Charge</a> is a separate action to engage the enemy in melee.</li>
      </ul>
      <p>The battle companion tracks time and unit stats, announces the next activation and shows the available actions and the unit’s willingness to act.</p>
    `,
  },
  {
    id: 'movement',
    title: 'Movement & Rest',
    summary: 'Movement, marching and morale recovery',
    body: `
      <p>The companion states how many inches the unit can move toward the destination. That allowance depends on unit type, training, energy and casualties. You may order a shorter move, up to that allowance.</p>
      <ul>
        <li><strong>Shorter moves</strong> are highly likely to succeed.</li>
        <li><strong>Longer moves</strong>, up to the allowance, carry an increasing risk of refusal as the distance grows. The unit may refuse before moving, or it may move partway and then refuse to continue.</li>
      </ul>

      <h2>Choose an action</h2>
      <table>
        <thead><tr><th scope="col">Action</th><th scope="col">Effect</th></tr></thead>
        <tbody>
          <tr><th scope="row">March Move</th><td>The fastest move. It uses a normal amount of energy. The marching condition below must apply.</td></tr>
          <tr><th scope="row">Standard Move</th><td>The unit may move under enemy fire. It uses a normal amount of energy.</td></tr>
          <tr><th scope="row">Fast Move</th><td>The unit may move under enemy fire. It covers the same distance in less time than a Standard Move but uses a great deal of energy.</td></tr>
          <tr><th scope="row">Rest</th><td>The unit recovers morale and energy.</td></tr>
        </tbody>
      </table>

      <h2>When can a unit march?</h2>
      <p>A unit may march if it meets this condition. There is no minimum distance from the enemy.</p>
      <ul>
        <li><strong>Time since enemy fire.</strong> After coming under fire, the unit must wait <strong>1–2 hours of <a href="#activation">battle time</a></strong> before marching. Better-trained units can march again sooner.</li>
      </ul>
      <aside><strong>Examples.</strong> A unit that routs on activation is removed before any order. A long Standard Move may succeed for part of the distance and then stop. A March Move may pass close to an enemy; only the wait after incoming fire can forbid it.</aside>
    `,
  },
  {
    id: 'rolls',
    title: 'Dice Rolls',
    summary: 'Attack rolls, Rally and the hidden die',
    body: `
      <p>For every attack and every <a href="#leaders">Rally</a> action, roll two six-sided dice <strong>(2d6)</strong>. A third six-sided die <strong>(1d6)</strong> is rolled in secret and added to your roll. The action uses the total of all three dice <strong>(3d6)</strong>.</p>
      <aside>The battle companion lets you roll 2d6 on your phone or enter the result of a physical roll. It rolls the hidden die and adds it to your result. The hidden die is never shown.</aside>

      <h2>Read the result</h2>
      <p>The totals follow a bell curve. The expected outcome depends on the action and the <a href="#units">core and situational stats</a> involved.</p>
      <ul>
        <li>A <strong>very low total</strong> brings an unexpected setback for the player who rolled.</li>
        <li>An <strong>average total</strong> produces the expected outcome.</li>
        <li>A <strong>very high total</strong> brings an unexpected benefit for the player who rolled.</li>
      </ul>
    `,
  },
  {
    id: 'fire',
    title: 'Ranged Fire',
    summary: 'Light Fire and Volley Fire',
    body: `
      <p>Choose an available fire order and make an <a href="#rolls">attack roll</a>. There are two fire types: <strong>Light Fire</strong> and <strong>Volley Fire</strong>. Ranged attack strength determines how many casualties the unit is likely to inflict. Effectiveness falls exponentially as range increases.</p>

      <h2>Fire orders</h2>
      <table>
        <thead><tr><th scope="col">Order</th><th scope="col">Cost and effect</th></tr></thead>
        <tbody>
          <tr><th scope="row">Light Fire</th><td>Uses little energy. It causes few casualties and little morale loss, but the target takes longer to complete actions.</td></tr>
          <tr><th scope="row">Volley Fire</th><td>Uses more energy. It can cause major casualties. An effective volley can greatly reduce the target’s morale.</td></tr>
        </tbody>
      </table>
      <p>A leader can use <a href="#leaders">Rally</a> to raise a unit’s morale.</p>
    `,
  },
  {
    id: 'charge',
    title: 'Charge & Melee',
    summary: 'Defensive fire and melee bonuses',
    body: `
      <p><strong>Charge</strong> is a separate unit action. Resolve the approach, contact and attack in order.</p>

      <h2>Defensive fire</h2>
      <p>As the charging unit approaches, the defender may fire at it. The longer the charge, the more effective this defensive fire becomes.</p>
      <aside><strong>Flank or rear.</strong> The defender cannot fire at a unit charging its flank or rear. The battle companion asks which facing is under attack.</aside>

      <h2>Melee bonus</h2>
      <p>Once the units engage in melee, the charging unit gains a bonus to its melee attack strength. The bonus depends on the charging unit’s <a href="#units">energy and intensity</a>.</p>

      <h2>Attack roll</h2>
      <p>The attacker rolls <strong>2d6</strong> for the melee attack. Resolve it as an <a href="#rolls">attack roll</a>, including the hidden third die.</p>
    `,
  },
  {
    id: 'leaders',
    title: 'Leaders',
    summary: 'Orders, command restrictions, reserves and wounds',
    body: `
      <p>Leaders never refuse orders. A leader’s status can limit the available actions, but the leader always carries out the action you choose.</p>
      <p>A leader who is not leading a unit can always move <strong>18 inches</strong>.</p>
      <aside>While leading a unit, the leader’s <strong>only available action</strong> is <strong>Leave a Unit</strong>.</aside>

      <h2>Leader actions</h2>
      <table>
        <thead><tr><th scope="col">Action</th><th scope="col">Effect</th></tr></thead>
        <tbody>
          <tr><th scope="row">Rally</th><td>Increase a unit’s morale. Make a <a href="#rolls">Rally roll</a>.</td></tr>
          <tr><th scope="row">Strategize</th><td>For a limited time, all friendly units take slightly less time to complete their actions.</td></tr>
          <tr><th scope="row">Reinforce</th><td>Replace casualties in an eligible unit. <strong>The unit regains no morale.</strong> The army’s reserves limit how many times its leaders may use Reinforce in a battle.</td></tr>
          <tr><th scope="row">Lead a Unit</th><td>Raise the unit’s morale and bravery for the duration of the leader’s command.</td></tr>
          <tr><th scope="row">Leave a Unit</th><td>End the leader’s command of the unit. The leader may take other actions later.</td></tr>
        </tbody>
      </table>

      <h2>Who can receive reinforcements?</h2>
      <p>Use the <strong>receiving unit’s board edge</strong> for every comparison. Players must check that no enemy unit is closer to that edge than the receiving unit is.</p>

      <h2>Core stats</h2>
      <ul>
        <li><strong>Leadership</strong> determines how effectively the leader rallies a unit.</li>
        <li><strong>Strategy</strong> determines how effectively the leader uses Strategize.</li>
        <li><strong>Courage</strong> determines how much bravery the leader grants a unit under their command.</li>
      </ul>

      <h2>Situational stats</h2>
      <p>Track the leader’s <a href="#activation">next activation</a> and health.</p>
      <table>
        <thead><tr><th scope="col">Health</th><th scope="col">Effect</th></tr></thead>
        <tbody>
          <tr><th scope="row">Lightly wounded</th><td>The leader can no longer lead a unit.</td></tr>
          <tr><th scope="row">Heavily wounded</th><td>The leader can no longer lead or rally a unit.</td></tr>
          <tr><th scope="row">Killed</th><td>Remove the leader from play.</td></tr>
        </tbody>
      </table>
    `,
  },
  {
    id: 'units',
    title: 'Unit Reference',
    summary: 'Unit capabilities and changing battlefield conditions',
    body: `
      <h2>Core stats</h2>
      <p>These describe what a unit can do. Every stat is stored on a 0–1 scale and shown on the unit card as a whole number from 1 to 10.</p>
      <table>
        <thead><tr><th scope="col">Stat</th><th scope="col">Effect</th></tr></thead>
        <tbody>
          <tr><th scope="row">Bravery</th><td>Higher bravery slows morale loss.</td></tr>
          <tr><th scope="row">Training</th><td>Better-trained units complete the same action in less time. They can also <a href="#movement">march sooner</a> after coming under fire.</td></tr>
          <tr><th scope="row">Intensity</th><td>Measures willingness to attempt longer moves and dangerous actions, such as a long charge or a charge after taking casualties.</td></tr>
          <tr><th scope="row">Ranged attack strength</th><td>Determines how many casualties a unit is likely to inflict by shooting. Effectiveness falls exponentially as range increases.</td></tr>
          <tr><th scope="row">Melee attack strength</th><td>Determines how many casualties a unit is likely to inflict in <a href="#charge">melee</a>.</td></tr>
        </tbody>
      </table>

      <h2>Unit types</h2>
      <p>The game is fought at regiment scale. A foot unit is a regiment of infantry. Cavalry and artillery likewise represent formed bodies of that scale. Skirmishers are an independent unit type. They are not a kind of foot regiment and they keep their own historical limits.</p>

      <h2>Situational stats</h2>
      <p>These describe the unit’s current condition. Cards show a 1–10 figure. The stored value remains an exact 0–1 decimal.</p>
      <table>
        <thead><tr><th scope="col">Stat</th><th scope="col">Meaning</th></tr></thead>
        <tbody>
          <tr><th scope="row">Next activation</th><td>The time in minutes from the start of the battle when the unit next becomes <a href="#activation">active</a>.</td></tr>
          <tr><th scope="row">Morale</th><td>Stored from 0 to 1. At 1 the unit has full morale. Lower morale increases the risk of routing or refusing an order. On the unit card, morale appears as a coloured circle with a 1–10 figure: green, yellow, red or dark red.</td></tr>
          <tr><th scope="row">Energy</th><td>Stored from 0 to 1. The lower the unit’s energy, the longer its actions take. Energy uses the same coloured circle as morale. <a href="#movement">Rest</a> recovers energy as well as morale.</td></tr>
          <tr><th scope="row">Casualties</th><td>The share of the unit lost, stored from 0 to 1. Casualties lower morale. Replacing them with <a href="#leaders">Reinforce</a> does not restore morale. As losses mount, ranged effectiveness declines linearly and melee effectiveness declines according to a polynomial curve. Casualties appear as a coloured circle, with a fresh unit shown in green.</td></tr>
          <tr><th scope="row">Cover</th><td>None, light, medium or heavy. If cover is unknown, treat it as none. Examples of cover include a stone wall, a trench and woods.</td></tr>
          <tr><th scope="row">Status</th><td>A unit <strong>in play</strong> remains on the battlefield. A <strong>routed</strong> unit has been removed from play.</td></tr>
        </tbody>
      </table>
    `,
  },
];
