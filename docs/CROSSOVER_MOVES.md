# Crossover fighters' move names

The 115 crossover fighters (ids 20001 and up) fight with Pokémon moves, and until version 1.14.0 they showed those moves' Pokémon names: Goku fired a Hyper Beam. Each fighter now has its own name for each of its 4 moves and its Ultimate, so Goku fires a Kamehameha.

**How it works**

- The names live in `tools/cross/cross.json`, as each fighter's `moves`: the 4 moves in the row's order, then the Ultimate.
- To rebuild the roster in `js/battle/cross.js`, run `python3 tools/cross/build.py --embed js/battle/cross.js --no-sprites`. The `--no-sprites` flag leaves the art alone.
- The game shows these names everywhere a player reads a move: the move buttons, the Battle Royale move bar, the Ultimate callout, the info card, the draft cards and search.
- Underneath, each move is still the Pokémon move it is built on. Type, power, kind, cooldown, sounds and the Pokémon-style animations (with PIXEL EFFECTS off) all come from that move.

**How the names were chosen**

- Where a fighter has a real signature attack that fits what the move does, it uses that attack (Kamehameha, Rasengan, Getsuga Tensho, Hadoken, Mega Buster).
- Otherwise the name describes the move in the character's style.
- No name is itself a Pokémon move, and no name is used twice by one fighter.

**The table**

Each cell gives the new name in bold, then the Pokémon move it is built on, its type and its kind, as the move buttons label it. An Ultimate shows the style it plays in.


## Dragon Ball

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Goku | **Afterimage Rush**<br>Quick Attack · Normal charge | **Ki Blast**<br>Aura Sphere · Fighting shot | **Kaio-ken Attack**<br>Close Combat · Fighting charge | **Ki Charge**<br>Bulk Up · Fighting power up | **Kamehameha**<br>Hyper Beam · Normal beam |
| Vegeta | **Elite Strike**<br>Brick Break · Fighting strike | **Blast Barrage**<br>Dark Pulse · Dark shot | **Saiyan Rush**<br>Dynamic Punch · Fighting charge | **Prince's Pride**<br>Nasty Plot · Dark power up | **Galick Gun**<br>Focus Blast · Fighting beam |
| SSJ Goku | **Rising Dragon**<br>Sky Uppercut · Fighting charge | **Super Ki Blast**<br>Aura Sphere · Fighting shot | **Dragon Fist**<br>Close Combat · Fighting charge | **Super Saiyan**<br>Bulk Up · Fighting power up | **Super Kamehameha**<br>Hyper Beam · Normal beam |
| SSJ Vegeta | **Saiyan Strike**<br>Brick Break · Fighting strike | **Big Bang Attack**<br>Night Daze · Dark shot | **Final Impact**<br>Dynamic Punch · Fighting charge | **Super Saiyan**<br>Nasty Plot · Dark power up | **Final Flash**<br>Focus Blast · Fighting beam |
| SSJ Gohan | **Masenko**<br>Aura Sphere · Fighting shot | **Rising Strike**<br>Sky Uppercut · Fighting charge | **Ki Scatter**<br>Swift · Normal spray | **Power Within**<br>Calm Mind · Psychic power up | **Kamehameha**<br>Hyper Beam · Normal beam |
| SSJ2 Gohan | **Ki Blast**<br>Aura Sphere · Fighting shot | **Lightning Rush**<br>Wild Charge · Electric charge | **Rage Punch**<br>Dynamic Punch · Fighting charge | **Super Saiyan 2**<br>Bulk Up · Fighting power up | **Father-Son Kamehameha**<br>Focus Blast · Fighting beam |
| Gotenks | **Gotenks Combo**<br>Double Kick · Fighting combo | **Galactic Donut**<br>Swift · Normal spray | **Die Die Missile**<br>Aura Sphere · Fighting shot | **Fusion Dance**<br>Work Up · Normal power up | **Big Tree Cannon**<br>Hyper Beam · Normal beam |
| SSJ Gotenks | **Ghost Attack**<br>Shadow Ball · Ghost shot | **Whirlwind Kicks**<br>Double Kick · Fighting combo | **Super Uppercut**<br>Sky Uppercut · Fighting charge | **Super Saiyan**<br>Bulk Up · Fighting power up | **Kamikaze Ghost**<br>Shadow Force · Ghost burrow |
| Frieza | **Death Beam**<br>Psybeam · Psychic shot | **Death Saucer**<br>Dark Pulse · Dark shot | **Death Wave**<br>Extrasensory · Psychic shot | **Full Power**<br>Nasty Plot · Dark power up | **Death Ball**<br>Psycho Boost · Psychic beam |
| Majin Buu | **Belly Bump**<br>Slam · Normal strike | **Majin Shout**<br>Hyper Voice · Normal spray | **Candy Beam**<br>Dazzling Gleam · Fairy spray | **Regenerate**<br>Recover · Normal heal | **Angry Explosion**<br>Boomburst · Normal blast |
| Piccolo | **Stretch Arm**<br>Vine Whip · Grass strike | **Light Grenade**<br>Aura Sphere · Fighting shot | **Demon Strike**<br>Brick Break · Fighting strike | **Regenerate**<br>Synthesis · Grass heal | **Special Beam Cannon**<br>Focus Blast · Fighting beam |
| Vegito | **Vegito Rush**<br>Sky Uppercut · Fighting charge | **Spirit Sword**<br>Psycho Cut · Psychic shot | **Ki Volley**<br>Aura Sphere · Fighting shot | **Potara Power**<br>Bulk Up · Fighting power up | **Final Kamehameha**<br>Focus Blast · Fighting beam |

