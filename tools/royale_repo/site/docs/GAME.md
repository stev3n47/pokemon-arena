# How the game works

Everything the game does, as it is now, with the numbers. How it got there is in [HISTORY.md](HISTORY.md) and [CHANGELOG.md](CHANGELOG.md).

"In tests" means scripted runs of whole matches. Where a person's play is measured, the stand-in player has human reaction times and human aim (`tools/humanbots/`).

- [A match](#a-match): number, partners, the drop
- [The island](#the-island): towns, landmarks, buildings, water
- [Wild Pokémon](#wild-pokémon): where they live, tempers, catching, shinies
- [Your Pokémon](#your-pokémon): party and pen, levels, moves, TMs, held items, healing
- [Items](#items)
- [Fighting](#fighting): aim, damage, moves worth knowing
- [Getting around](#getting-around): riding, rides for anyone, sky taxis
- [The storm, supply drops and the raid](#the-storm-supply-drops-and-the-raid)
- [Rivals](#rivals)
- [The end, and your record](#the-end-and-your-record)
- [Royale your way, and links](#royale-your-way-and-links)
- [Controls and screens](#controls-and-screens)
- [How it looks and sounds](#how-it-looks-and-sounds)

Playing with friends has a page of its own: [ONLINE.md](ONLINE.md).

## A match

24 trainers, about 15 minutes. You have 100 HP, and so has everyone. Your Pokémon fight for you; at 0 HP you are out, whatever Pokémon you have left.

**The match's number.** One number decides everything that is settled before the first step: the island, the six partners, the 23 rivals with their skill, Pokémon and landing spots, the airship's path, every item ball and what is in it, the 120 or so wild Pokémon that are there from the start, the six storm circles, the supply drops, and the raid with its landing spot. Each of these is drawn from its own stream of random numbers (`brRng`), so changing one, such as fewer rivals, leaves the others as they were. What happens during the match is not repeated. The number is in the corner of the partner card and of the result. SAME MATCH on the result plays it again, and PLAY AGAIN draws a new one.

**Partners.** Each match offers six partners drawn from its number. They come from 33 first-stage Pokémon that

- evolve within a match,
- are about as strong over a match as the classic six (their average base stat total at the middle trainer's level, minute by minute, lies within the classic six's range),
- learn an attack of their own type of power 75 or more by Lv 35.

Left out all the same: Caterpie, Weedle, Paras and Voltorb, which are weak; Magikarp, which can only splash about until Lv 14; and Eevee, whose stone decides what it becomes. In a set no two share a type, at most two can carry you from the start, and only one of the ten Water types and one of the ten Poison types fits. In 2,000 numbers each Pokémon is offered in 9% to 35% of matches. A line on each card says what it becomes and when, and when it carries you: "→ Charizard at 25 · flies", "→ Machamp at 27 · rides at 20". If no fair set can be drawn, the classic six are offered: Bulbasaur, Charmander, Squirtle, Geodude, Abra and Dratini.

**The drop.** The airship crosses the island in about 35 seconds. Its line is on the minimap. Jump when you like, and steer up to about 960 pixels from where you jumped. Click or tap the spot to land on: a dashed line and a target ring show where you are heading, and a dashed ring how far you can still reach. WASD or the stick steer by hand instead.

For your first half minute on the ground no rival starts a fight with you, unless you hit it first.

## The island

8192 pixels square, made new for each match, with up to ten towns and fourteen landmarks between them.

**Towns.** Each takes the character of its Kanto namesake: the colours, the feel and a landmark, not the map. Every layout is generated. A town is a main street and a square, with a row of buildings either side and a lane behind the south row. Pallet and Lavender are villages; Cerulean, Vermilion, Celadon and Saffron are cities, wider and with more two-storey houses. Each has its own roofs, walls, paving, fences, flowers and square, and a landmark you can walk into:

- Pallet Town: a flat-roofed Research Lab with a dish, white pickets and a garden square, on dirt paths.
- Viridian City: a two-storey Trainer School with a clock tower, hedges and a big tree on the square.
- Pewter City: a Museum with columns, slate paving, stone walls, boulders and a statue.
- Cerulean City: a Bike Shop with a striped awning, blue cobbles, a canal with a bridge and a fountain.
- Vermilion City: a Harbor Office of planks with a lifebuoy by the harbour, brick paving, rail fences, street lamps and a fountain.
- Lavender Town: the four-storey Pokémon Tower with a spire, purple roofs, stone walls and a memorial tablet with lanterns.
- Celadon City: a four-storey Department Store with a roof garden, pale tiles, hedges, lamps and a fountain.
- Saffron City: the Magnet Train Station with a clock and a glass roof, lamps and a statue.
- Fuchsia City: the Safari Zone Gate, a pond, pink roofs, rail fences and a tree.
- Cinnabar Island: the Old Mansion, with cracked walls and boarded windows, dark volcanic paving and boulders.

**Landmarks** are named after Kanto places by what is round them: ruins in the rocks (Mt. Moon, Rock Tunnel), docks on the shore (S.S. Anne Dock, Bill's Cottage), camps in the woods (Viridian Forest, Safari Zone) and halls in the open (Fighting Dojo, Silph Co.). Each has better item balls, and most have a building to enter.

**Buildings.** Up to 89 on an island, and every one can be entered: walk up into the door, and down through the doorway to leave. Each holds an item ball. A Pokémon Center has a heal mat. Fights stay inside a room, the storm reaches you indoors by where the door is, and wild Pokémon give up a chase when you go in. The camera frames the room.

**Wrecking them.** Shots that hit a wall and hits that land beside one wear it down: it cracks in four stages, then comes down. Its item ball, and any bag dropped inside, land in the rubble, and anyone inside is thrown out of the door.

**Water.** The lighter blue between the beach and the drop-off is shallow. Trainers wade at 72% speed, deeper the further out; Pokémon at 75%, except Water types (full speed) and those that fly or float. In deep water you swim at 55% speed and can't sneak. Rivals cut through the shallows when that saves a good deal of walking.

**Surprises.** About one outdoor item ball in 18 is a Voltorb or Electrode in disguise, which wakes up angry when you touch it.

## Wild Pokémon

About 190 roam the island once it has filled up, in the long grass, woods, rocks, shore and open water: Kanto species by habitat, some in packs, none right beside a trainer.

**Levels** keep pace with the trainers. A new one is at most 3 levels above the median level of the trainers still standing (4 after about five minutes), and those left far below are cleared away out of sight, a fresh one coming in their place. From the third circle new ones stay close to the trainers' level.

**Tempers.** The colour of the level says how one behaves.

- **Green** (about half): fights back once you attack it or throw a ball at it.
- **Red, with ▲** (Spearow, Ekans, Mankey, Growlithe, Tentacool, Gastly, Onix, Rhyhorn, Scyther, Tauros and the like): goes for any Pokémon that comes near, but gives you time to react. It shows a red ! and hops for about three quarters of a second first, and lets you go if you back off. Once it starts, it gives up after about five seconds or when you are a few steps away, unless you hit it back. Red ones are at least a level below the average trainer and leave you alone for 30 seconds after you land.
- **Blue, with »** (Pikachu, Clefairy, Vulpix, Diglett, Ponyta, Chansey, Eevee, Dratini and the like): runs from a trainer who comes close. When hit, about a third stand and fight.

Abra and Kadabra teleport away, and Abra is usually asleep. Metapod and Kakuna sit in their cocoons until struck. Wild Pokémon fight Pokémon only, never trainers, and hit at three quarters strength. From the fourth circle they no longer attack on sight, and half the new ones are asleep.

**Sneaking.** Hold C, or push the stick only part way, to walk at half speed. Sleeping Pokémon stay asleep, red and blue ones notice you from under half as far (about a third in tall grass), and rivals from about two thirds.

**Catching.** Weaken one and throw a ball. The roll is the games' Gen 3/4 formula made 1.5 times easier, with up to three wobbles. Within throwing range a little ball and a percentage under the Pokémon's level show your chance with the ball G would throw: green from 60%, yellow from 30%, red below. One that has not noticed you is twice as easy, more so from behind, and more again while you sneak through tall grass.

- It never faints from the hit that would knock it out from above 1 HP. It holds on at 1 HP, and for three quarters of a second nothing takes it lower. Poison, burns and a confused one's own hits stop at 1 HP too.
- A thrown ball curves toward the Pokémon it was thrown at. One that breaks free is dazed for 0.9 seconds, time for another throw.

**Shiny Pokémon.** About one in 300. It wears its real shiny colours and keeps them when it is caught, sent out, ridden and evolved. Stars circle it and a sound plays when you first see it. It is as strong as any other. Each kind you have had shiny joins your collection in the field guide.

## Your Pokémon

**Party and pen.** Three stay with you, one of them out. With the party full, up to three more catches wait in your pen; with the pen full too, G says so instead of throwing. If the last party Pokémon that could fight faints, the pen's best takes its place by itself. You always keep one Pokémon, and can't let go of the last one that can fight.

**Levels.** Experience follows Gen 5's scaled formula, plus 35%, with half to the bench. Kanto Pokémon evolve at 70% of the games' levels: Charmeleon at 11 and Charizard at 25, Dragonair at 21 and Dragonite at 35. One that needs a stone or a Link Cable in the games also evolves by level (24 for a stone, 27 for a cable), and the item still evolves it at once. Eevee needs a stone, to choose which. In tests the middle trainer reaches Lv 11 to 12 by four minutes, Lv 19 to 22 by eight and Lv 26 to 31 by ten.

**Moves.** Every Pokémon starts with the latest four moves of its FireRed/LeafGreen learnset at its level. The learnsets are spaced for a match: each move comes at 70% of its level in the games, and an evolved Pokémon learns each at the earliest level any stage of its line does. 73 Pokémon that went a long time without anything new, or had no strong attack of their own type, also learn moves from later games. So Charizard gets Flamethrower at 22, Venusaur Solar Beam at 32, Golem Earthquake at 25 and Alakazam Psychic at 25. One with fewer than three attacks is topped up to three: a basic move of its own type, then Tackle or Quick Attack.

**Learning.** A Pokémon with a free slot learns a level-up move at once. Otherwise a card offers it: choose the move to forget, or skip. It lapses after 15 seconds. Evolving keeps every move, and the new form offers what it knows by that level that the old one could not learn. The card in the corner always says what comes next ("Metal Claw at Lv 9", in gold when it is a new form).

**TMs and HMs.** 40 of them lie in the loot, most often in Marts. Picking one up offers it to whoever in your party can learn it, by the FireRed/LeafGreen lists. It is used up only when a move is learned.

**Held items.** Leftovers, Shell Bell, Quick Claw, Focus Band, Lucky Egg, Sitrus and Lum Berries, and the 18 type boosters. A Pokémon holds one at a time, and releasing it gives the item back.

**Resting.** A Pokémon in its ball, in the party or the pen, heals all the time: 1% of its HP a second while you fight another trainer, 4% once no trainer has fought you for five seconds. A fainted one comes round at 15% after 45 seconds with no trainer fighting you, or with a Revive or at a Center. Wild fights don't count.

**Pokémon Centers.** On the heal mat your party heals and you can't be hurt, for two and a half seconds after as well. Attacking ends it. The mat then needs 40 seconds.

**You** get back 1 HP a second once you have been out of a fight with trainers for five seconds and are inside the circle. Drinks heal you faster.

## Items

Item balls lie in towns (Marts lean to balls, Centers to medicine), at landmarks and in the long grass, in three tiers.

| Kind | What there is |
|---|---|
| Balls | Poké, Great, Ultra, Master |
| Medicine | Potion, Super, Hyper and Max Potion, Full Restore, Full Heal, Revive, Max Revive |
| Drinks, for you | Fresh Water (30 HP), Soda Pop (50), Lemonade (80) |
| Boosts | X Attack, X Speed, Rare Candy, the six vitamins (10% on one stat, up to three of each; Carbos makes moves recharge faster) |
| Evolution | four stones, Link Cable, Key Stone |
| The rest | TMs, held items |

- **R heals** what needs it most: a drink first only when you are at 40% HP or less and in the storm; then a Revive for the Pokémon that is out, a status cure, a potion, a Full Heal for confusion, a Revive for the bench, and a drink when your Pokémon need nothing you can give.
- **X** uses the best item. A tap on any item in the bar uses it.
- **Bag full.** When a ball holds something the bag has no room for, a medicine or drink at its limit is used where it really helps, so the new one fits. If nothing can be used, it says what is full and leaves that item for later.
- **A beaten trainer** drops its whole bag, with a Potion added and, three times in ten, a Revive.

## Fighting

**Your Pokémon shields you.** While it stands, or the next one is on its way out, a hit on you only staggers you. With none left you can still run, and catch another.

**Aiming.** The mouse, the right stick, or a drag from the move's button. A tap on the button aims by itself. Shift (or a tap on a trainer or wild Pokémon) locks moves and balls onto that target until it falls, goes off screen or you press again.

**What one hit can do.** At most three quarters of the HP of a trainer's Pokémon that is at 90% or more, so none goes down to a single hit from full. At most 45 of a trainer's 100 HP.

**Rolls and cuts.** A roll carries you through attacks. Strike at a shot with a close blow (a STRIKE or a combo) and your Pokémon knocks it out of the air. Beams and blasts go through. Hits knock Pokémon back a step.

**Under attack.** When a rival hits you, a banner flashes over the move bar and a red arrow beside you points to where it came from.

**Conditions.** Burn and poison drain, paralysis slows, sleep and freeze stop a Pokémon for a moment. Toxic grows every two seconds and doesn't wear off by itself. Confusion lasts four seconds: the aim wanders and a third of the moves hurt the user. After it, four seconds of immunity.

**Moves that last.**

- Fire Spin (burns), Sand Tomb (slows to half speed and drags you in), Whirlpool (drags) and Poison Gas (poisons whoever stays in it) lie on the ground for 5 to 6 seconds. A broken red edge can hurt you, a whole blue one is yours. A Water move puts fire out, a Flying one clears gas and smoke.
- Smokescreen: for 7 seconds nobody more than a few steps away can see or aim at you. Attacking shows you for a second.
- Wrap, Bind and Clamp hold a Pokémon for 2.5 seconds and squeeze it. It can attack but not be switched out. A roll frees it, and so does a hard hit on the holder. A held wild Pokémon can't run and is 1.5 times as easy to catch.
- Thrash, Outrage and Petal Dance: four blows half a second apart, steered with your aim, then the user is confused.
- Leech Seed: every 2 seconds for 12 seconds it takes a sixteenth of the target's HP and feeds yours.
- Low Kick's power (40 to 120) goes by the target's weight, Heavy Slam's by how much the user outweighs it, and hits knock light Pokémon back further.

**Moves that charge, build up and blow up.**

- Solar Beam, Skull Bash and Sky Attack charge for up to a second while you turn them, then hit much harder. A rival's is marked in red on the ground. After a Hyper Beam your Pokémon has to rest.
- Rollout: up to five rolls, each harder than the last (30 to 99 power), and you turn it between rolls. The first that hits nobody ends it.
- Future Sight marks a spot and strikes it 2 seconds later, while you fight on.
- Magnitude: a quake of size 4 to 10, with the games' odds (10 to 150 power).
- Fury Cutter: 40, then 60, then 80 power for hits in a row, each within 4 seconds of the last.
- Self-Destruct and Explosion: after a second, everything in a wide ring is hit very hard and the user faints. Pressing the move again calls it off. A wild Koffing, Voltorb or Geodude, or what they evolve into, may do it when it is nearly beaten: a red ring comes 1.25 seconds before, and a ball thrown at it stops it.

## Getting around

**Riding your own.** M climbs onto a flier (Charizard, Pidgeotto, Pidgeot, Fearow, Aerodactyl, Dragonite and the three birds) to cross anything on the island, onto a Water type or the Dratini line to surf, or onto one of 13 land mounts (Venusaur, Nidoqueen, Nidoking, Rapidash, Arcanine, Machamp, Machoke, Onix, Dodrio, Rhyhorn, Rhydon, Tauros and Snorlax) to run faster. From the saddle you can't attack, throw balls or go indoors, and any hit knocks you off for five seconds.

**Rides for anyone.** 16 Pokémon stand about the island, one by the end of each town's main street and the rest in the open. Your own Pokémon rests in its ball meanwhile. A trainer's hit lands on the ride and costs nobody HP: a sturdy one shrugs off the first or the first two, and the next knocks you off. Speeds, with you on foot as 1:

| Rapidash | Dodrio | Arcanine | Tauros | Onix | Rhydon |
|---|---|---|---|---|---|
| 2.1 | 2 | 1.95 | 1.85, one hit | 1.7, one hit | 1.65, two hits |

**Sky taxis.** Six fliers perch at landmarks well apart. Get on one and the map opens, the match waiting while you choose a town, a landmark or any spot. A short hop takes about 3 seconds, the whole island 24. Nothing can hit you up there. Space lets go early, and you glide down. The perch stays empty for 75 seconds, and no taxi takes you in the three seconds after a fight with a trainer.

There are fewer as the circles close: 16 rides and 6 taxis at first, then 12 and 5, 8 and 3, 5 and 2, and 3 rides once the fourth circle is marked. The last two circles are fought on foot.

## The storm, supply drops and the raid

**The storm** closes in six circles over about fourteen and a half minutes. The first is marked 65 seconds after take-off. The white ring on the map is where the next one will be. The storm hurts you and the Pokémon you have out, not while you ride.

**Supply drops.** Each time circles 3 to 6 are marked, 4, 4, 3 and then 2 supply balls fall inside the next circle, each with a Revive on top of what a Center's ball holds. They show on the map.

**The raid** lands inside the second circle, announced 15 seconds ahead.

- **A legendary bird** in about half the matches: Articuno, Zapdos or Moltres, five levels above the trainers' middle level (15 to 28), with 3.5 times a wild Pokémon's health. Balls bounce off it until it is down to 30%, and your chance of catching it is at least your share of the damage done to it, times the ball's bonus. Beaten, it drops a Master Ball. It leaves trainers five or more levels below it alone, and flies away once the last circles start.
- **A Pokémon that Mega Evolves** in the others: Charizard, Alakazam, Slowbro, Gengar, Kangaskhan, Aerodactyl or Mewtwo. It does nothing until someone comes close or hits it, then changes in front of them. Nothing can hurt it while it does. How hard each move hits was set so that a stand-in player alone, with three Pokémon at the middle level, beats any of them in about six fights of ten; a bird in about three of four. Beaten, it leaves a Master Ball and a Key Stone, kept 15 seconds for whoever did the most damage.
- **A Key Stone** Mega Evolves your own Pokémon of those seven for 90 seconds: 100 more stat points, and sometimes a new type. The seconds stop while it is in its ball. Three or so also lie in the island's best item balls, and rivals use them too.

## Rivals

23 computer trainers, in four ranks: Rookie, Ace, Veteran and Leader. Each rank has its own aim, dodging and reaction time. Difficulty sets the mix:

| | Rookie | Ace | Veteran | Leader |
|---|---|---|---|---|
| Easy | 55% | 35% | 10% | – |
| Normal | 35% | 40% | 20% | 5% |
| Hard | 15% | 35% | 35% | 15% |

- For the first 75 seconds after landing they train on wild Pokémon and loot, and only fight a trainer right beside them.
- They catch, learn, evolve, heal, drink, use TMs and stones, ride, and take on the raid when they are strong enough. They have no pen.
- They keep to the next circle and find their way with A* on a 16-pixel grid of the island, round rocks, water and buildings, and follow a trainer they were fighting indoors.
- **They give you a chance.** Until four trainers are left only one hunts you at a time, unless you hit another. One flashes a red ! before it first fires at you. When one beats your Pokémon it holds fire for a few seconds.

## The end, and your record

If nobody left has a Pokémon that can fight or a way to get one, sudden death starts after 15 seconds and the storm closes over 30. The last circle is about 410 pixels across. In tests matches end at about 14 to 15 minutes.

When you are out, the camera pulls back over the island and a card shows your place, who knocked you out, KOs, catches, best level and time. Watch the rest, play again, or play the same match again. A knockout names everyone who hurt the trainer in the 15 seconds before.

Your best place, wins, matches, KOs, catches and shinies are kept in the browser. QUIT during a match asks first and counts as out; before you land it counts nothing. A save code (Settings → Save code) carries all of it to another device.

## Royale your way, and links

Change the rules for everyone in the match: the start (airship; on foot; halfway, with two circles closed, 19 rivals, Lv 20 and three Pokémon each; or the final circle, with 5 rivals and Lv 40), the number of rivals, the level, the storm (normal, fast, off), the bag (normal, full, empty), the wild Pokémon (normal, many, none) and the difficulty. A fast storm halves every storm time and doubles experience. After a later start everyone is safe for 3 seconds, you for 5 or until you attack. A match with changed rules is practice and stays out of your record; the difficulty alone doesn't count as a change.

A link to a match has its number in `seed=`. The rest are optional: `start=land`, `half` or `final`, `foes=` 1 to 23, `lv=` 5 to 50, `storm=fast` or `off`, `bag=full` or `none`, `wilds=many` or `none`, `diff=easy`, `normal` or `hard`. For example `?seed=7919&start=final&diff=hard`.

## Controls and screens

**Phone.** The stick moves, a light push sneaks. Tap a move to use it on the nearest target, or drag from it to aim, and back onto it to cancel; two fingers can drag two moves. DODGE, HEAL and RIDE do what they say. Tap the party to switch, hold the one that is out to release it.

**Computer.** WASD, mouse, left and right click or 1 to 4 for moves (hold to repeat), Space rolls, C sneaks, Q and E switch, G throws, R heals, X uses the best item, M rides, Shift locks on, V twice releases, T teaches or takes a move on offer. Tab or I, B and N open the three tabs, Esc pauses, [ and ] turn the camera, the wheel brings it closer.

**Controller.** Any button switches the hints to its own. Left stick moves, right stick aims, RT, LT, X and Y are the moves, A rolls and jumps, B heals, LB and RB switch. D-pad: up throws, down uses an item, left rides, right opens the map. View opens your Pokémon, the right stick locks on, the left stick held sneaks, Menu pauses. In the menus the D-pad moves a gold ring from button to button. It rumbles when you land, are hit, lose a Pokémon or go out.

**Your Pokémon (Tab).** Party and pen, each with its HP, condition, held item, moves and what it learns next. Use any item on any of them, send one out, swap between party and pen, or release one: it goes back to the wild and others can catch it. The match waits while a screen is open (not online).

**The bag (B).** Six pockets. Choose an item to read what it does and see on whom it would work; the best one is chosen for you. A ball shows the wild Pokémon in reach with the chance to catch each. New finds carry a red NEW tag.

**The map (N).** The whole island on an A to H, 1 to 8 grid: the storm, the circle and the next one, the airship's line, towns, landmarks, Centers, item balls you have seen, rides, taxis, the raid, wild Pokémon close by, and the rivals the minimap would show. Click a spot or a name for a waypoint. Z puts it in the safe zone, H at the nearest Center, C clears it. The minimap shows rivals within about 900 pixels, and everyone once six trainers are left.

**The HUD** draws at 100% on a phone at least 375 pixels wide, smaller on a smaller one down to 80%, and bigger on a large screen up to 150%. HUD SIZE in Settings makes it smaller or larger. A green chip by your card says when R would help, and whom.

**The camera** sits at a whole-pixel scale, CLOSE, MID or FAR.

## How it looks and sounds

**The stacked view** (VIEW: STACKED, the default). The island's trees, rocks, buildings, lanterns and crates are little voxel models drawn by sprite stacking: each is cut into one-voxel slices, drawn one above the other, each a pixel higher up the screen. Light comes from a fixed sun and is baked into each voxel, every model casts a shadow, trees sway, and tall scenery goes see-through while you stand behind it. The camera turns in 45-degree steps. Trainers and Pokémon stay upright pixel sprites that face the right way for the turn. VIEW: FLAT is the plain view from above.

**The airship** is a voxel model too, built from a drawing of the ship from above and from the side: a fat Poké Ball envelope, a red nose, a cross of four swept fins, two engine pods and a cabin with a drop hatch. Its propellers turn and its lights blink.

**The ground** is painted by the game, texel by texel, from its own colour ramps and small hand-drawn stamps: lit blades of grass, tall-grass clumps, rippled sand, cracked rock, town paving with moss in the joints. Big hits leave craters, scorch marks, puddles, frost and torn turf that fade after a minute and a half.

**The water** is a ripple simulation, a heightfield on a 4-pixel grid over the view, stepped once a game tick, only where the waves have reached. Anyone wading, swimming or surfing pushes a wake, shots leave a trail, hits make a ring that bounces off the banks. Waves that reach a bank break into foam. Lily pads, leaves, driftwood and seaweed rock on it. Out at sea short crests roll, and six-frame waves break along the beaches.

**Big hits shake the ground:** a ridge runs out through the floor and lifts what stands on it. Cloud shadows drift with the wind. In and near the storm the picture greys over, rain falls and lightning strikes along its wall.

**Motion.** The rules run 60 times a second and the picture is drawn part way between the last two steps, so it glides on any screen rate. SHAKE OFF turns off the camera shake, the ridges and the rumble, and reduced motion in the system's settings is respected.

**Pokémon and moves.** Sprite Collab's sprites, with their own walk, attack, shoot, hurt and sleep animations. Moves look and sound as they do in Pokémon Mystery Dungeon (MOVE ART: MYSTERY DUNGEON); CLASSIC draws them another way.

**Sound.** Every sound plays what Pokémon Emerald plays for the same thing: the ball's throw, bounces, shakes and click, hits by how effective they were, each condition, fainting, doors, level-ups and the rest. Pokémon cry when they come out, are caught, evolve or faint. The music is xDeviruchi's.
