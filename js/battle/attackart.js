'use strict';
// Battle: which of Pokémon Mystery Dungeon's effects each move plays, for js/battle/attacks.js.
// ===== THE MOVES' ART (since 1.133.0) =====
// PMD Origins keeps, for every move, which effect pictures it plays and where (its Data/Skill files). This is that list, put into plain
// words and gone over by hand in PokeRift, this game's sibling: 129 moves the archive has nothing for, or whose own art suits a real-time
// fight badly, were given others of its effects there. To change a move's look, change its line; the page needs no building.
// A line: the move, then what plays where, parted by semicolons:
//   c on the user as it starts   t what flies   s what streams along the way   k where a close blow lands   a all over what is hit
//   x at the heart of a blast    h on whoever is hit   b a beam's own sheet    z a bolt or a column of light from the sky
// An effect: its file / ticks a frame, and if need be / first-last of its frames / dN always facing N / hN so many of its pixels off the
// ground / vN rising so many a second / u behind the Pokémon.
const MD_MOVES = `
Vine Whip: c Vine_Whip/3; h Vine_Whip_2/3
Sludge Wave: a Bubbles_Purple/3/v20; x Bubbles_Purple/3/v20
Take Down: h Brave_Bird_Hit/2
Sleep Powder: a Spores_RSE_Green/6/h24/v-15; h Puff_Green/3
Solar Beam: c Solar_Beam_Charge/1; b Beam_2/3
Razor Leaf: t Razor_Leaf/3; h Razor_Leaf_Charge/2/h20
Poison Powder: a Spores_RSE_Purple/6/h24/v-15; h Puff_Purple/3
Petal Blizzard: c Petal_Dance_Back/1/u, Petal_Dance_Front/1/h20; a Petal_Dance_Flower_Pink/3, Petal_Dance_Flower_Yellow/3
Sludge Bomb: t Poison_Ball_Ranger/3; x Bubbles_Purple/3/v20
Outrage: c Rage/2/h44; x Blast_Burn/3/h8
Frenzy Plant: c Charge_Up/3, Frenzy_Plant/2/h15; a Frenzy_Plant/2/h15
Ember: a Fire_Spin_Fireball/1; h Ember/3/h8
Flamethrower: s Flamethrower_2/2; h Flamethrower/3/h14
Dragon Rush: h Dragon_Rush_Back/2/u, Dragon_Rush_Front/2
Toxic: a Shadow_Force_Back/2/u, Shadow_Force_Front/2
Flare Blitz: c Flare_Blitz_Charge_Back/2/u, Flare_Blitz_Charge_Front/2; h Flare_Blitz_Hit_Back/2/u, Flare_Blitz_Hit_Front/2
Flame Burst: t Blast_Seed/1/0-0; x Burned/3/h14; h Ember/3/h8
Will-O-Wisp: a Grudge_Lights/3; h Will_O_Wisp/3/h18
Inferno: a Fire_Column_Ranger/3/h32
Fly: h Wing_Attack/2/h24
Dragon Pulse: c Circle_Purple_Out/2; t Dragon_Pulse_Charge/2; h Dragon_Pulse_Particle_Purple/4
Blast Burn: c Sacred_Fire_Pillar/2/h32; a Blast_Burn/3; h Burned/3
Water Gun: s Hydro_Pump_RSE/3; h Hydro_Cannon/5/2-4
Liquidation: c Aqua_Tail_Wave/3/u; h Dive/2/h16
Bite: k Bite/3
Shell Smash: c Withdraw/3/d6; h Rock_Smash_Front/2
Wave Crash: a Aqua_Tail_Splash/3/h8; h Cleanse_Blue/2/h120
Hydro Pump: s Hydro_Pump_RSE/3; h Hydro_Cannon/5/1-4
Earthquake: a Rock_Smash/2; x Earthquake_Ranger/3
Hydro Cannon: t Hydro_Cannon/1/0-0; x Aqua_Tail_Splash/3/h8
Bug Bite: h Bug_Bite/1
Electroweb: a String_Shot_Web/3/d8
Tackle: h Puff_White/2
Harden: c Circle_Small_White_In/2
Bug Buzz: c Bug_Buzz/2; a Circle_Thick_Red_In/3/3-7
Air Slash: a Air_Slash_Slash/2; h Air_Slash_Particle/4/d2
Hurricane: a Gust/1/h24
Facade: c Emote_Sweating/2; h Brave_Bird_Hit/2
X-Scissor: k X_Scissor/2
Focus Energy: c Stat_Red_Line/3, Stat_Red_Ring/3/u, Focus_Energy/3/v160
Giga Impact: x Giga_Impact_Back/2/u, Giga_Impact_Front/2
Razor Wind: c Gust/1/h24; a Razor_Wind/2
Twister: a Gust/1/h24
Roost: h Roost_Back/2/u, Roost_Front/2
Brave Bird: t Brave_Bird/3; h Brave_Bird_Hit/3
Uproar: c Circle_Uproar_Yellow_Out/2; s Music_Notes_Uproar/4; h Circle_Uproar_Red_Out/2
Heat Wave: h Ember/3/h8
Hyper Beam: b Beam/2
Hyper Fang: k Fangs_Red/3; h Mega_Background_Yellow/3/u
Crunch: k Crunch/3
Double-Edge: a Worry_Seed_Hit/2
Body Slam: a Smoke_White/2; h Brave_Bird_Hit/2
Drill Peck: t Fury_Attack/2
Assurance: k Assurance/2
Sky Attack: c Sky_Attack_Charge/1; t Sky_Attack/3; h Slash_Blue_RSE/3
Drill Run: t Fury_Attack/2
Poison Jab: h Poison_Jab/1
Brutal Swing: c Cut_Dark/2; h Shadow_Sneak_Hit/2
Glare: c Leer/2; t Leer/2/3-8; h Scary_Face/3
Gunk Shot: t Gunk_Shot/3; h Gunk_Shot_Hit/1
Thunderbolt: z Lightning/3
Discharge: c Discharge/2; h Discharge_Hit/3
Double Kick: k Print_Foot/12
Thunder Wave: s Wave_Circle_Yellow/1; h Spark/3
Thunder: c Charge_Up/3; z Lightning_RSE/2/h-8
Volt Tackle: c Charge_Beam_Start/1; t Shock_Wave/1; h Charge_Beam_Hit/2
Surf: a Water_Column_Ranger/3/h24; h Hydro_Cannon/5/2-4
Dig: c Dig/3/h16
Slash: k Slash_Ranger/3
Swords Dance: c Swords_Dance/3
Bulldoze: a Rock_Smash/2; x Earthquake_Ranger/3
Poison Fang: k Fangs_Purple/3; h Bubbles_Purple/3/h-4/v12
Earth Power: a Earth_Power_Back/1/u, Earth_Power_Front/1
Superpower: c Superpower/1; h Crush_Grip_Hit/2/h12
Head Smash: h Head_Smash_Back/2/u, Head_Smash_Front/2
Horn Attack: t Fury_Attack/2
Dazzling Gleam: c Mirror_Shot_Glow/1, Metal_Burst/1; a Thief_Hit_Light/4, Sparkle_RSE/2
Moonblast: c Moonlight_Moon/1/h64, Circle_Pink_Out/2; t Dragon_Pulse_Ball/3; h Flash_Cannon_Sparkle/2
Bubble Beam: s Wind_Bubbles/1/2-2; h Bubbles_Blue/3
Sing: a Music_Notes/30/v30
Psychic: s Wave_Circle_Pink/2; h Psycho_Shift_Hit/1
Shadow Ball: t Shadow_Ball/2
Feint Attack: c Smoke_Black/2; h Sucker_Punch_Hit/3
Fire Blast: s Fire_Blast/2/3-14; a Fire_Blast/4/3-14; h Flamethrower/3/h14
Dark Pulse: c Dark_Pulse_Back/2/u, Dark_Pulse_Front/2; a Dark_Pulse_Particle/3
Hypnosis: s Wave_Circle_Purple/3; h Circle_Thick_Red_Out/2
Overheat: a Flamethrower/3/h14
Hyper Voice: a Wave_Circle_White/3
Play Rough: a Smoke_White/2, Emote_Shock/2/5-19, Lucky_Chant_Star_Yellow/2/4-7
Wake-Up Slap: k Wake_Up_Slap/2/h8
Cross Poison: k Cross_Poison/2
Quick Attack: c Circle_White_Out/2/u; h Bonemarang_Hit/2
Wing Attack: a Air_Slash_Slash/2; h Wing_Attack/2/h24
Giga Drain: a Absorb/3
Acid: s Bubbles_Green/1; h Bubbles_Green/3
Petal Dance: s Petal_Dance_Flower_Pink/3, Petal_Dance_Flower_Yellow/3; a Petal_Dance_Back/1/u, Petal_Dance_Front/1
Leaf Storm: c Leaf_Storm_Shoot/2; s Leaf_Storm_Shot_Back/3, Leaf_Storm_Shot_Front/3; h Leaf_Storm_Hit/2
Energy Ball: t Energy_Ball/3; h Energy_Ball_Hit/3
Venoshock: a Assurance_Hit/2; h Poison_Jab/1
Stun Spore: a Spores_RSE_Yellow/6/h24/v-15; h Puff_Brown/3
Leech Life: k Fangs_Red/3; h Absorb/3
Seed Bomb: t Seed_RSE/3; x Seed_Bomb_Blast/1
Spore: a Spore/15/h24/v-15; h Puff_Brown/3
Agility: c Stat_Yellow_Line/2, Stat_Yellow_Ring/3/u
Stone Edge: a Stone_Edge/2/13-37/h96
Skull Bash: c Charge_Up/3; h Brave_Bird_Hit/2/d0
Psybeam: s Aurora_Beam_Custom/3
Aqua Tail: c Aqua_Tail_Wave/2; a Aqua_Tail_Splash/3/h8
Blizzard: h Ice_Pieces/6
Brick Break: k Arm_Thrust/3; h Rock_Smash/2
Close Combat: k Close_Combat/2
Stomping Tantrum: a Puff_Brown/3; x Earthquake_Ranger/3
Cross Chop: k Cross_Chop/3
Howl: c Growl/2
Raging Fury: c Rage/2/h44; h Weather_Ball_Fire/2
Dive: c Dive/3/h16
Psyshock: c Magnet_Bomb/1/h16; a Circle_Small_Purple_Out/2/0-5
Zap Cannon: t Shock_Wave/3; h Spark/3
Zen Headbutt: c Zen_Headbutt/1/u/h12; h Zen_Headbutt_Hit/1
Future Sight: s Wave_Circle_Purple/2; h Circle_Purple_Out/2
Vital Throw: h Vacuum_Wave/2
Dual Chop: k Cross_Chop/2
Bulk Up: h Rage/2/h44/u
Dynamic Punch: k Print_Fist/12; x Blast_Seed/3
Magical Leaf: t Magical_Leaf/1; h Magical_Leaf_Charge/2/h20
Power Whip: a Power_Whip_Whip/2; h Power_Whip_Hit_Back/3/u, Power_Whip_Hit_Front/3
Hex: h Mean_Look_RSE/3
Acid Armor: c Bubbles_Blue/4/h-4/v24
Rock Slide: a Rock_Slide_Back/1/u, Rock_Slide_Front/1
Rock Polish: h Rock_Polish/1
Flame Wheel: t Flame_Wheel/2; h Flamethrower/3/h14
Bounce: a Smoke_White/2; h Brave_Bird_Hit/2
High Horsepower: a Puff_Brown/3; x Rock_Climb_Hit/2
Headbutt: h Bonemarang_Hit/2
Slack Off: c Sleep_Z/20/0-1/h8/v18
Rest: c Sleep_Z/9/h8/v18
Flash Cannon: t Flash_Cannon/2; h Flash_Cannon_Release/2
Swift: a Swift_RSE/1; h Swift_RSE/1
Double Hit: h Double_Hit/1/h8
Jump Kick: a Smoke_White/2; h Print_Foot/3
Thrash: c Rage/2/h44; h Brave_Bird_Hit/2
Lunge: h Power_Whip_Hit_Front/3
Ice Beam: s Ice_RSE/3, Ice_Shard_Hit_Sparkle/2; h Ice_Shard_Hit/1
Megahorn: t Sonic_Boom/4; h Megahorn_Back/3/u, Megahorn_Front/3
Pound: k Feint_Hit/2
Poison Gas: s Smoke_Purple/2; h Smoke_Purple/3
Sludge: t Sludge/1; a Puff_Purple/3
Razor Shell: h Slash_Blue_RSE/3
Brine: c Charge_Up/3; a Brine/1/h96
Icicle Spear: c Circle_Small_Blue_In/2; t Icicle_Spear/3
Icy Wind: a Icy_Wind_Particle/1; h Icy_Wind/3
Iron Tail: c Charge_Up/2; h Wide_Slash/2
Crabhammer: c Charge_Up/3, Crab_Hammer_PMDO/2; h Water_Spout_Splash/3
Stomp: k Print_Foot/1
Charge: c Charge_Beam_Start/1
Thunder Shock: z Lightning/3/h8
Signal Beam: s Signal_Beam/2
Barrage: t Barrage/3
Bone Rush: t Bonemarang/2; h Bonemarang_Hit/3
Bonemerang: t Bonemarang/2; h Bonemarang_Hit/3
High Jump Kick: a Smoke_White/2; h Print_Foot/3
Meditate: c Charge_Up/3
Drain Punch: k Print_Fist/12; h Absorb/3
Chip Away: h Bonemarang_Hit/3
Echoed Voice: t Wave_Circle_Yellow/3; h Circle_Thick_Red_Out/2
Covet: c Charm_Heart/2/h10; t Charm_Heart/3
Disarming Voice: t Wave_Circle_Pink/3
Knock Off: k Knock_Off/3/h20
Dragon Dance: c Dragon_Dance/2
Waterfall: a Aqua_Tail_Splash/3/h8; h Water_Column_Ranger/3/h24
Water Pulse: c Circle_Small_Blue_In/1; t Wave_Circle_Blue/3
Recover: c Circle_Tiny_Yellow/3/4-10
Mystical Fire: c Circle_Small_White_In/2; t Flame_Wheel/2; h Burned/3/h10
Lovely Kiss: a Lovely_Kiss_Lips/2; h Lovely_Kiss_Hit/6
Thunder Punch: k Print_Fist/12; h Spark/3
Fire Punch: k Print_Fist/12; h Flamethrower/3/h14
Clear Smog: s Smoke_White/2
Pounce: a Smoke_Green/2; h Bug_Bite/1
Work Up: c Stat_Red_Line/3, Stat_Red_Ring/3/u, Emote_Angry/3
Calm Mind: c Circle_Small_Pink_In/3, Psych_Up/2
Muddy Water: t Mud_Shot_Ball/2, Hydro_Cannon/3/0-1; h Brine_Splashes/1
Tri Attack: t Tri_Attack/2; h Tri_Attack_Hit/3
Ancient Power: a Ancient_Power_Back/2/u, Ancient_Power_Front/2
Meteor Beam: c Power_Gem_Charge/1; s Rock_Piece_Rotating/2, Power_Gem_Shot/1; h Power_Gem_Hit/2
Air Cutter: s Sonic_Boom/3; h Razor_Wind/2
Extrasensory: t Confuse_Ray/2; h Psycho_Shift_Hit/1
Breaking Swipe: s Slash_RSE/3; h Crush_Grip_Hit/2/h12
Dragon Claw: c Fire_Spin_Back/1/u, Fire_Spin_Front/1; k Metal_Claw/2
Draco Meteor: c Charge_Up/3, Draco_Meteor_Streaks/2/h96; x Draco_Meteor_Explosion/2, Draco_Meteor/2/h112
Psystrike: c Circle_Small_Purple_In/2; s Psycho_Cut_Shot/2; h Psycho_Boost_Back/1/u, Psycho_Boost_Front/1
Nasty Plot: c Nasty_Plot/3/h20
Lava Plume: c Lava_Plume_Smoke/2; a Lava_Plume_Fire/1
Defense Curl: h Defense_Curl/2/h2
Eruption: c Eruption/2/h20; s Eruption_Rocks/14/v320; a Ember/3/h8
Slam: h Crush_Grip_Hit/2/h12
Fury Swipes: k Fury_Swipes/3
Silver Wind: t Gust_Wind/2; h Heal_Block_Sparkle/2/v24
Psychic Fangs: k Fangs_Purple/4; h Psycho_Shift_Hit/1
Spark: c Spark/3; h Spark/3
Draining Kiss: c Circle_Small_Pink_Out/2; t Captivate_Heart/4; h Absorb/3
Confusion: c Charge_Up/3; a Circle_Thick_Red_Out/2
Fairy Wind: a Ice_Shard_Hit_Sparkle/2
Peck: k Fury_Attack/2
Ominous Wind: t Grudge_Lights/2; h Will_O_Wisp/2/h18
Wish: a Wish/2/h24; h Synthesis_Sparkle/3/h24/v-16
Leaf Blade: c Charge_Up/3; h Leaf_Blade/2
Iron Defense: c Defense_Curl/2, Circle_Small_White_In/3
U-turn: c U_Turn/1; t U_Turn_Travel/2; h U_Turn_Hit/2
Bullet Seed: s Bullet_Seed_Seed/3; h Vine_Whip_2/3
Astonish: c Circle_Small_Blue_Out/2; h Emote_Sweating/2
Grass Whistle: t Grass_Whistle/2
Mud Bomb: t Mud_Bomb_Ball/3; x Mud_Bomb_Hit/1/h4
Foul Play: h Assurance_Hit/2
Shadow Sneak: a Shadow_Sneak_Shadow/10; h Shadow_Sneak_Hit/2
Payback: h Payback_Hit/2
Hidden Power: c Reversal_Balls/1/2-2, Circle_Small_Green_In/2, Circle_Green_Out/2; t Reversal_Balls/3/2-2
Autotomize: c Rock_Polish/1, Stat_White_Line/2
Hyper Drill: t Fury_Attack/2
Aerial Ace: h Slash_Blue_RSE/3
Sky Uppercut: c Charge_Up/3; h Sky_Uppercut/2/h50
Pin Missile: t Pin_Missile/3
Bullet Punch: h Bullet_Punch/2
Dual Wingbeat: k Air_Slash_Slash/2; h Feather/3/h24/v-20
Ice Shard: t Ice_Shard/4; h Ice_Shard_Hit/1
Hone Claws: c False_Swipe/2
Power Gem: c Power_Gem_Charge/2; a Power_Gem_Shot/3; h Power_Gem_Hit/2
Icicle Crash: a Ice_Pieces/8/1-1, Ice_Ball/3/h104/v-390; h Ice_Pieces/6
Rock Blast: t Rock_Piece_Rotating/2
Iron Head: h Iron_Head/2/h8
Smog: t Smoke_Purple/2; h Smoke_Purple/2
Upper Hand: k Force_Palm/3/h4
Powder Snow: s Hail/3, Icy_Wind_Particle/2
Milk Drink: h Milk_Drink/3/h24
Aura Sphere: c Aura_Sphere_Shoot/3; t Aura_Sphere/2
Sacred Fire: a Fire_Blast/3/3-14; h Fire_Column_Ranger/3/h32
Scald: s Hydro_Pump_RSE/2/h5; a Smoke_White/2; h Smoke_White/3/d4/v30
Aeroblast: c Circle_Small_White_In/2; s Wave_Circle_White/2, Razor_Wind/2; h Gust_Blue/1/h24
Synthesis: h Synthesis_Sparkle/3/h16/v-12
Protect: c Protect/2
Mega Drain: a Absorb/3
Growth: c Circle_Small_Green_Out/2
Pursuit: c Smoke_Black/2/u; k Sucker_Punch_Hit/3
Bubble: a Bubble_Pop_Blue/3
Metal Claw: k Metal_Claw/2
Phantom Force: c Dark_Void_Sparkle/1; h Thief_Hit_Dark/2
Boomburst: c Circle_Red_Out/3, Circle_Uproar_Yellow_Out/2, Circle_Uproar_Red_Out/2; a Music_Notes_Uproar/4, Circle_Uproar_Yellow_Out/3, Circle_Uproar_Red_Out/3, Stat_Yellow_Ring/3, Stat_Red_Ring/3
Focus Blast: t Focus_Blast_Ball/2; x Focus_Blast_Hit/2
Snarl: c Dark_Pulse_Ranger/2/0-7; a Music_Notes_Uproar/1
Alluring Voice: t Captivate_Heart/3; s Music_Notes/2/h12/v36; h Charm/1/h8
Tail Glow: c Circle_Tiny_Yellow/2, Natural_Gift_Sparkle/4, Charge_Beam_Particle/2
Water Spout: a Water_Column_Ranger/3/h24
Dragon Tail: k Wide_Slash/2; h Crush_Grip_Hit/2/h12
Round: t Music_Notes/2/h12/v36; x Circle_White_Out/2
Rapid Spin: c Gust/1/h24; h Gyro_Ball_Hit/2
Cosmic Power: c Flash_Cannon_Sparkle_Gather/2, Confuse_Ray/3
Detect: h Leer/2
Shadow Claw: k Shadow_Claw/2
Shadow Punch: k Print_Fist/12
Night Slash: a Night_Slash/1; h Night_Slash_Hit/1
Double Team: c Copycat_Front/2, Circle_White_Out/2
Clamp: k Clamp/2
Whirlpool: a Gust_Blue/1/h24
Steel Beam: c Flash_Cannon_Sparkle_Gather/2; s Metal_Burst_Hit/2, Mirror_Shot_Particle/2; h Mirror_Shot/1
Meteor Mash: a Meteor_Mash_Star/2; h Focus_Blast_Hit/2
Origin Pulse: s Me_First_Ball/2; h Hydro_Cannon/4
Precipice Blades: s Sticky_Brown_Back/3; h Earth_Power_Front/1
Dragon Ascent: c Gust_Green/1/h24; k Dragon_Rush_Back/2/u, Dragon_Rush_Front/2
Doom Desire: c Leer/2; h Encore_Spotlight_Base/2/u, Encore_Spotlight_Front/2
Psycho Boost: t Focus_Blast_Ball/2; x Giga_Impact_Back/2/u, Giga_Impact_Front/2
Acrobatics: k Wide_Slash/2
Struggle Bug: a Leaf_Storm_Hit_Mark/3; h Leaf_Storm_Hit/3
Wild Charge: c Spark/3; a Spark/3
Supercell Slam: x Discharge/2; z Lightning/3/h8
Thief: h Shadow_Force_Hit/2
Gust: c Gust/1/h24; t Gust_Wind/2; h Gust/1/h24
Tailwind: a Tailwind/1
Strength: c Charge_Up/3; h Crush_Grip_Hit/2/h12
Dizzy Punch: k Print_Fist/12; h Dizzy_Punch_Hit/2
Mega Kick: c Print_Foot/12; a Smoke_White/2; h Mega_Background_Yellow/3/u, Print_Foot/3
Rock Tomb: a Rock_Tomb_Back/2/u, Rock_Tomb_Front/2
Force Palm: h Force_Palm/3/h4
Rock Wrecker: t Rock_Wrecker_Boulder/3; x Rock_Wrecker_Hit/2
Solar Blade: h Power_Whip_Hit_Back/2/u, Power_Whip_Hit_Front/2
Roar of Time: c Circle_Small_Blue_In/2; s Roar_Of_Time_Cloud/2; h Roar_Of_Time/2
Spacial Rend: c Circle_Small_Pink_In/2; s Spacial_Rend/2; h Spacial_Rend_Hit/1
Shadow Force: c Charge_Up/3; x Shadow_Force_Front/1; h Shadow_Force_Hit/2
Dark Void: a Dark_Pulse_Ranger/3; h Dark_Void_Back/1/u, Dark_Void_Front/1
Judgment: b Beam/2; s Healing_Wish_Projectile/3; z Column_Blue/3, Column_Green/3, Column_Purple/3, Column_Red/3, Column_Yellow/3
V-create: c Flare_Blitz_Charge_Back/2/u, Flare_Blitz_Charge_Front/2; h Flare_Blitz_Hit_Back/2/u, Flare_Blitz_Hit_Front/2
Arm Thrust: h Arm_Thrust/3
Hammer Arm: k Hammer_Arm_Fist/1; x Hammer_Arm_Smoke/3
Retaliate: c Charge_Up/3; h Close_Combat/2
Secret Power: t Hidden_Power_Ball_RSE/1; h Natural_Gift/1/h8
Mud Shot: c Circle_Small_White_In/2; s Mud_Shot_Ball/1/1-1; h Mud_Shot_Ball/5/2-4
Rock Climb: a Rock_Climb_Back/1/u, Rock_Climb_Front/1; h Rock_Climb_Hit/2
Body Press: a Smoke_White/2; h Crush_Grip_Hit/2/h12
Night Daze: a Dark_Pulse_Particle/3, Dark_Pulse_Ranger/3
Tail Slap: k Wide_Slash_Brown/2
Rollout: a Hammer_Arm_Smoke/2, Mud_Shot_Ball_Small/2/2-5; h Rock_Smash/2
Mirror Shot: c Mirror_Shot_Particle/1; t Mirror_Shot_Glow/2; h Mirror_Shot_Hit/2
Gear Grind: k Metal_Sound_Wave/2; h Gyro_Ball_Hit/1
Charge Beam: t Charge_Beam_Shot/3; h Charge_Beam_Hit/2
Tera Blast: t Healing_Wish_Projectile/3; x Puff_White/2; h Ice_Shard_Hit_Sparkle/3
Lash Out: k Cut_Dark/2
Frost Breath: t Mist_Ball/3; h Ice_Shard_Hit/1
Ice Punch: k Print_Fist/12; h Ice_Pieces/6
Sharpen: h Sharpen/2/h20
Water Shuriken: t Hydro_Cannon/3/0-1
Headlong Rush: c Dig/2/h16; h Rock_Climb_Hit/2
Sky Drop: a Smoke_White/2; h Brave_Bird_Hit/2
Pluck: h Pluck/1
Fury Attack: t Fury_Attack/2
Quiver Dance: c Synthesis_Sparkle/2/h-5/v40
Fusion Flare: c Fire_Spin_Back/1/u, Fire_Spin_Front/1; s Flamethrower_2/2; h Eruption/2/h20
Blue Flare: c Circle_Small_Blue_In/2; b Column_Blue/3; s Aura_Sphere_Shot/2; h Will_O_Wisp/2/h18
Fusion Bolt: t Shock_Wave/2; h Discharge_Hit/2
Bolt Strike: c Charge_Beam_Charge/1; h Spark/3
Glaciate: s Icy_Wind/2; h Ice_Shard_Hit/1
Wood Hammer: h Wood_Hammer_Sticks/3
Needle Arm: k Print_Fist/12; h Needle_Arm_Hit/3
Scratch: k Scratch/3/h4
Steel Wing: c Harden_RSE/3; a Air_Slash_Slash/2; h Steel_Wing/2/h24
Light Screen: c Screen_RSE_Yellow/3
Psycho Cut: c Psycho_Cut_Hole/2/u, Psycho_Cut_Cut/2; s Psycho_Cut_Shot/10
Dragon Breath: s Flamethrower_2/2; h Flamethrower/3/h14
Horn Leech: k Needle_Arm_Hit/3; h Absorb/2
Ice Fang: k Ice_Fang_Fang/2; h Ice_Fang_Hit/3
Ice Spinner: k Slash_Blue_RSE/3; h Ice_Shard_Hit/1
Fire Fang: k Fire_Fang_Fang/2; h Fire_Fang_Hit/3
Aqua Jet: a Aqua_Tail_Splash/3/h8
Crush Claw: k Metal_Claw/2
Multi-Attack: k Slash/2
Shell Trap: s Fire_Blast/2/3-14; h Blast_Seed/3
Zing Zap: c Charge_Beam_Glow/1/15-30, Charge_Beam_Particle/1; h Spark/3
Withdraw: h Withdraw/3/d2
Sunsteel Strike: c Drought_Orb/2; h Iron_Head/2/h8
Morning Sun: c Mega_Background_Yellow/5/h90; a Synthesis_Sparkle/2/h70/v32
Smart Strike: h Iron_Head/2/h8
Prismatic Laser: z Column_Blue/3, Column_Green/3, Column_Purple/3, Column_Red/3, Column_Yellow/3
Moonlight: c Moonlight_Moon/1/h64
Mind Blown: a Blast_Seed/3; x Explosion/2
Plasma Fists: k Feint_Hit/2; h Spark/3
Double Iron Bash: k Hammer_Arm_Fist/1; h Iron_Head/1/h8
Branch Poke: h Needle_Arm_Hit/3
Flame Charge: c Flame_Wheel/2/h5; a Blast_Burn/2; h Lava_Plume_Fire/3
Pyro Ball: c Ember/3/1-5, Weather_Ball_Fire_3/3/d2, Blast_Seed/3; t Brave_Bird/3; a Weather_Ball_Fire_3/3/5-9; h Flamethrower/2/h15
Expanding Force: t Psych_Up/1; h Psycho_Shift_Hit/1
Reflect: c Screen_RSE_Blue/3
Leaf Tornado: c Gust_Green/1/h24; a Leaf_Storm_Shot_Front/2/v160, Leaf_Storm_Shot_Back/2/v160
Jaw Lock: k Crunch/2
Incinerate: a Fire_Column_Ranger/3/h32
Grassy Glide: c Grass_Clear/2; h Vine_Whip_2/4
Psychic Noise: t Wave_Circle_Pink/2; h Chatter/1
Fire Lash: k Wide_Slash_Brown/3; h Weather_Ball_Fire_1/4
False Surrender: c Smoke_Black/2/u; k Sucker_Punch_Hit/3
Aura Wheel: t Shock_Wave/2; h Charge_Beam_Hit/2
Bolt Beak: k Fury_Attack/2; h Spark/3
Eternabeam: c Circle_Small_Purple_In/2; s Dragon_Pulse_Ball/2; h Psycho_Boost_Back/1/u, Psycho_Boost_Front/1
Dragon Energy: s Dragon_Pulse_Charge/1; h Dragon_Pulse_Particle_Purple/5
Springtide Storm: s Captivate_Heart/3, Wave_Circle_Pink/2; h Charm/1/h8
Leafage: t Leaf_Storm_Hit_Mark/1; h Razor_Leaf_Charge/2/h20
Aqua Cutter: c Charge_Up/3; a Slash_Blue_RSE/2/d6; h Aqua_Tail_Splash/2
Skitter Smack: k Fury_Cutter/2
Feint: c Feint_Hit/3/0-1; h Feint_Hit/2
Axe Kick: a Smoke_White/2; h Print_Foot/3
Double Shock: h Discharge_Hit/2
Terrain Pulse: t Energy_Ball/2; h Natural_Gift/1/h8
Smack Down: t Rock_Pieces/1/0-0; h Dragon_Rush_Back/1/7-22/h-10
Armor Cannon: s Weather_Ball_Fire_1/3; h Eruption/2/h20
Volt Switch: c Charge_Beam_Hit/2/d0, Charge_Beam_Charge/2/d0
Ice Hammer: x Ice_Shard_Hit/1; h Ice_Fang_Hit/3
Gigaton Hammer: c Charge_Up/3; k Gigaton_Hammer_PMDO/2; x Dig/3/h20, Earthquake_Ranger/2
Spin Out: k Gyro_Ball_Hit/1; h Rock_Smash_Front/2
Scale Shot: t Dragon_Pulse_Particle_Purple/5; h Dragon_Pulse_Particle_Red/3
Kowtow Cleave: a Night_Slash/1; h Psycho_Cut_Cut/2
Scorching Sands: t Sand_Tomb_Sand/3; h Burned/2
Glaive Rush: k Dragon_Rush_Back/2/u, Dragon_Rush_Front/2
Psyblade: k Psycho_Cut_Cut/1; h Psycho_Shift_Hit/1
Ivy Cudgel: t Leaf_Storm_Shot_Front/3/v160; h Leaf_Storm_Hit/1
Tera Starstorm: s Swift_Star/3, Lucky_Chant_Star_Violet/2; h Last_Resort_Front/1`;
// A basic attack, by type: t a plain shot, s every third one, h and x what they break into, k a blow up close, c what it sweeps round
// the one who strikes. Small and quick, so that a move still looks like more.
const MD_BASIC = `
Normal: t Swift_Star/4; s Meteor_Mash_Star/4; h Captivate_Sparkle/2; x Puff_White/2/u; k Scratch/2
Fighting: t Aura_Sphere_Shoot/4/0-1; s Aura_Sphere_Shot/3; h Thief_Hit_Light/2; x Force_Palm_Hit/3/u; k Feint_Hit/2
Flying: t Sonic_Boom/4; s Razor_Wind/2; h Thief_Hit_Light/2; x Puff_White/2/u; k Slash_Blue_RSE/3
Poison: t Bubbles_Purple/4/1-4; s Poison_Ball_Ranger/3; h Bubbles_Purple/2/4-7; x Puff_Purple/2/u; k Fangs_Purple/3
Ground: t Mud_Shot_Ball_Small/4/0-0; s Mud_Shot_Ball/4/0-0; h Mud_Shot_Ball_Small/3/1-5; x Puff_Brown/2/u; k Slash_Ranger/3
Rock: t Rock_Piece_Rotating/3; s Rock_Wrecker_Boulder/4/0-0; h Rock_Climb_Piece/2/4-8; x Puff_Brown/2/u; k Slash_Ranger/3
Bug: t Pin_Missile/4; s Spike_Cannon/3; h Vine_Whip_2/3; x Puff_Green/2/u; k Fury_Cutter/2
Ghost: t Grudge_Lights/3; s Shadow_Ball/3; h Dark_Void_Sparkle/1; x Puff_Purple/2/u; k Shadow_Claw/1
Steel: t Metal_Ball_Ranger/4; s Weather_Ball/2; h Metal_Burst_Hit/2; x Puff_White/2/u; k Metal_Claw/1
Fire: t Lava_Plume_Fire/2; s Flamethrower_2/2; h Blast_Burn/2; x Blast_Seed/3/u; k Fury_Swipes/3/0-3
Water: t Bubbles_Blue/4/1-4; s Hydro_Cannon/4/0-0; h Water_Spout_Splash/3; x Aqua_Tail_Splash/2; k Slash_Blue_RSE/3
Grass: t Leaf_Storm_Leaf_Rotating/2; s Energy_Ball/2; h Vine_Whip_2/3; x Energy_Ball_Hit/3; c Vine_Whip/2; k Vine_Whip_2/3
Electric: t Charge_Beam_Shot/3; s Shock_Wave/2; h Spark/3/0-1; x Spark/3/u; k Fangs_Yellow/3
Psychic: t Psycho_Cut_Shot/3; s Psycho_Cut_Ranger/3; h Circle_Small_Pink_Out/1; x Puff_Pink/2/u; k Psycho_Cut_Ranger/4
Ice: t Icicle_Spear/4; s Ice_Ball/4; h Hail/3; x Puff_Blue/2/u; k Slash_Blue_RSE/3
Dragon: t Dragon_Pulse_Particle_Purple/4/0-0; s Dragon_Pulse_Ball/2; h Circle_Small_Purple_Out/1; x Puff_Purple/2/u; k Shadow_Claw/1
Dark: t Psycho_Cut_Shot_Dark/3; s Shadow_Ball/3; h Dark_Void_Sparkle/1; x Puff_Black/2/u; k Bite/3
Fairy: t Charm_Heart/4/1-4; s Healing_Wish_Projectile/3; h Moonlight_Sparkles/2; x Puff_Pink/2/u; k Psycho_Cut_Ranger/4`;
// The files those lines name that js/core/movefx.js does not know of: file:p:width,height,how it is turned,frames of a strip.
const MD_MORE = 'Petal_Dance_Flower_Pink:p:16,16,0,8|Petal_Dance_Flower_Yellow:p:16,16,0,8|Puff_White:p:32,32,0,7|Stat_Red_Line:p:32,32,1,7|Focus_Energy:p:16,16,0,5|Crush_Grip_Hit:p:80,80,0,16|Psycho_Shift_Hit:p:56,56,0,30|Smoke_Black:p:32,32,0,12|Sucker_Punch_Hit:p:72,72,0,6|Circle_White_Out:p:64,64,0,8|Stat_Yellow_Line:p:32,32,1,7|Weather_Ball_Fire:p:96,96,0,11|Vacuum_Wave:p:112,112,0,13|Ice_RSE:p:16,16,0,3|Wide_Slash:p:72,72,4,4|Smoke_Green:p:32,32,0,12|Emote_Angry:p:32,32,0,9|Circle_Small_Pink_In:p:32,32,0,9|Psych_Up:p:32,32,0,12|Brine_Splashes:p:72,72,0,31|Slash_RSE:p:32,32,0,4|Circle_Small_Purple_In:p:32,32,0,9|Psycho_Boost_Back:p:72,72,0,23|Psycho_Boost_Front:p:72,72,0,23|Gust_Wind:p:48,48,0,12|Heal_Block_Sparkle:p:32,32,0,9|Captivate_Heart:p:18,18,0,4|Stat_White_Line:p:32,32,1,7|Feather:p:32,32,5,6|Hail:p:24,24,0,4|Charm:p:48,48,0,25|Gyro_Ball_Hit:p:64,64,0,15|Copycat_Front:p:48,48,0,13|Metal_Burst_Hit:p:24,24,0,5|Mirror_Shot:p:96,96,0,23|Me_First_Ball:p:32,32,0,9|Sticky_Brown_Back:p:96,96,0,11|Roar_Of_Time_Cloud:p:32,32,0,9|Roar_Of_Time:p:96,96,0,18|Spacial_Rend:p:64,64,0,12|Spacial_Rend_Hit:p:64,64,0,17|Healing_Wish_Projectile:p:24,24,4,4|Hidden_Power_Ball_RSE:p:16,16,0,1|Natural_Gift:p:72,72,0,45|Wide_Slash_Brown:p:72,72,4,4|Metal_Sound_Wave:p:32,32,3,11|Mist_Ball:p:16,16,0,2|Aura_Sphere_Shot:p:32,32,4,3|Slash:p:48,48,0,8|Drought_Orb:p:32,32,0,12|Grass_Clear:p:48,48,0,10|Chatter:p:80,80,0,26|Weather_Ball_Fire_1:p:32,32,0,2|Dragon_Pulse_Particle_Red:p:16,16,2,4|Sand_Tomb_Sand:p:32,32,0,5|Swift_Star:p:16,16,0,2|Lucky_Chant_Star_Violet:p:16,16,0,8|Last_Resort_Front:p:88,88,0,30|Force_Palm_Hit:p:64,64,0,4|Rock_Climb_Piece:p:16,16,5,9|Spike_Cannon:p:32,32,4,2|Metal_Ball_Ranger:p:24,24,0,1|Weather_Ball:p:32,32,0,8|Leaf_Storm_Leaf_Rotating:p:16,16,0,12|Fangs_Yellow:p:64,64,3,4|Psycho_Cut_Ranger:p:32,32,2,2|Puff_Pink:p:32,32,0,7|Puff_Blue:p:32,32,0,7|Psycho_Cut_Shot_Dark:p:32,32,4,4|Moonlight_Sparkles:p:40,40,0,11|Circle_Small_Yellow_In:p:32,32,0,9|Puff_Red:p:32,32,0,7|Puff_Yellow:p:32,32,0,7|Column_White:b:14,32,32,32,1,1,1|Column_Brown:b:14,32,32,32,1,1,1|Column_Pink:b:14,32,32,32,1,1,1|Column_Black:b:14,32,32,32,1,1,1|Beam_Pink:b:2,32,32,32,1,42,42|Stat_Purple_Line:p:32,32,1,7|Stat_Green_Line:p:32,32,1,7|Stat_Blue_Line:p:32,32,1,7|Stat_Pink_Line:p:32,32,1,7|Stat_White_Ring:p:32,32,0,6|Stat_Purple_Ring:p:32,32,0,6|Stat_Green_Ring:p:32,32,0,6|Stat_Blue_Ring:p:32,32,0,6|Stat_Pink_Ring:p:32,32,0,6';