## Naruto

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Naruto | **Uzumaki Barrage**<br>Arm Thrust · Fighting combo | **Shuriken Volley**<br>Water Shuriken · Water volley | **Rasengan**<br>Aura Sphere · Fighting shot | **Shadow Clones**<br>Double Team · Normal speed up | **Rasenshuriken**<br>Hurricane · Flying barrage |
| Sasuke | **Kusanagi Slash**<br>Night Slash · Dark strike | **Fireball Jutsu**<br>Flame Burst · Fire shot | **Chidori**<br>Plasma Fists · Electric charge | **Sharingan**<br>Agility · Psychic speed up | **Kirin**<br>Thunder · Electric barrage |
| Kyubi Naruto | **Fox Barrage**<br>Arm Thrust · Fighting combo | **Chakra Claw**<br>Lash Out · Dark strike | **Fox Uppercut**<br>Sky Uppercut · Fighting charge | **Kyubi Cloak**<br>Bulk Up · Fighting power up | **Kyubi Rampage**<br>Close Combat · Fighting charge |
| Kakashi | **Chidori**<br>Spark · Electric strike | **Kunai Spread**<br>Swift · Normal spray | **Ninja Hounds**<br>Thunder Punch · Electric strike | **Substitution**<br>Double Team · Normal speed up | **Raikiri**<br>Volt Tackle · Electric charge |
| Sakura | **Chakra Scalpel**<br>Force Palm · Fighting strike | **Shannaro!**<br>Brick Break · Fighting strike | **Kunoichi Rush**<br>Play Rough · Fairy charge | **Medical Jutsu**<br>Moonlight · Fairy heal | **Cherry Blossom Impact**<br>Hammer Arm · Fighting leap |

## One Piece

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Luffy | **Gum-Gum Gatling**<br>Arm Thrust · Fighting combo | **Gum-Gum Pistol**<br>Dynamic Punch · Fighting charge | **Meat Power**<br>Bulk Up · Fighting power up | **Gum-Gum Axe**<br>Mega Kick · Normal leap | **Gum-Gum Bazooka**<br>Giga Impact · Normal charge |
| Gear 2 Luffy | **Jet Pistol**<br>Quick Attack · Normal charge | **Jet Gatling**<br>Double Hit · Normal combo | **Jet Stamp**<br>Sky Uppercut · Fighting charge | **Gear Second**<br>Bulk Up · Fighting power up | **Jet Bazooka**<br>Giga Impact · Normal charge |
| Nami | **Thunder Ball**<br>Thunder Shock · Electric shot | **Rain Tempo**<br>Water Pulse · Water shot | **Thunder Lance**<br>Thunderbolt · Electric beam | **Mirage Tempo**<br>Agility · Psychic speed up | **Thunderbolt Tempo**<br>Thunder · Electric barrage |
| Nami (Perfect) | **Thunder Charge**<br>Charge Beam · Electric shot | **Cool Ball**<br>Scald · Water shot | **Cyclone Tempo**<br>Discharge · Electric blast | **Mirage Tempo**<br>Agility · Psychic speed up | **Thunder Lance Tempo**<br>Thunder · Electric barrage |
| Zoro | **Tora Gari**<br>Smart Strike · Steel strike | **Tatsumaki**<br>Aerial Ace · Flying strike | **Oni Giri**<br>Cross Chop · Fighting charge | **Santoryu**<br>Swords Dance · Normal power up | **Sanzen Sekai**<br>Sunsteel Strike · Steel charge |
| Sanji | **Party Table Kick**<br>Double Kick · Fighting combo | **Diable Jambe**<br>Fire Lash · Fire strike | **Mouton Shot**<br>Jump Kick · Fighting leap | **Black Leg**<br>Bulk Up · Fighting power up | **Concasse**<br>High Jump Kick · Fighting leap |
| Robin | **Dos Fleur**<br>Confusion · Psychic shot | **Clutch**<br>Psyshock · Psychic shot | **Seis Fleur**<br>Dark Pulse · Dark shot | **Cien Fleur**<br>Calm Mind · Psychic power up | **Gigantesco Mano**<br>Future Sight · Psychic barrage |
| Franky | **Strong Right**<br>Bullet Punch · Steel charge | **Fresh Fire**<br>Flamethrower · Fire beam | **Weapons Left**<br>Flash Cannon · Steel shot | **Super Armor**<br>Iron Defense · Steel protect | **Radical Beam**<br>Steel Beam · Steel beam |

