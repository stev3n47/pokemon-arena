'use strict';
// Battle: the attacks of the fighters from other games.
// ===== CROSSOVER ATTACKS (since 1.137.0; looks only) =====
// They had glows the game drew itself, whatever they threw. Ryu throws his own Hadoken now: the Street Fighter, Sonic and Mega Man fighters' sheets
// have their attacks on them, cut out into assets/crossfx.png by tools/cross/crossfx.py. The Jump fighters' sheets have next to none, so each move
// shows the Mystery Dungeon effect nearest to it: mostly that of the Pokémon move it is made from, and another where that one looked wrong.
// MX_AT: where each strip is in the picture (name:x,y,width and height of a frame,frames). They face right. (Written by the tool.)
const MX_AT = 'X_Hadoken:0,778,38,20,8|X_Hadoken_Hit:0,514,30,30,5|X_Shinku:0,604,56,26,4|X_Gadoken:304,854,22,12,4|X_Gohadoken:0,798,32,20,8|X_Zanku:266,818,28,18,4|X_Messatsu:0,630,44,26,8|X_Gohadoken_Hit:112,574,30,28,4|X_Kikoken:0,838,32,16,5|X_Kikoken_Hit:150,514,30,30,5|X_Kikosho:0,60,46,56,9|X_Sakura_Hado:378,818,32,18,4|X_Sakura_Hit:232,574,32,28,5|X_Soul_Spark:256,798,36,20,4|X_Soul_Reflect:180,732,42,22,4|X_Soul_Spiral:352,630,40,26,4|X_Tiger:76,682,26,24,3|X_Tiger_Hit:0,656,28,26,4|X_Yoga_Fire:392,854,26,12,4|X_Yoga_Flame:144,116,42,48,8|X_Psycho_Pink:300,514,36,30,4|X_Psycho_Purple:0,544,36,30,4|X_Psycho_Green:144,544,36,30,4|X_Sonic_Boom:200,258,40,38,4|X_Somersault:0,0,74,60,3|X_Grenade:0,300,44,38,9|X_Knife:96,870,24,4,1|X_Shuriken:160,838,16,16,3|X_Gen_Hit:288,544,32,30,4|X_Jaguar:0,116,36,54,4|X_Blue_Fist:112,656,40,26,4|X_Hand_Slap:0,170,38,44,8|X_Ring:208,838,16,16,4|X_Cheese:400,798,14,20,4|X_Cheese_Glow:272,656,26,26,8|X_Boulder:264,414,28,32,4|X_Boom:0,450,32,32,9|X_Heart_Bomb:0,482,32,32,8|X_Bat_Kick:0,258,50,42,4|X_Tail_Shot:0,756,22,22,8|X_Whirl:0,214,42,44,11|X_Chaos_Spear:154,682,58,24,4|X_Chaos_Hit:0,338,38,38,7|X_Chaos_Blast:0,376,38,38,10|X_Mega_Shot:0,870,24,12,4|X_Mega_Big:0,708,32,24,4|X_Proto_Shot:272,838,38,16,4|X_Proto_Big:0,574,56,30,2|X_Bass_Shot:0,854,24,16,4|X_Bass_Big:128,708,32,24,6|X_Duo_Fist:0,818,32,20,4|X_Duo_Giant:320,708,34,24,4|X_Fire_Storm:208,854,24,14,4|X_Fire_Pillar:0,414,20,36,9|X_Leaf:176,756,24,22,8|X_Volt:0,682,38,26,2|X_Plasma_Blue:128,818,46,20,3|X_Plasma_Red:180,414,42,36,2|X_Zero_Shot:96,854,28,16,4|X_Zero_Big:256,482,34,32,4|X_Saber:0,732,60,24,3';
// By fighter (or several, by commas) and the Pokémon move a move of theirs is made from (js/battle/cross.js); * is the basic attack. Then as in MD_MOVES
// (js/battle/attackart.js), of which these take the place; X_ is art of their own. b is the beam's own sheet, g the light
// that gathers as it is readied, when that isn't its type's; d6 keeps a ball or a burst upright.
const MD_CROSS = `
20012,20090 Aura Sphere: t X_Hadoken/2; x X_Hadoken_Hit/3; g Circle_Small_Blue_In/2
20012 Focus Blast: b Column_Blue/3; s X_Shinku/2; h X_Hadoken_Hit/3; x Focus_Blast_Hit/2
20012 Bulk Up: c Spark/3
20107 Aura Sphere: t X_Gadoken/3; x Puff_Blue/2; g Circle_Small_Blue_In/2
20107 Focus Blast: b Column_Blue/3; s X_Gadoken/3; h X_Hadoken_Hit/3; x Focus_Blast_Hit/2
20091 Aura Sphere: t X_Gohadoken/2; x X_Gohadoken_Hit/3; g Circle_Small_Purple_In/2
20091 Dark Pulse: t X_Zanku/3; x X_Gohadoken_Hit/3; g Circle_Small_Purple_In/2
20091 Focus Blast: b Column_Purple/3; s X_Messatsu/2; h X_Gohadoken_Hit/3; x Focus_Blast_Hit/2
20013 Aura Sphere: t X_Kikoken/3; x X_Kikoken_Hit/3; g Circle_Small_Blue_In/2
20013 High Jump Kick: a Smoke_White/2; h Bonemarang_Hit/3; x X_Kikosho/3/d6
20098 Aura Sphere: t X_Sakura_Hado/3; x X_Sakura_Hit/3; g Circle_Small_Blue_In/2
20098 Dynamic Punch: k Print_Fist/12; h Petal_Dance_Flower_Pink/3; x X_Sakura_Hit/3
20103 Confusion: t X_Soul_Spark/3; x Puff_Green/2; g Circle_Small_Green_In/2
20103 Hex: t X_Soul_Reflect/3/d6; x Puff_Green/2; g Circle_Small_Green_In/2
20103 Psychic: b Column_Green/3; s X_Soul_Spiral/3; h Puff_Green/2
20103 Psystrike: b Column_Green/3; s X_Soul_Spark/3; h Puff_Green/2; x X_Soul_Reflect/3/d6
20103 *: s X_Soul_Spark/3; x Puff_Green/2/u
20092 Aura Sphere: t X_Tiger/3; x X_Tiger_Hit/3; g Circle_Small_Yellow_In/2
20097 Ember: t X_Yoga_Fire/3; x Burned/3/h14; h Ember/3/h8; g Circle_Small_Yellow_In/2
20097 Confusion: t Flame_Wheel/2; x X_Yoga_Flame/3/d6/h12; g Circle_Small_Yellow_In/2
20097 Flamethrower: b Column_Red/3; s X_Yoga_Flame/2/d6; h Flamethrower/3/h14
20097 Inferno: a X_Yoga_Flame/3/d6/h12
20097 *: t X_Yoga_Fire/3; s Flamethrower_2/2; h Blast_Burn/2; x Blast_Seed/3/u
20093,20108 Psycho Cut: t X_Psycho_Pink/3/d6; x Puff_Pink/2; g Circle_Small_Pink_In/2
20093 Dark Pulse: t X_Psycho_Purple/3/d6; x Puff_Purple/2; g Circle_Small_Purple_In/2
20109 Psybeam: t X_Psycho_Purple/3/d6; x Puff_Purple/2; g Circle_Small_Purple_In/2
20093 Psyshock: t X_Psycho_Green/3/d6; x Puff_Green/2; g Circle_Small_Green_In/2
20093 Psycho Boost: b Column_Purple/3; s X_Psycho_Purple/2/d6; h Psycho_Shift_Hit/1; x Giga_Impact_Back/2/u, Giga_Impact_Front/2
20093 *: s X_Psycho_Pink/3/d6
20110 Razor Wind: t X_Sonic_Boom/3; h Slash_Blue_RSE/3
20110 High Jump Kick: a Smoke_White/2; k X_Somersault/4/d6; h Bonemarang_Hit/3
20105 Close Combat: k Close_Combat/2; x X_Grenade/3/d6
20104 Poison Jab: h X_Gen_Hit/3/d6
20104 Arm Thrust: h X_Gen_Hit/3/d6
20104 Gunk Shot: t Dragon_Pulse_Ball/2; x X_Gen_Hit/3/d6
20112 Double Kick: k X_Jaguar/3
20112 Jump Kick: a Smoke_White/2; k X_Jaguar/3/d6; h Bonemarang_Hit/3
20112 High Jump Kick: a Smoke_White/2; k X_Jaguar/3/d6; h Bonemarang_Hit/3
20096 *: k X_Blue_Fist/2
20102 Arm Thrust: k X_Hand_Slap/2; h Arm_Thrust/3
20106 Rock Tomb: t Rock_Piece_Rotating/2; x Puff_Brown/2; h Rock_Climb_Hit/2
20008 Psycho Cut: t X_Chaos_Spear/3; x X_Chaos_Hit/2/d6; g Circle_Small_Pink_In/2
20008 Kowtow Cleave: c Circle_White_Out/2/u; h X_Chaos_Hit/2/d6
20008 Double Team: c X_Chaos_Blast/2/d6, Circle_White_Out/2
20008 Psycho Boost: b Column_Red/3; s X_Chaos_Spear/3; h X_Chaos_Hit/2/d6; x X_Chaos_Blast/3/d6
20009 Earthquake: a X_Boulder/5/d6; x Earthquake_Ranger/3
20079 Gust: t X_Ring/4/d6; x X_Boom/2/d6; g Circle_Small_Yellow_In/2
20079 Flash Cannon: t X_Tail_Shot/3/d6; x Flash_Cannon_Release/2; g Circle_Small_Yellow_In/2
20079 *: s X_Tail_Shot/3/d6
20080 Iron Head: k Gigaton_Hammer_PMDO/2; h Iron_Head/2/h8
20080 Play Rough: t X_Whirl/2/d6; h Charm_Heart/3
20080 Gigaton Hammer: c Charge_Up/3; t X_Whirl/2/d6; k Gigaton_Hammer_PMDO/2; x Earthquake_Ranger/2
20081 Fairy Wind: t X_Cheese/4/d6; x X_Cheese_Glow/2/d6; g Circle_Small_Pink_In/2
20081 Swift: s Petal_Dance_Flower_Pink/3, Petal_Dance_Flower_Yellow/3
20081 Moonblast: b Beam_Pink/2; s X_Cheese_Glow/3/d6; h Charm/1/h8
20081 *: t Petal_Dance_Flower_Pink/4; s X_Cheese/4/d6
20082 Feint Attack: k X_Heart_Bomb/3/d6; h Charm_Heart/3; x X_Boom/2/d6
20082 Foul Play: k X_Bat_Kick/3; h Shadow_Sneak_Hit/2
20082 *: k X_Bat_Kick/2
20083 Thief: k Metal_Claw/2
20083 Flash Cannon: t Metal_Ball_Ranger/3; x X_Boom/2/d6; g Circle_Small_White_In/2
20083 Doom Desire: t Spike_Cannon/3; x X_Boom/3/d6; g Circle_Small_White_In/2
20085 Flash Cannon: t Spike_Cannon/3; x X_Boom/2/d6; g Circle_Small_White_In/2
20085 Steel Beam: s Spike_Cannon/3; h X_Boom/2/d6; x X_Boom/3/d6
20010 Flash Cannon: t X_Mega_Shot/3; x Puff_White/2; g Circle_Small_Blue_In/2
20010 Charge Beam: t X_Volt/3; h Spark/3; x Discharge_Hit/2; g Circle_Small_Yellow_In/2
20010 Flame Burst: t X_Fire_Storm/3; x X_Fire_Pillar/3/d6/h14; h Ember/3/h8; g Circle_Small_Yellow_In/2
20010 Iron Defense: c X_Leaf/4/d6
20010 Steel Beam: b Column_Blue/3; s X_Plasma_Blue/3; h Focus_Blast_Hit/2; x Focus_Blast_Hit/2
20010 *: t X_Mega_Shot/3; s X_Mega_Big/3; h Thief_Hit_Light/2
20087 Mirror Shot: t X_Proto_Shot/3; x Puff_Yellow/2; g Circle_Small_Yellow_In/2
20087 Aura Sphere: t X_Proto_Big/3; x Blast_Seed/3; g Circle_Small_Yellow_In/2
20087 Flash Cannon: t X_Proto_Shot/2; x Puff_Red/2; g Circle_Small_Yellow_In/2
20087 Steel Beam: b Column_Red/3; s X_Plasma_Red/3; h Blast_Seed/3; x Explosion/2
20087 *: t X_Proto_Shot/3; s X_Proto_Big/3; h Thief_Hit_Light/2; x Puff_Yellow/2/u
20088 Mirror Shot: t X_Bass_Shot/3; x Puff_Green/2; g Circle_Small_Green_In/2
20088 Dark Pulse: t X_Bass_Big/3; x Puff_Black/2; g Circle_Small_Green_In/2
20088 Flash Cannon: t X_Bass_Shot/2; x Energy_Ball_Hit/3; g Circle_Small_Green_In/2
20088 Doom Desire: t X_Bass_Big/3; x Energy_Ball_Hit/3; g Circle_Small_Green_In/2
20088 *: t X_Bass_Shot/3; s X_Bass_Big/3; h Thief_Hit_Light/2; x Puff_Green/2/u
20089 Bullet Punch: k X_Duo_Fist/3; h Bullet_Punch/2
20089 Brick Break: k X_Duo_Fist/3; h Rock_Smash/2
20089 Double Iron Bash: k X_Duo_Giant/3; h Iron_Head/1/h8
20089 *: k X_Duo_Fist/2
20011 Smart Strike: k X_Saber/3; h Slash_Blue_RSE/3
20011 Bullet Punch: k X_Saber/2; h Slash_Blue_RSE/3
20011 Flash Cannon: t X_Zero_Shot/3; x Puff_Green/2; g Circle_Small_Green_In/2
20011 Sunsteel Strike: t X_Zero_Big/3; k X_Saber/3; h Slash_Blue_RSE/3
20011 *: k X_Saber/2; x Puff_Green/2/u
20001,20014,20016 Hyper Beam: b Column_Blue/3; s Aura_Sphere_Shot/3; h Focus_Blast_Hit/2; x Focus_Blast_Hit/2
20017,20023 Focus Blast: b Column_Blue/3; s Aura_Sphere_Shot/3; h Focus_Blast_Hit/2; x Focus_Blast_Hit/2
20002 Focus Blast: b Column_Purple/3; s Wave_Circle_Purple/2; h Psycho_Boost_Back/1/u, Psycho_Boost_Front/1; x Focus_Blast_Hit/2
20015 Focus Blast: b Beam/2; s Flash_Cannon/2; h Flash_Cannon_Release/2; x Focus_Blast_Hit/2
20022 Focus Blast: b Beam/2; s Wave_Circle_Yellow/1; h Focus_Blast_Hit/2; x Focus_Blast_Hit/2
20022 Vine Whip: k Print_Fist/12; h Arm_Thrust/3
20028 Focus Blast: b Column_White/3; s Me_First_Ball/2; h Focus_Blast_Hit/2; x Focus_Blast_Hit/2
20066 Focus Blast: b Column_Red/3; s Flamethrower_2/2; h Blast_Seed/3; x Explosion/2
20020 Psycho Boost: b Column_Purple/3; s Wave_Circle_Purple/2; h Psycho_Shift_Hit/1; x Giga_Impact_Back/2/u, Giga_Impact_Front/2
20003 Water Shuriken: t X_Shuriken/3/d6; h Slash_RSE/3; g Circle_Small_White_In/2
20003 Hurricane: t Aura_Sphere/2; a Gust_Blue/1/h24; g Circle_Small_Blue_In/2
20039 Swift: s X_Shuriken/3/d6; h Slash_RSE/3
20039 Thunder Punch: k Bite/3; h Bonemarang_Hit/2
20004 Flame Burst: t Flame_Wheel/2; x Burned/3/h14; h Ember/3/h8; g Circle_Small_Yellow_In/2
20004 Plasma Fists: c Spark/3; t Shock_Wave/2; k Feint_Hit/2; h Spark/3
20035 Confusion: t Petal_Dance_Flower_Pink/3; x Puff_Pink/2; g Circle_Small_Pink_In/2
20035 Psyshock: t Petal_Dance_Flower_Pink/3; x Puff_Pink/2; g Circle_Small_Pink_In/2
20035 Dark Pulse: t Petal_Dance_Flower_Yellow/3; x Puff_Pink/2; g Circle_Small_Pink_In/2
20035 Future Sight: t Hammer_Arm_Fist/1; x Hammer_Arm_Smoke/3
20035 *: t Petal_Dance_Flower_Pink/4
20025 Doom Desire: t Spike_Cannon/3; x Explosion/2; g Circle_Small_White_In/2
20051 Shadow Ball: t Aura_Sphere/2; x Focus_Blast_Hit/2; g Circle_Small_Blue_In/2
20054 Hex: t Reversal_Balls/3/2-2; x Puff_Purple/2
20056 Psycho Cut: t X_Knife/3; h Slash_RSE/3; g Circle_Small_White_In/2
20062 Echoed Voice: t Grass_Whistle/2; x Circle_White_Out/2; g Circle_Small_White_In/2
20065 Hidden Power: t Metal_Ball_Ranger/2; x Puff_White/2; g Circle_Small_White_In/2
20068 Mirror Shot: t Metal_Ball_Ranger/2; x Metal_Burst_Hit/2; g Circle_Small_White_In/2
20068 Dark Pulse: t Metal_Ball_Ranger/2; x Puff_Black/2; g Circle_Small_White_In/2
20068 Flash Cannon: t Metal_Ball_Ranger/2; x Puff_White/2; g Circle_Small_White_In/2
20068 Steel Beam: b Column_Yellow/3; s Shock_Wave/2; h Discharge_Hit/2; x Discharge_Hit/2
20070 Draining Kiss: t Healing_Wish_Projectile/3; x Puff_Pink/2
20076 Confusion: t Reversal_Balls/3/2-2; x Puff_White/2
20005,20007,20009,20024,20030,20037,20039,20047,20048,20051,20056,20060,20061,20074,20104,20113 *: k Feint_Hit/2
20006,20033,20041,20049,20052,20053,20059,20064,20067,20071,20115 *: k Slash_Ranger/3`;