## Bleach

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Ichigo | **Zangetsu Slash**<br>Night Slash · Dark strike | **Flash Step**<br>Shadow Sneak · Ghost charge | **Getsuga Tensho**<br>Psycho Cut · Psychic shot | **Bankai**<br>Swords Dance · Normal power up | **Mugetsu**<br>Shadow Force · Ghost burrow |
| Renji | **Zabimaru**<br>Steel Wing · Steel strike | **Snake Tail**<br>Dragon Tail · Dragon strike | **Baboon Fang**<br>Fire Fang · Fire strike | **Hihio Zabimaru**<br>Swords Dance · Normal power up | **Higa Zekko**<br>Iron Tail · Steel charge |
| Rukia | **Snow Dance**<br>Icy Wind · Ice spray | **Tsukishiro**<br>Ice Beam · Ice beam | **Sokatsui**<br>Shadow Ball · Ghost shot | **Kido Chant**<br>Calm Mind · Psychic power up | **Hakuren**<br>Blizzard · Ice spray |
| Hitsugaya | **Guncho Tsurara**<br>Frost Breath · Ice shot | **Hyorinmaru**<br>Ice Beam · Ice beam | **Ice Dragon**<br>Dragon Pulse · Dragon shot | **Daiguren**<br>Calm Mind · Psychic power up | **Hyoten Hyakkaso**<br>Draco Meteor · Dragon barrage |
| Chad | **Gigante Jab**<br>Bullet Punch · Steel charge | **El Directo**<br>Aura Sphere · Fighting shot | **Diablo Fist**<br>Dynamic Punch · Fighting charge | **Gigante Guard**<br>Iron Defense · Steel protect | **La Muerte**<br>Focus Blast · Fighting beam |

## Sonic the Hedgehog

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Sonic | **Spin Dash**<br>Take Down · Normal charge | **Spin Attack**<br>Rapid Spin · Normal strike | **Sonic Wind**<br>Air Slash · Flying shot | **Boost**<br>Agility · Psychic speed up | **Light Speed Dash**<br>Giga Impact · Normal charge |
| Shadow | **Homing Attack**<br>Kowtow Cleave · Dark charge | **Chaos Spear**<br>Psycho Cut · Psychic shot | **Shadow Kick**<br>Lash Out · Dark strike | **Chaos Control**<br>Double Team · Normal speed up | **Chaos Blast**<br>Psycho Boost · Psychic beam |
| Knuckles | **Spiral Upper**<br>Brick Break · Fighting strike | **Drill Claw**<br>Dig · Ground burrow | **Drill Dive**<br>Hammer Arm · Fighting leap | **Heat Knuckles**<br>Bulk Up · Fighting power up | **Knuckle Quake**<br>Earthquake · Ground blast |
| Tails | **Dummy Ring**<br>Gust · Flying shot | **Tail Shot**<br>Air Slash · Flying shot | **Cyclone Blaster**<br>Flash Cannon · Steel shot | **Tail Copter**<br>Tailwind · Flying speed up | **Tornado Strike**<br>Hurricane · Flying barrage |
| Amy | **Lovely Heart**<br>Draining Kiss · Fairy shot | **Hammer Bonk**<br>Iron Head · Steel strike | **Hammer Spin**<br>Play Rough · Fairy charge | **Love Power**<br>Work Up · Normal power up | **Piko Hammer**<br>Gigaton Hammer · Steel charge |
| Cream | **Cheese Toss**<br>Fairy Wind · Fairy shot | **Flower Flurry**<br>Swift · Normal spray | **Chao Sparkle**<br>Dazzling Gleam · Fairy spray | **Cheese Hug**<br>Wish · Normal heal | **Chao Beam**<br>Moonblast · Fairy beam |
| Rouge | **Heart Bomb**<br>Feint Attack · Dark strike | **Bat Wing**<br>Wing Attack · Flying strike | **Jewel Thief**<br>Night Slash · Dark strike | **Treasure Hunt**<br>Hone Claws · Dark power up | **Screw Kick**<br>Foul Play · Dark charge |
| Dr. Eggman | **Egg Laser**<br>Mirror Shot · Steel shot | **Robo Claw**<br>Thief · Dark strike | **Egg Cannon**<br>Flash Cannon · Steel shot | **Evil Genius**<br>Nasty Plot · Dark power up | **Missile Storm**<br>Doom Desire · Steel barrage |
| Chaos | **Water Shot**<br>Water Gun · Water shot | **Liquid Lunge**<br>Aqua Tail · Water charge | **Chaos Torrent**<br>Scald · Water shot | **Liquid Form**<br>Withdraw · Water protect | **Perfect Chaos**<br>Hydro Pump · Water beam |
| E-102 Gamma | **Gamma Laser**<br>Mirror Shot · Steel shot | **Burner Arm**<br>Flamethrower · Fire beam | **Homing Missile**<br>Flash Cannon · Steel shot | **Shield Mode**<br>Iron Defense · Steel protect | **Gamma Missiles**<br>Steel Beam · Steel beam |
| Emerl | **Spark Burst**<br>Swift · Normal spray | **Gizoid Claw**<br>Metal Claw · Steel strike | **Copy Blast**<br>Tri Attack · Normal shot | **Copy Skill**<br>Sharpen · Normal power up | **Gizoid Rampage**<br>Multi-Attack · Normal charge |

## Mega Man

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Mega Man | **Mega Buster**<br>Flash Cannon · Steel shot | **Thunder Beam**<br>Charge Beam · Electric shot | **Fire Storm**<br>Flame Burst · Fire shot | **Leaf Shield**<br>Iron Defense · Steel protect | **Charge Shot**<br>Steel Beam · Steel beam |
| Proto Man | **Proto Buster**<br>Mirror Shot · Steel shot | **Proto Strike**<br>Aura Sphere · Fighting shot | **Rapid Buster**<br>Flash Cannon · Steel shot | **Proto Shield**<br>Iron Defense · Steel protect | **Big Bang Strike**<br>Steel Beam · Steel beam |
| Bass | **Bass Buster**<br>Mirror Shot · Steel shot | **Dark Buster**<br>Dark Pulse · Dark shot | **Spread Buster**<br>Flash Cannon · Steel shot | **Treble Boost**<br>Nasty Plot · Dark power up | **Bass Barrage**<br>Doom Desire · Steel barrage |
| Duo | **Duo Rush**<br>Bullet Punch · Steel charge | **Duo Punch**<br>Brick Break · Fighting strike | **Shoulder Bash**<br>Iron Head · Steel strike | **Energy Charge**<br>Bulk Up · Fighting power up | **Giant Fist**<br>Double Iron Bash · Steel combo |

## Mega Man Zero

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Zero | **Z-Saber**<br>Smart Strike · Steel strike | **Dash Slash**<br>Bullet Punch · Steel charge | **Buster Shot**<br>Flash Cannon · Steel shot | **Charge Saber**<br>Swords Dance · Normal power up | **Genmu Zero**<br>Sunsteel Strike · Steel charge |

## Street Fighter

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Ryu | **Hadoken**<br>Aura Sphere · Fighting shot | **Shoryuken**<br>Sky Uppercut · Fighting charge | **Hurricane Kick**<br>Double Kick · Fighting combo | **Denjin Charge**<br>Bulk Up · Fighting power up | **Shinku Hadoken**<br>Focus Blast · Fighting beam |
| Chun-Li | **Lightning Legs**<br>Double Kick · Fighting combo | **Kikoken**<br>Aura Sphere · Fighting shot | **Spin Bird Kick**<br>Rapid Spin · Normal strike | **Hazanshu**<br>Axe Kick · Fighting leap | **Hoyokusen**<br>High Jump Kick · Fighting leap |
| Ken | **Hadoken**<br>Aura Sphere · Fighting shot | **Jinrai Kick**<br>Fire Punch · Fire strike | **Shoryuken**<br>Sky Uppercut · Fighting charge | **Battle Spirit**<br>Bulk Up · Fighting power up | **Shoryureppa**<br>Flare Blitz · Fire charge |
| Akuma | **Gou Hadoken**<br>Aura Sphere · Fighting shot | **Zanku Hadoken**<br>Dark Pulse · Dark shot | **Gou Shoryuken**<br>Sky Uppercut · Fighting charge | **Satsui no Hado**<br>Nasty Plot · Dark power up | **Messatsu Gohado**<br>Focus Blast · Fighting beam |
| Sagat | **Tiger Shot**<br>Aura Sphere · Fighting shot | **Tiger Knee**<br>Brick Break · Fighting strike | **Tiger Uppercut**<br>Sky Uppercut · Fighting charge | **Tiger Charge**<br>Bulk Up · Fighting power up | **Tiger Genocide**<br>High Jump Kick · Fighting leap |
| M. Bison | **Psycho Shot**<br>Psycho Cut · Psychic shot | **Shadaloo Wave**<br>Dark Pulse · Dark shot | **Psycho Ball**<br>Psyshock · Psychic shot | **Psycho Power**<br>Nasty Plot · Dark power up | **Psycho Crusher**<br>Psycho Boost · Psychic beam |
| Guy | **Houzantou**<br>Feint Attack · Dark strike | **Senpukyaku**<br>Double Kick · Fighting combo | **Izuna Drop**<br>Night Slash · Dark strike | **Hayagake**<br>Agility · Psychic speed up | **Bushin Hasoken**<br>Close Combat · Fighting charge |
| Cammy | **Spiral Arrow**<br>Double Kick · Fighting combo | **Cannon Spike**<br>Aerial Ace · Flying strike | **Hooligan Combo**<br>Jump Kick · Fighting leap | **Killer Bee**<br>Agility · Psychic speed up | **Spin Drive Smasher**<br>High Jump Kick · Fighting leap |
| Zangief | **Piledriver**<br>Vital Throw · Fighting strike | **Body Splash**<br>Body Slam · Normal leap | **Double Lariat**<br>Cross Chop · Fighting charge | **Red Cyclone**<br>Bulk Up · Fighting power up | **Atomic Buster**<br>Superpower · Fighting charge |
| Dhalsim | **Yoga Fire**<br>Ember · Fire shot | **Yoga Blast**<br>Confusion · Psychic shot | **Yoga Flame**<br>Flamethrower · Fire beam | **Meditation**<br>Calm Mind · Psychic power up | **Yoga Inferno**<br>Inferno · Fire eruption |
| Sakura Kasugano | **Hadoken**<br>Aura Sphere · Fighting shot | **Shunpukyaku**<br>Double Kick · Fighting combo | **Shouoken**<br>Sky Uppercut · Fighting charge | **Sakura Spirit**<br>Work Up · Normal power up | **Midare Zakura**<br>Dynamic Punch · Fighting charge |
| Vega | **Claw Slash**<br>Metal Claw · Steel strike | **Crystal Flash**<br>Night Slash · Dark strike | **Scarlet Terror**<br>Smart Strike · Steel strike | **Beauty Pose**<br>Swords Dance · Normal power up | **Bloody High Claw**<br>Sunsteel Strike · Steel charge |
| Balrog | **Crazy Buffalo**<br>Arm Thrust · Fighting combo | **Buffalo Head**<br>Payback · Dark strike | **Dash Straight**<br>Dynamic Punch · Fighting charge | **Turn Punch**<br>Bulk Up · Fighting power up | **Gigaton Blow**<br>Close Combat · Fighting charge |
| Blanka | **Spark Ball**<br>Thunder Shock · Electric shot | **Electric Thunder**<br>Spark · Electric strike | **Wild Bite**<br>Headbutt · Normal strike | **Jungle Roar**<br>Charge · Electric power up | **Rolling Attack**<br>Volt Tackle · Electric charge |
| E. Honda | **Hundred Hand Slap**<br>Arm Thrust · Fighting combo | **Sumo Smash**<br>Body Slam · Normal leap | **Sumo Headbutt**<br>Headbutt · Normal strike | **Shiko Stomp**<br>Bulk Up · Fighting power up | **Super Head Ram**<br>Superpower · Fighting charge |
| Rose | **Soul Spark**<br>Confusion · Psychic shot | **Soul Reflect**<br>Hex · Ghost shot | **Soul Spiral**<br>Psychic · Psychic beam | **Soul Satellite**<br>Calm Mind · Psychic power up | **Aura Soul Spark**<br>Psystrike · Psychic beam |
| Gen | **Hyakurenko**<br>Poison Jab · Poison strike | **Mantis Strikes**<br>Arm Thrust · Fighting combo | **Gekiro**<br>Cross Poison · Poison strike | **Crane Stance**<br>Focus Energy · Normal power up | **Assassin Fist**<br>Gunk Shot · Poison shot |
| Rolento | **Patriot Circle**<br>Arm Thrust · Fighting combo | **Baton Smash**<br>Smart Strike · Steel strike | **Mekong Delta**<br>Brick Break · Fighting strike | **Soldier Spirit**<br>Swords Dance · Normal power up | **Take No Prisoner**<br>Close Combat · Fighting charge |
| Cody | **Bad Stone**<br>Rock Tomb · Rock shot | **Final Destruction**<br>Arm Thrust · Fighting combo | **Criminal Upper**<br>Sky Uppercut · Fighting charge | **Prison Break**<br>Bulk Up · Fighting power up | **Dead End Irony**<br>Close Combat · Fighting charge |
| Dan | **Gadoken**<br>Aura Sphere · Fighting shot | **Dankukyaku**<br>Jump Kick · Fighting leap | **Koryuken**<br>Sky Uppercut · Fighting charge | **Saikyo Taunt**<br>Work Up · Normal power up | **Shinku Gadoken**<br>Focus Blast · Fighting beam |
| Juli | **Spin Knuckle**<br>Double Kick · Fighting combo | **Psycho Streak**<br>Psycho Cut · Psychic shot | **Cannon Strike**<br>Jump Kick · Fighting leap | **Shadaloo Doll**<br>Agility · Psychic speed up | **Spiral Drop**<br>High Jump Kick · Fighting leap |
| Juni | **Axel Knuckles**<br>Arm Thrust · Fighting combo | **Psycho Bolt**<br>Psybeam · Psychic shot | **Rising Spike**<br>Sky Uppercut · Fighting charge | **Doll Program**<br>Agility · Psychic speed up | **Spiral Arrow**<br>Close Combat · Fighting charge |
| Charlie | **Sonic Break**<br>Razor Wind · Normal spray | **Crossfire Blitz**<br>Double Kick · Fighting combo | **Knee Bazooka**<br>Brick Break · Fighting strike | **Steady Aim**<br>Focus Energy · Normal power up | **Somersault Justice**<br>High Jump Kick · Fighting leap |
| Karin | **Guren Ken**<br>Force Palm · Fighting strike | **Ohoho Laugh**<br>Draining Kiss · Fairy shot | **Ressenha**<br>Play Rough · Fairy charge | **Kanzuki Pride**<br>Work Up · Normal power up | **Kanzuki Finale**<br>Close Combat · Fighting charge |
| Adon | **Jaguar Assault**<br>Double Kick · Fighting combo | **Jaguar Tooth**<br>Feint Attack · Dark strike | **Rising Jaguar**<br>Jump Kick · Fighting leap | **Jaguar Pride**<br>Hone Claws · Dark power up | **Jaguar Revolver**<br>High Jump Kick · Fighting leap |
| Birdie | **Bull Head**<br>Headbutt · Normal strike | **Bull Horn**<br>Knock Off · Dark strike | **Bandit Chain**<br>Body Slam · Normal leap | **Donut Break**<br>Bulk Up · Fighting power up | **Bull Revenger**<br>Skull Bash · Normal charge |
| R. Mika | **Brimstone**<br>Vital Throw · Fighting strike | **Peach Kiss**<br>Draining Kiss · Fairy shot | **Shooting Peach**<br>Body Press · Fighting leap | **Mic Performance**<br>Bulk Up · Fighting power up | **Peach Assault**<br>Axe Kick · Fighting leap |
| Sodom | **Jigoku Scrape**<br>Smart Strike · Steel strike | **Butsumetsu Buster**<br>Vital Throw · Fighting strike | **Daikyo Burning**<br>Iron Head · Steel strike | **Samurai Armor**<br>Iron Defense · Steel protect | **Meido Gohoumu**<br>Double Iron Bash · Steel combo |

## Dr. Slump

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Arale | **Robo Headbutt**<br>Headbutt · Normal strike | **Arale Punch**<br>Iron Head · Steel strike | **N'cha Blast**<br>Hyper Voice · Normal spray | **Hoyoyo!**<br>Work Up · Normal power up | **Kiiin!**<br>Giga Impact · Normal charge |
| Dr. Mashirito | **Dirty Trick**<br>Thief · Dark strike | **Eye Laser**<br>Mirror Shot · Steel shot | **Arm Cannon**<br>Flash Cannon · Steel shot | **Evil Scheme**<br>Nasty Plot · Dark power up | **Missile Barrage**<br>Doom Desire · Steel barrage |
| Caramelman J | **Rocket Punch**<br>Bullet Punch · Steel charge | **Shock Ray**<br>Charge Beam · Electric shot | **Arm Cannon**<br>Flash Cannon · Steel shot | **Steel Body**<br>Iron Defense · Steel protect | **Caramel Beam**<br>Steel Beam · Steel beam |

## Fist of the North Star

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Kenshiro | **Pressure Point**<br>Force Palm · Fighting strike | **Hokuto Strike**<br>Brick Break · Fighting strike | **Hokuto Rush**<br>Dynamic Punch · Fighting charge | **Musou Tensei**<br>Focus Energy · Normal power up | **Hyakuretsu Ken**<br>Close Combat · Fighting charge |
| Raoh | **Gouken Smash**<br>Hammer Arm · Fighting leap | **Tenha Kassatsu**<br>Aura Sphere · Fighting shot | **Iron Grip**<br>Crunch · Dark strike | **Fist King Aura**<br>Bulk Up · Fighting power up | **Hokuto Gouken**<br>Focus Blast · Fighting beam |

## Kinnikuman

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Kinnikuman | **Muscle Throw**<br>Vital Throw · Fighting strike | **Kinniku Buster**<br>Body Slam · Normal leap | **Flying Chop**<br>Cross Chop · Fighting charge | **Garlic Power**<br>Bulk Up · Fighting power up | **Muscle Spark**<br>High Jump Kick · Fighting leap |

## Kochikame

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Ryotsu | **Nightstick**<br>Facade · Normal strike | **Ryo-san Punch**<br>Brick Break · Fighting strike | **Diving Flop**<br>Body Slam · Normal leap | **Get-Rich Scheme**<br>Swords Dance · Normal power up | **Ryo-san Rampage**<br>Double-Edge · Normal charge |

## D.Gray-man

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Allen | **Edge End**<br>Metal Claw · Steel strike | **Clown Belt**<br>Play Rough · Fairy charge | **Cross Grave**<br>Flash Cannon · Steel shot | **Crown Clown**<br>Swords Dance · Normal power up | **Sword of Exorcism**<br>Springtide Storm · Fairy spray |
| Lenalee | **Kirikaze**<br>Aerial Ace · Flying strike | **Round Dance**<br>Double Kick · Fighting combo | **Sky Stomp**<br>Bounce · Flying fly | **Dark Boots**<br>Tailwind · Flying speed up | **Meteor Kick**<br>Sky Attack · Flying fly |

## Hunter x Hunter

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Gon | **Wild Dash**<br>Quick Attack · Normal charge | **Stone Headbutt**<br>Headbutt · Normal strike | **Jajanken Scissors**<br>Brick Break · Fighting strike | **First Comes Rock**<br>Focus Energy · Normal power up | **Jajanken Rock**<br>Skull Bash · Normal charge |
| Killua | **Lightning Palm**<br>Thunder Punch · Electric strike | **Assassin Claw**<br>Night Slash · Dark strike | **Shippu Jinrai**<br>Wild Charge · Electric charge | **Godspeed**<br>Agility · Psychic speed up | **Narukami**<br>Bolt Strike · Electric charge |

## Yu Yu Hakusho

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Hiei | **Flame Sword**<br>Flame Wheel · Fire strike | **Jagan Slash**<br>Night Slash · Dark strike | **Mortal Flame**<br>Fire Punch · Fire strike | **Jagan Eye**<br>Agility · Psychic speed up | **Kokuryuha**<br>Flare Blitz · Fire charge |
| Kurama | **Rose Whip**<br>Vine Whip · Grass strike | **Petal Storm**<br>Razor Leaf · Grass spray | **Thorn Rush**<br>Leaf Blade · Grass charge | **Yoko Kurama**<br>Growth · Normal power up | **Ojigi Plant**<br>Power Whip · Grass eruption |
| Yusuke | **Spirit Shotgun**<br>Shadow Punch · Ghost strike | **Haymaker**<br>Brick Break · Fighting strike | **Spirit Uppercut**<br>Sky Uppercut · Fighting charge | **Spirit Charge**<br>Bulk Up · Fighting power up | **Spirit Gun**<br>Shadow Ball · Ghost shot |

## Shaman King

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Yoh | **Spirit Lunge**<br>Shadow Sneak · Ghost charge | **Amida Slash**<br>Shadow Claw · Ghost strike | **Harusame Strike**<br>Smart Strike · Steel strike | **Over Soul**<br>Swords Dance · Normal power up | **Buddha Giri**<br>Shadow Force · Ghost burrow |
| Yoh (Spirit Sword) | **Spirit Slash**<br>Shadow Claw · Ghost strike | **Futsunomitama**<br>Iron Head · Steel strike | **Ghost Step**<br>Phantom Force · Ghost burrow | **Spirit of Sword**<br>Swords Dance · Normal power up | **Hyper Buddha Giri**<br>Shadow Force · Ghost burrow |
| Anna | **Legendary Slap**<br>Knock Off · Dark strike | **Prayer Beads**<br>Hex · Ghost shot | **Oni Summon**<br>Shadow Ball · Ghost shot | **Itako Rite**<br>Nasty Plot · Dark power up | **Zenki & Goki**<br>Foul Play · Dark charge |

## JoJo's Bizarre Adventure

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Jotaro | **Ora Jabs**<br>Arm Thrust · Fighting combo | **Star Grab**<br>Vital Throw · Fighting strike | **Star Finger**<br>Zen Headbutt · Psychic strike | **Star Platinum**<br>Focus Energy · Normal power up | **ORA ORA ORA!**<br>Drain Punch · Fighting combo |
| DIO | **Vampire Bite**<br>Bite · Dark strike | **Knife Throw**<br>Psycho Cut · Psychic shot | **MUDA MUDA**<br>Lash Out · Dark strike | **The World**<br>Hone Claws · Dark power up | **Road Roller**<br>Foul Play · Dark charge |

## Saint Seiya

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Seiya | **Pegasus Meteor**<br>Arm Thrust · Fighting combo | **Pegasus Wing**<br>Wing Attack · Flying strike | **Rolling Crash**<br>Sky Uppercut · Fighting charge | **Burning Cosmo**<br>Bulk Up · Fighting power up | **Pegasus Comet**<br>Close Combat · Fighting charge |
| Hyoga | **Diamond Dust**<br>Icy Wind · Ice spray | **Freezing Fist**<br>Ice Punch · Ice strike | **Aurora Thunder**<br>Ice Beam · Ice beam | **Swan Dance**<br>Calm Mind · Psychic power up | **Aurora Execution**<br>Blizzard · Ice spray |

## Rurouni Kenshin

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Kenshin | **Battojutsu**<br>Quick Attack · Normal charge | **Ryu Sho Sen**<br>Smart Strike · Steel strike | **Ryu Tsui Sen**<br>Aerial Ace · Flying strike | **Shinsoku**<br>Agility · Psychic speed up | **Kuzu Ryu Sen**<br>Sunsteel Strike · Steel charge |

## Bobobo-bo Bo-bobo

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Bobobo | **Nose Hair Whip**<br>Vine Whip · Grass strike | **Afro Slam**<br>Slam · Normal strike | **Nonsense Shout**<br>Hyper Voice · Normal spray | **Afro Power**<br>Swords Dance · Normal power up | **Super Nose Hair**<br>Giga Impact · Normal charge |
| Don Patch | **Spiky Spin**<br>Rapid Spin · Normal strike | **Hajike Barrage**<br>Fury Attack · Normal combo | **Sun Spike**<br>Flame Wheel · Fire strike | **Hajike Mode**<br>Work Up · Normal power up | **Patch Rampage**<br>Thrash · Normal charge |

## Pyuu to Fuku! Jaguar

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Jaguar | **Recorder Toot**<br>Echoed Voice · Normal shot | **Recorder Solo**<br>Uproar · Normal beam | **Nonsense Wave**<br>Confusion · Psychic shot | **Tuning Up**<br>Calm Mind · Psychic power up | **Grand Finale**<br>Boomburst · Normal blast |

## Ninku

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Fuusuke | **Wind Pellet**<br>Gust · Flying shot | **Ninku Kicks**<br>Double Kick · Fighting combo | **Wind Blade**<br>Air Slash · Flying shot | **Wind Step**<br>Tailwind · Flying speed up | **Great Typhoon**<br>Hurricane · Flying barrage |

## Gintama

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Gintoki | **Lake Toya Slash**<br>Slash · Normal strike | **Yorozuya Punch**<br>Brick Break · Fighting strike | **Bokuto Smash**<br>Crush Claw · Normal strike | **Strawberry Milk**<br>Swords Dance · Normal power up | **Shiroyasha**<br>Double-Edge · Normal charge |
| Kagura | **Umbrella Bash**<br>Force Palm · Fighting strike | **Umbrella Gun**<br>Hidden Power · Normal shot | **Yato Punch**<br>Dynamic Punch · Fighting charge | **Sukonbu**<br>Bulk Up · Fighting power up | **Yato Rampage**<br>Superpower · Fighting charge |

## Sakigake!! Otokojuku

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Heihachi | **Shoulder Throw**<br>Vital Throw · Fighting strike | **Burning Fist**<br>Fire Punch · Fire strike | **Iron Chop**<br>Cross Chop · Fighting charge | **Otokojuku Spirit**<br>Bulk Up · Fighting power up | **Principal's Fury**<br>Focus Blast · Fighting beam |
| Momotaro | **Katana Draw**<br>Smart Strike · Steel strike | **Otoko Fist**<br>Brick Break · Fighting strike | **Blade Rush**<br>Iron Tail · Steel charge | **Ready Stance**<br>Swords Dance · Normal power up | **Grand Ichimonji**<br>Gigaton Hammer · Steel charge |

## Black Cat

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Train | **Hades Shot**<br>Mirror Shot · Steel shot | **Bad Luck Shot**<br>Dark Pulse · Dark shot | **Reflect Shot**<br>Flash Cannon · Steel shot | **Cat Instinct**<br>Hone Claws · Dark power up | **Railgun**<br>Steel Beam · Steel beam |
| Sven | **Vision Eye**<br>Confusion · Psychic shot | **Case Bash**<br>Iron Head · Steel strike | **Grasp Eye**<br>Psyshock · Psychic shot | **Case Shield**<br>Light Screen · Psychic protect | **Dead or Alive**<br>Psystrike · Psychic beam |
| Eve | **Blade Hair**<br>Metal Claw · Steel strike | **Nano Spear**<br>Draining Kiss · Fairy shot | **Nano Hammer**<br>Iron Head · Steel strike | **Angel Wings**<br>Autotomize · Steel speed up | **Nano Fists**<br>Double Iron Bash · Steel combo |

## Busou Renkin

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Kazuki | **Lance Swipe**<br>Metal Claw · Steel strike | **Sunshine Spark**<br>Spark · Electric strike | **Lance Charge**<br>Spin Out · Steel charge | **Busou Renkin**<br>Swords Dance · Normal power up | **Sunshine Heart**<br>Gigaton Hammer · Steel charge |

## Majin Tantei Nogami Neuro

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Neuro | **Demon Bite**<br>Bite · Dark strike | **Evil Tool Blast**<br>Dark Pulse · Dark shot | **Mystery Hunt**<br>Psycho Cut · Psychic shot | **Sinister Grin**<br>Nasty Plot · Dark power up | **Demon's Feast**<br>Night Daze · Dark shot |

## Houshin Engi

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Taikoubou | **Dashinben**<br>Gust · Flying shot | **Wind Fang**<br>Air Slash · Flying shot | **Spirit Ray**<br>Psybeam · Psychic shot | **Taikyokuzu**<br>Calm Mind · Psychic power up | **Heaven's Gale**<br>Hurricane · Flying barrage |

## Taizo Mote King Saga

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Taizo | **Body Check**<br>Tackle · Normal strike | **Hard Headbutt**<br>Headbutt · Normal strike | **Mote Shout**<br>Hyper Voice · Normal spray | **Cool Pose**<br>Work Up · Normal power up | **Mote King Rush**<br>Double-Edge · Normal charge |

## Jigoku Sensei Nube

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Yukime | **Snow Breath**<br>Powder Snow · Ice spray | **Icicle Shot**<br>Frost Breath · Ice shot | **Ghost Wind**<br>Ominous Wind · Ghost shot | **Frozen Heart**<br>Calm Mind · Psychic power up | **Whiteout**<br>Blizzard · Ice spray |

## Death Note

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Near | **Dice Throw**<br>Confusion · Psychic shot | **Deduction**<br>Psyshock · Psychic shot | **Toy Barrage**<br>Swift · Normal spray | **Puzzle Wall**<br>Reflect · Psychic protect | **Checkmate**<br>Future Sight · Psychic barrage |

## Yu-Gi-Oh!

| Fighter | Move 1 | Move 2 | Move 3 | Move 4 | Ultimate |
|---|---|---|---|---|---|
| Kaiba | **White Lightning**<br>Dragon Breath · Dragon shot | **Burst Stream**<br>Dragon Pulse · Dragon shot | **Card Toss**<br>Swift · Normal spray | **Duelist Pride**<br>Nasty Plot · Dark power up | **Neutron Blast**<br>Eternabeam · Dragon beam |
| Yugi | **Card Trick**<br>Psybeam · Psychic shot | **Mind Crush**<br>Dark Pulse · Dark shot | **Dark Magic Attack**<br>Psychic · Psychic beam | **Heart of Cards**<br>Calm Mind · Psychic power up | **Exodia Obliterate**<br>Psystrike · Psychic beam |
