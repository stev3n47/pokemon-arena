'use strict';
// Core: Mystery Dungeon's own move effects: which move plays which (MFX), loading and drawing them.
/* MFX:BEGIN */
// Mystery Dungeon move effects, as PMD Origins assigns them in its Data/Skill files (built by tools/pmdfx/build_mfx.py).
// MFX_F: name:p:frameW,frameH,dirType,frames (a particle strip) or name:b:frames,headW,headH,bodyW,bodyH,tailW,tailH (a beam).
// MFX[move] = { role: [[file, frameTime, start, end, dir, under]] }, roles c t s k a x h b z (see the tool).
const MFX_F = 'Hit_Neutral:p:64,64,0,4|Hit_Super_Effective:p:64,64,0,6|Vine_Whip:p:80,80,1,6|Vine_Whip_2:p:32,32,0,3|Bubbles_Purple:p:16,16,0,8|Spores_RSE_Green:p:16,16,0,8|Puff_Green:p:32,32,0,7|Beam_2:b:2,64,64,64,1,64,64|Solar_Beam_Charge:p:64,64,0,50|Razor_Leaf:p:32,32,0,8|Razor_Leaf_Charge:p:96,96,0,27|Spores_RSE_Purple:p:16,16,0,8|Puff_Purple:p:32,32,0,7|Poison_Ball_Ranger:p:32,32,0,8|Rage:p:104,104,0,14|Blast_Burn:p:24,24,0,5|Charge_Up:p:96,96,0,7|Frenzy_Plant:p:80,80,0,46|Fire_Spin_Fireball:p:8,8,0,7|Ember:p:24,24,0,9|Flamethrower_2:p:32,32,0,6|Flamethrower:p:54,54,0,12|Dragon_Rush_Back:p:80,80,5,23|Dragon_Rush_Front:p:80,80,5,23|Shadow_Force_Back:p:80,80,0,37|Shadow_Force_Front:p:80,80,0,37|Flare_Blitz_Charge_Back:p:56,56,0,12|Flare_Blitz_Charge_Front:p:56,56,0,12|Flare_Blitz_Hit_Back:p:72,72,0,13|Flare_Blitz_Hit_Front:p:72,72,0,13|Blast_Seed:p:32,32,0,4|Burned:p:96,96,0,12|Grudge_Lights:p:32,32,0,8|Will_O_Wisp:p:72,72,0,9|Fire_Column_Ranger:p:104,104,0,7|Wing_Attack:p:80,80,0,38|Dragon_Pulse_Charge:p:32,32,0,24|Circle_Purple_Out:p:64,64,0,8|Dragon_Pulse_Particle_Purple:p:16,16,2,3|Sacred_Fire_Pillar:p:64,64,0,12|Hydro_Pump_RSE:p:32,32,1,4|Hydro_Cannon:p:32,32,0,5|Bite:p:56,56,4,4|Withdraw:p:32,32,5,1|Rock_Smash_Front:p:72,72,0,11|Aqua_Tail_Splash:p:32,32,0,9|Cleanse_Blue:p:280,280,0,22|Circle_Green_Out:p:64,64,0,8|Bug_Bite:p:72,72,0,28|String_Shot_Web:p:40,40,0,7|Circle_Small_White_In:p:32,32,0,9|Circle_Thick_Red_In:p:64,64,0,8|Bug_Buzz:p:80,80,0,16|Air_Slash_Slash:p:48,48,0,8|Air_Slash_Particle:p:16,16,5,8|Gust:p:80,80,0,52|Emote_Sweating:p:64,64,0,13|X_Scissor:p:80,80,0,21|Giga_Impact_Back:p:72,72,0,23|Giga_Impact_Front:p:72,72,0,23|Razor_Wind:p:32,32,0,8|Roost_Back:p:72,72,0,23|Roost_Front:p:72,72,0,23|Brave_Bird:p:48,48,4,3|Brave_Bird_Hit:p:64,64,0,7|Uproar:p:112,112,0,22|Beam:b:2,32,32,32,1,42,42|Fangs_Red:p:64,64,3,4|Mega_Background_Yellow:p:120,120,0,7|Crunch:p:56,56,4,12|Worry_Seed_Hit:p:48,48,0,16|Fury_Attack:p:48,48,4,4|Assurance:p:64,64,0,21|Sky_Attack:p:72,72,2,1|Sky_Attack_Charge:p:40,40,0,18|Slash_Blue_RSE:p:32,32,0,4|Poison_Jab:p:72,72,0,26|Cut_Dark:p:72,72,4,9|Shadow_Sneak_Hit:p:48,48,0,18|Leer:p:64,64,0,11|Scary_Face:p:32,32,0,8|Gunk_Shot:p:48,48,4,10|Gunk_Shot_Hit:p:32,32,0,45|Lightning:b:6,32,32,32,128,1,1|Discharge:p:120,120,0,13|Discharge_Hit:p:96,96,0,10|Print_Foot:p:16,16,0,1|Wave_Circle_Yellow:p:32,32,3,11|Spark:p:72,72,0,4|Lightning_RSE:b:5,1,1,32,32,1,1|Shock_Wave:p:32,32,0,4|Charge_Beam_Start:p:80,80,0,42|Charge_Beam_Hit:p:104,104,0,9|Water_Column_Ranger:p:64,64,0,17|Dig:p:56,56,0,9|Slash_Ranger:p:32,32,1,4|Swords_Dance:p:64,64,0,5|Fangs_Purple:p:64,64,3,4|Earth_Power_Back:p:72,72,0,26|Earth_Power_Front:p:72,72,0,26|Superpower:p:48,48,0,31|Head_Smash_Back:p:72,72,0,14|Head_Smash_Front:p:72,72,0,14|Thief_Hit_Light:p:32,32,0,5|Sparkle_RSE:p:32,32,0,5|Mirror_Shot_Glow:p:38,38,0,4|Metal_Burst:p:104,104,0,15|Dragon_Pulse_Ball:p:32,32,0,4|Moonlight_Moon:p:32,32,0,1|Circle_Pink_Out:p:64,64,0,8|Flash_Cannon_Sparkle:p:48,48,0,9|Wind_Bubbles:p:16,16,0,4|Bubbles_Blue:p:16,16,0,8|Music_Notes:p:16,16,0,44|Circle_Thick_Red_Out:p:64,64,0,8|Shadow_Ball:p:24,24,0,2|Feint_Attack:p:64,64,0,2|Fire_Blast:p:40,40,0,15|Dark_Pulse_Particle:p:16,16,0,3|Dark_Pulse_Back:p:72,72,0,13|Dark_Pulse_Front:p:72,72,0,13|Wave_Circle_Purple:p:32,32,3,11|Wave_Circle_White:p:32,32,3,11|Smoke_White:p:32,32,0,12|Emote_Shock:p:48,48,5,20|Lucky_Chant_Star_Yellow:p:16,16,0,8|Wake_Up_Slap:p:64,64,0,23|Cross_Poison:p:56,56,0,15|Absorb:p:32,32,0,9|Bubbles_Green:p:16,16,0,8|Petal_Dance_Back:p:88,88,0,54|Petal_Dance_Front:p:88,88,0,54|Leaf_Storm_Shot_Back:p:40,40,0,4|Leaf_Storm_Shot_Front:p:40,40,0,4|Leaf_Storm_Shoot:p:64,64,0,19|Leaf_Storm_Hit:p:40,40,0,12|Energy_Ball:p:32,32,0,12|Energy_Ball_Hit:p:32,32,0,5|Assurance_Hit:p:64,64,0,11|Spores_RSE_Yellow:p:16,16,0,8|Puff_Brown:p:32,32,0,7|Seed_RSE:p:16,16,0,1|Seed_Bomb_Blast:p:32,32,0,9|Spore:p:16,16,0,4|Stone_Edge:p:48,248,0,38|Aurora_Beam_Custom:p:16,16,4,8|Aqua_Tail_Wave:p:48,48,0,7|Ice_Pieces:p:16,16,0,3|Print_Hand:p:16,16,0,1|Close_Combat:p:64,64,0,13|Cross_Chop:p:48,48,0,6|Growl:p:88,88,4,6|Dive:p:56,56,0,8|Circle_Small_Purple_Out:p:32,32,0,9|Magnet_Bomb:p:72,72,0,30|Zen_Headbutt:p:64,64,0,24|Zen_Headbutt_Hit:p:56,56,0,20|Print_Fist:p:16,16,0,1|Magical_Leaf:p:48,48,0,9|Magical_Leaf_Charge:p:96,96,0,27|Power_Whip_Whip:p:40,40,0,7|Power_Whip_Hit_Back:p:88,88,0,12|Power_Whip_Hit_Front:p:88,88,0,12|Mean_Look_RSE:p:32,32,0,7|Rock_Slide_Back:p:80,256,0,79|Rock_Slide_Front:p:80,256,0,62|Rock_Polish:p:80,80,0,43|Flame_Wheel:p:40,40,0,5|Sleep_Z:p:24,24,0,3|Flash_Cannon:p:32,32,0,12|Flash_Cannon_Release:p:64,64,0,9|Swift_RSE:p:16,16,0,3|Double_Hit:p:80,80,0,13|Power_Gem_Shot:p:16,16,0,4|Sonic_Boom:p:24,24,4,1|Megahorn_Back:p:64,64,0,6|Megahorn_Front:p:64,64,0,6|Smoke_Purple:p:32,32,0,12|Sludge:p:32,32,0,4|Brine:p:72,216,0,45|Icicle_Spear:p:16,16,4,1|Circle_Small_Blue_In:p:32,32,0,9|Icy_Wind_Particle:p:6,6,0,1|Icy_Wind:p:48,48,0,11|Crab_Hammer_PMDO:p:40,40,0,4|Water_Spout_Splash:p:32,32,0,4|Signal_Beam:p:24,24,0,68|Barrage:p:16,16,0,2|Bonemarang_Hit:p:56,56,0,6|Bonemarang:p:16,16,5,8|Charm_Heart:p:16,16,0,6|Wave_Circle_Pink:p:32,32,3,11|Knock_Off:p:56,56,5,5|Dragon_Dance:p:48,48,0,14|Wave_Circle_Blue:p:32,32,3,11|Circle_Tiny_Yellow:p:16,16,0,11|Lovely_Kiss_Lips:p:32,32,0,13|Lovely_Kiss_Hit:p:32,32,0,4|Cleanse_Brown:p:280,280,0,22|Tri_Attack:p:24,24,0,4|Tri_Attack_Hit:p:80,80,0,16|Ancient_Power_Back:p:48,48,0,9|Ancient_Power_Front:p:48,48,0,9|Metal_Claw:p:48,48,0,11|Fire_Spin_Back:p:88,88,0,57|Fire_Spin_Front:p:88,88,0,57|Draco_Meteor_Streaks:p:480,480,0,10|Draco_Meteor_Explosion:p:104,104,0,7|Draco_Meteor:p:480,256,0,4|Nasty_Plot:p:64,64,0,30|Lava_Plume_Fire:p:16,16,0,9|Lava_Plume_Smoke:p:80,80,0,13|Defense_Curl:p:32,32,0,7|Eruption_Rocks:p:16,16,0,8|Eruption:p:80,80,0,12|Fury_Swipes:p:48,48,0,8|Circle_Small_Pink_Out:p:32,32,0,9|Ice_Shard_Hit_Sparkle:p:16,16,0,7|Wish:p:80,80,0,15|Synthesis_Sparkle:p:8,8,0,7|Leaf_Blade:p:88,88,0,31|U_Turn_Travel:p:24,24,0,7|U_Turn:p:64,64,0,8|U_Turn_Hit:p:64,64,0,14|Bullet_Seed_Seed:p:8,8,0,8|Circle_Small_Blue_Out:p:32,32,0,9|Grass_Whistle:p:32,32,0,14|Mud_Bomb_Ball:p:24,24,0,8|Mud_Bomb_Hit:p:80,80,0,21|Shadow_Sneak_Shadow:p:32,32,0,1|Payback_Hit:p:48,48,0,21|Reversal_Balls:p:8,8,0,10|Circle_Small_Green_In:p:32,32,0,9|Sky_Uppercut:p:128,128,0,9|Pin_Missile:p:24,24,3,2|Bullet_Punch:p:64,64,0,9|Ice_Shard:p:40,40,4,6|Ice_Shard_Hit:p:72,72,0,41|False_Swipe:p:72,72,0,10|Power_Gem_Charge:p:48,48,0,19|Power_Gem_Hit:p:56,56,0,10|Ice_Ball:p:32,32,0,1|Rock_Piece_Rotating:p:16,16,0,8|Iron_Head:p:80,80,0,14|Smoke_Brown:p:32,32,0,12|Milk_Drink:p:64,64,0,20|Aura_Sphere:p:32,32,0,6|Aura_Sphere_Shoot:p:32,32,4,6|Protect:p:64,64,0,3|Circle_Small_Green_Out:p:32,32,0,9|Captivate_Sparkle:p:20,20,0,5|Bubble_Pop_Blue:p:24,24,0,13|Dark_Void_Sparkle:p:32,32,0,9|Thief_Hit_Dark:p:64,64,0,10|Music_Notes_Uproar:p:16,16,0,4|Circle_Uproar_Yellow_Out:p:64,64,0,6|Circle_Uproar_Red_Out:p:64,64,0,8|Stat_Yellow_Ring:p:32,32,0,6|Stat_Red_Ring:p:32,32,0,6|Circle_Red_Out:p:64,64,0,8|Focus_Blast_Ball:p:48,48,4,9|Focus_Blast_Hit:p:80,80,0,15|Dark_Pulse_Ranger:p:80,80,0,8|Natural_Gift_Sparkle:p:16,16,0,6|Charge_Beam_Particle:p:8,8,0,8|Water_Spout_Down_Single:p:288,288,0,20|Water_Spout_Up:p:160,160,0,20|Flash_Cannon_Sparkle_Gather:p:72,72,0,11|Confuse_Ray:p:16,16,0,6|Shadow_Claw:p:64,64,0,14|Night_Slash:p:72,72,1,50|Night_Slash_Hit:p:72,72,0,35|Clamp:p:56,56,0,5|Gust_Blue:p:80,80,0,52|Meteor_Mash_Star:p:48,48,4,1|Encore_Spotlight_Base:p:152,152,0,26|Encore_Spotlight_Front:p:152,152,0,26|Leaf_Storm_Hit_Mark:p:20,20,0,3|Shadow_Force_Hit:p:64,64,0,13|Tailwind:p:64,64,1,25|Dizzy_Punch_Hit:p:80,80,0,11|Rock_Tomb_Back:p:128,128,0,22|Rock_Tomb_Front:p:128,128,0,22|Force_Palm:p:64,64,0,7|Rock_Wrecker_Boulder:p:32,32,0,2|Rock_Wrecker_Hit:p:104,104,0,14|Dark_Void_Back:p:64,64,0,40|Dark_Void_Front:p:64,64,0,40|Column_Blue:b:14,32,32,32,1,1,1|Column_Green:b:14,32,32,32,1,1,1|Column_Purple:b:14,32,32,32,1,1,1|Column_Red:b:14,32,32,32,1,1,1|Column_Yellow:b:14,32,32,32,1,1,1|Arm_Thrust:p:48,48,0,6|Hammer_Arm_Fist:p:32,32,0,21|Hammer_Arm_Smoke:p:72,72,0,6|Mud_Shot_Ball:p:32,32,0,5|Rock_Climb_Back:p:80,80,0,14|Rock_Climb_Front:p:80,80,0,14|Rock_Climb_Hit:p:64,64,0,11|Mud_Shot_Ball_Small:p:16,16,0,6|Rock_Smash:p:72,72,0,11|Mirror_Shot_Particle:p:16,16,0,4|Mirror_Shot_Hit:p:56,56,0,11|Charge_Beam_Shot:p:32,32,4,2|Sharpen:p:32,32,0,21|Pluck:p:136,136,0,15|Wood_Hammer_Sticks:p:64,64,0,9|Needle_Arm_Hit:p:56,56,0,4|Scratch:p:40,40,1,7|Harden_RSE:p:48,48,0,6|Steel_Wing:p:80,80,0,38|Screen_RSE_Yellow:p:64,64,0,8|Psycho_Cut_Shot:p:32,32,4,4|Psycho_Cut_Hole:p:56,56,0,18|Psycho_Cut_Cut:p:32,32,0,22|Ice_Fang_Fang:p:56,56,0,8|Ice_Fang_Hit:p:96,96,0,6|Fire_Fang_Fang:p:56,56,0,8|Fire_Fang_Hit:p:80,80,0,6|Charge_Beam_Glow:p:48,48,0,35|Weather_Ball_Fire_3:p:32,32,5,10|Screen_RSE_Blue:p:64,64,0,8|Gust_Green:p:80,80,0,52|Feint_Hit:p:40,40,0,7|Rock_Pieces:p:16,16,0,15|Charge_Beam_Charge:p:80,80,0,30|Gigaton_Hammer_PMDO:p:40,40,0,4|Earthquake_Ranger:p:112,112,0,12|Lick:p:32,32,0,5|Sand_Tomb_Back:p:104,104,0,57|Sand_Tomb_Front:p:104,104,0,57|Puff_Black:p:32,32,0,7|Leech_Seed_Sprout:p:16,16,0,2|Wrap_White_Back:p:64,64,0,14|Wrap_White_Front:p:64,64,0,14|Explosion:p:88,88,0,15|Fury_Cutter:p:48,48,0,7'.split('|').map(function (s) { const q = s.split(':'), v = q[2].split(',').map(Number); return { n: q[0], b: q[1] === 'b', v: v }; });
const MFX = {}; 'Vine Whip=c:2.3;h:3.3|Sludge Wave=a:4.3;x:4.3|Sleep Powder=a:5.6;h:6.3|Solar Beam=c:8.1;b:7.3|Razor Leaf=t:9.3;h:a.2|Poison Powder=a:b.6;h:c.3|Sludge Bomb=t:d.3;x:4.3|Outrage=c:e.2;x:f.3|Frenzy Plant=c:g.3,h.2|Ember=a:i.1;h:j.3|Flamethrower=s:k.2;h:l.3|Dragon Rush=h:m.2.u,n.2|Toxic=a:o.2.u,p.2|Flare Blitz=c:q.2.u,r.2;h:s.2.u,t.2|Flame Burst=t:u.1.0.0;x:v.3;h:j.3|Will-O-Wisp=a:w.3;h:x.3|Inferno=a:y.3|Fly=h:z.2|Dragon Pulse=c:11.2;t:10.2;h:12.4|Blast Burn=c:13.2;a:f.3;h:v.3|Water Gun=s:14.3;h:15.5.2.-1|Bite=k:16.3|Shell Smash=c:17.3.d6;h:18.2|Wave Crash=a:19.3;h:1a.2|Hydro Pump=s:14.3;h:15.5.1.-1|Earthquake=h:1b.3|Hydro Cannon=t:15.1.0.0;x:19.3|Bug Bite=h:1c.1|Electroweb=a:1d.3.d8|Harden=c:1e.2|Bug Buzz=c:1g.2;a:1f.3.3.-1|Air Slash=a:1h.2;h:1i.4.d2|Hurricane=a:1j.1|Facade=c:1k.2|X-Scissor=k:1l.2|Giga Impact=x:1m.2.u,1n.2|Razor Wind=c:1j.1;a:1o.2|Twister=a:1j.1|Roost=h:1p.2.u,1q.2|Brave Bird=t:1r.3;h:1s.3|Uproar=a:1t.2|Heat Wave=h:j.3|Hyper Beam=b:1u.2|Hyper Fang=k:1v.3;h:1w.3|Crunch=k:1x.3|Double-Edge=a:1y.2|Drill Peck=t:1z.2|Assurance=k:20.2|Sky Attack=c:22.1;t:21.3;h:23.3|Drill Run=t:1z.2|Poison Jab=h:24.1|Brutal Swing=c:25.2;h:26.2|Glare=c:27.2;h:28.3|Gunk Shot=t:29.3;h:2a.1|Thunderbolt=z:2b.3|Discharge=c:2c.2;h:2d.3|Double Kick=k:2e.c|Thunder Wave=s:2f.1;h:2g.3|Thunder=c:g.3;z:2h.2|Volt Tackle=c:2j.1;t:2i.1;h:2k.2|Surf=a:2l.3;h:15.5.2.-1|Dig=c:2m.3|Slash=c:2n.3|Swords Dance=c:2o.3|Poison Fang=k:2p.3;h:4.3|Earth Power=a:2q.1.u,2r.1|Superpower=c:2s.1|Head Smash=h:2t.2.u,2u.2|Horn Attack=t:1z.2|Dazzling Gleam=c:2x.1,2y.1;a:2v.4,2w.2|Moonblast=c:30.1,31.2;t:2z.3;h:32.2|Bubble Beam=s:33.1.2.2;h:34.3|Sing=a:35.u|Psychic=a:36.2|Shadow Ball=t:37.2|Feint Attack=c:38.1|Fire Blast=a:39.4;h:l.3|Dark Pulse=c:3b.2.u,3c.2;a:3a.3|Hypnosis=s:3d.3;h:36.2|Overheat=a:l.3|Hyper Voice=a:3e.3|Play Rough=a:3f.2,3g.2.5.-1,3h.2.4.7|Wake-Up Slap=k:3i.2|Cross Poison=k:3j.2|Wing Attack=a:1h.2;h:z.2|Giga Drain=a:3k.3|Acid=s:3l.1;h:3l.3|Petal Dance=a:3m.1.u,3n.1|Leaf Storm=c:3q.2;s:3o.3,3p.3;h:3r.2|Energy Ball=t:3s.3;h:3t.3|Venoshock=a:3u.2;h:24.1|Stun Spore=a:3v.6;h:3w.3|Leech Life=k:1v.3;h:3k.3|Seed Bomb=t:3x.3;x:3y.1|Spore=a:3z.f;h:3w.3|Stone Edge=a:40.2|Skull Bash=c:g.3;h:1s.2.d0|Psybeam=s:41.3|Aqua Tail=c:42.2;a:19.3|Blizzard=h:43.6|Brick Break=c:44.2|Close Combat=k:45.2|Cross Chop=k:46.3|Howl=c:47.2|Dive=c:48.3|Psyshock=c:4a.1;a:49.2.0.5|Zap Cannon=t:2i.3;h:2g.3|Zen Headbutt=c:4b.1;h:4c.1|Future Sight=h:1f.2|Bulk Up=h:e.2|Dynamic Punch=k:4d.c;x:u.3|Magical Leaf=t:4e.1;h:4f.2|Power Whip=a:4g.2;h:4h.3.u,4i.3|Hex=h:4j.3|Acid Armor=c:34.4|Rock Slide=a:4k.1.u,4l.1|Rock Polish=h:4m.1|Flame Wheel=t:4n.2;h:l.3|Slack Off=c:4o.k.0.1|Flash Cannon=t:4p.2;h:4q.2|Swift=a:4r.1;h:4r.1|Double Hit=h:4s.1|Jump Kick=h:2e.c|Thrash=c:e.2|Lunge=h:4i.3|Ice Beam=s:4t.1.0.0;h:43.6|Megahorn=t:4u.4;h:4v.3.u,4w.3|Poison Gas=s:4x.2;h:4x.3|Sludge=t:4y.1;a:c.3|Razor Shell=h:23.3|Brine=c:g.3;a:4z.1|Icicle Spear=c:51.2;t:50.3|Icy Wind=a:52.1;h:53.3|Iron Tail=c:g.2|Crabhammer=c:g.3,54.2;h:55.3|Stomp=k:2e.1|Charge=c:2j.1|Thunder Shock=z:2b.3|Signal Beam=s:56.2|Barrage=t:57.3|Bone Rush=h:58.3|Bonemerang=t:59.2;h:58.3|High Jump Kick=h:2e.3|Meditate=c:g.3|Drain Punch=k:4d.c;h:3k.3|Chip Away=h:58.3|Echoed Voice=t:2f.3;h:36.2|Covet=c:5a.2;t:5a.3|Disarming Voice=t:5b.3|Knock Off=k:5c.3|Dragon Dance=c:5d.2|Waterfall=a:19.3;h:2l.3|Water Pulse=c:51.1;t:5e.3|Recover=c:5f.3.4.-1|Mystical Fire=c:1e.2;t:4n.2;h:v.3|Lovely Kiss=a:5g.2;h:5h.6|Thunder Punch=k:4d.c;h:2g.3|Fire Punch=k:4d.c;h:l.3|Clear Smog=s:3f.2|Calm Mind=c:1f.2|Muddy Water=a:5i.3|Tri Attack=t:5j.2;h:5k.3|Ancient Power=a:5l.2.u,5m.2|Air Cutter=s:4u.3;h:1o.2|Dragon Claw=c:5o.1.u,5p.1;k:5n.2|Draco Meteor=c:g.3,5q.2;x:5r.2,5s.2|Nasty Plot=c:5t.3|Lava Plume=c:5v.2;a:5u.1|Defense Curl=h:5w.2|Eruption=c:5y.2;a:5x.14|Fury Swipes=k:5z.3|Spark=c:2g.3;h:2g.3|Draining Kiss=c:60.2;h:3k.3|Confusion=c:g.3;a:36.2|Fairy Wind=a:61.2|Wish=a:62.2;h:63.3|Leaf Blade=c:g.3;h:64.2|Iron Defense=c:5w.2,1e.3|U-turn=c:66.1;t:65.2;h:67.2|Bullet Seed=s:68.3;h:3.3|Astonish=c:69.2;h:1k.2|Grass Whistle=t:6a.2|Mud Bomb=t:6b.3;x:6c.1|Foul Play=h:3u.2|Shadow Sneak=a:6d.a;h:26.2|Payback=h:6e.2|Hidden Power=c:6f.1.2.2,6g.2,1b.2;t:6f.3.2.2|Hyper Drill=t:1z.2|Aerial Ace=h:23.3|Sky Uppercut=c:g.3;h:6h.2|Pin Missile=t:6i.3|Bullet Punch=h:6j.2|Ice Shard=t:6k.4;h:6l.1|Hone Claws=c:6m.2|Power Gem=c:6n.2;a:4t.3;h:6o.2|Icicle Crash=a:43.8.1.1,6p.3;h:43.6|Rock Blast=t:6q.2|Iron Head=h:6r.2|Smog=a:6s.3;h:6s.3|Milk Drink=h:6t.3|Aura Sphere=c:6v.3;t:6u.2|Sacred Fire=a:39.3;h:y.3|Scald=s:14.2;a:3f.2;h:3f.3.d4|Synthesis=h:63.3|Protect=c:6w.2|Mega Drain=a:3k.3|Growth=c:6x.2|Pursuit=c:38.k,6y.3|Bubble=a:6z.3|Metal Claw=k:5n.2|Phantom Force=c:70.1;h:71.2|Boomburst=c:77.3,73.2,74.2;a:72.4,73.3,74.3,75.3,76.3|Focus Blast=t:78.2;x:79.2|Snarl=c:7a.2.0.7;a:72.1|Tail Glow=c:5f.2,7b.4,7c.2|Water Spout=c:7e.1;a:7d.1|Round=x:35.1,36.2|Rapid Spin=c:1j.1|Cosmic Power=c:7f.2,7g.3|Detect=h:27.2|Shadow Claw=k:7h.2|Shadow Punch=k:4d.c|Night Slash=a:7i.1;h:7j.1|Clamp=k:7k.2|Whirlpool=a:7l.1|Meteor Mash=a:7m.2;h:79.2|Doom Desire=c:27.2;h:7n.2.u,7o.2|Psycho Boost=t:78.2;x:1m.2.u,1n.2|Struggle Bug=a:7p.3;h:3r.3|Wild Charge=c:2g.3;a:2g.3|Thief=h:7q.2|Gust=c:1j.1|Tailwind=a:7r.1|Strength=c:g.3|Dizzy Punch=k:4d.c;h:7s.2|Mega Kick=c:2e.c;h:1w.3|Rock Tomb=a:7t.2.u,7u.2|Force Palm=h:7v.3|Rock Wrecker=t:7w.3;x:7x.2|Shadow Force=c:g.3|Dark Void=a:7a.3;h:7y.1.u,7z.1|Judgment=z:80.3,81.3,82.3,83.3,84.3|Arm Thrust=h:85.3|Hammer Arm=k:86.1;x:87.3|Retaliate=c:g.3|Mud Shot=c:1e.2;s:88.1.1.1;h:88.5.2.-1|Rock Climb=a:89.1.u,8a.1;h:8b.2|Night Daze=a:3a.3,7a.3|Rollout=a:87.2,8c.2.2.5;h:8d.2|Mirror Shot=c:8e.1;t:2x.2;h:8f.2|Charge Beam=t:8g.3;h:2k.2|Frost Breath=s:3f.2|Ice Punch=k:4d.c;h:43.6|Sharpen=h:8h.2|Water Shuriken=t:4n.2|Pluck=h:8i.1|Fury Attack=t:1z.2|Quiver Dance=c:63.2|Wood Hammer=h:8j.3|Needle Arm=k:4d.c;h:8k.3|Scratch=k:8l.3|Steel Wing=c:8m.3;a:1h.2;h:8n.2|Light Screen=c:8o.3|Psycho Cut=c:8q.2.u,8r.2;s:8p.a|Dragon Breath=s:k.2;h:l.3|Ice Fang=k:8s.2;h:8t.3|Fire Fang=k:8u.2;h:8v.3|Aqua Jet=a:19.3|Crush Claw=k:5n.2|Zing Zap=c:8w.1.15.30,7c.1;h:2g.3|Withdraw=h:17.3.d2|Morning Sun=c:1w.5;a:63.2|Prismatic Laser=z:80.3,81.3,82.3,83.3,84.3|Moonlight=c:30.1|Flame Charge=c:4n.2;a:f.2;h:5u.3|Pyro Ball=c:j.3.1.5,8x.3.d2,u.3;t:1r.3;a:8x.3.5.9;h:l.2|Reflect=c:8y.3|Leaf Tornado=c:8z.1;a:3p.2,3o.2|Incinerate=a:y.3|Leafage=t:7p.1;h:a.2|Aqua Cutter=c:g.3;a:23.2.d6;h:19.2|Feint=c:90.3.0.1;h:90.2|Axe Kick=h:2e.c|Smack Down=t:91.1.0.0;h:m.1.7.-1|Volt Switch=c:2k.2.d0,92.2.d0|Gigaton Hammer=c:g.3;k:93.2;x:2m.3,94.2|Kowtow Cleave=a:7i.1;h:8r.2|Supersonic=t:2f.3;h:36.2|Confuse Ray=t:7g.3;h:7g.3|Rock Throw=t:91.3.5.5;h:58.3|Low Kick=k:2e.c;h:87.3|Poison Sting=t:6i.3;h:4.3|Mud-Slap=s:3w.3|Lick=k:95.3|Absorb=a:3k.3|Fire Spin=a:5o.1.u,5p.1|Sand Tomb=c:96.1.u,97.1|Smokescreen=s:98.3;h:98.3|Leech Seed=t:3x.3;h:99.4|Wrap=a:9a.3.u,9b.3|Bind=a:9a.3.u,9b.3|Heavy Slam=h:6r.2|Self-Destruct=x:9c.3|Explosion=x:9c.3|Fury Cutter=k:9d.2'.split('|').forEach(function (e) { const k = e.split('='), o = MFX[k[0]] = {}; k[1].split(';').forEach(function (r) { o[r[0]] = r.slice(2).split(',').map(function (a) { const q = a.split('.'), d = q.find(function (x) { return x[0] === 'd'; }); return [parseInt(q[0], 36), parseInt(q[1], 36), q.length > 3 && q[2][0] !== 'd' && q[2] !== 'u' ? +q[2] : -1, q.length > 3 && q[3][0] !== 'd' && q[3] !== 'u' ? +q[3] : -1, d ? +d.slice(1) : -1, q.indexOf('u') > 0]; }); }); });
/* MFX:END */

// ----- Mystery Dungeon move effects -----
// With MOVE ART: MYSTERY DUNGEON on (the default), a Pokémon's moves look as they do in Pokémon Mystery Dungeon, as PMD Origins
// plays them (the MFX table above): what the user does as it moves (c), what flies (t: a shot; s: a stream; b: a beam; z: a bolt
// from the sky), where a close blow strikes (k), what fills an area (a), what goes off (x), and what shows on whoever is hit (h),
// with PMD's own hit spark (a bigger one when it is super effective). The files come from the PMD Origins asset archive after the
// sprites, as a battle starts or a Pokémon joins your party, or the first time a move is seen. A move with no art of its own for a
// shot, beam, blast or spray borrows a move of the same type's. Until a file is in, the drawn effect plays, so nothing goes
// missing. With it on, the Essentials animations, Showdown sprites and King Master's slashes stand down, so each move has one look
// (MOVE ART: CLASSIC brings them back); crossover fighters keep their pixelfx. Effects run on the game's clock (60 a second): a
// pause or freeze-frame holds them. tools/pmdfx/build_mfx.py writes the MFX table from a DumpAsset checkout.
const MFX_BASE = QS.get('mfx') || 'https://raw.githubusercontent.com/audinowho/DumpAsset/master/Content/';
const mfxI = [], mfxQ = []; let mfxBusy = 0, mfxT = 0; // mfxI[file]: undefined (not asked), null (on its way), 0 (failed, retried later), false (never), or the picture
function mfxOn() { return st.mfx !== false; }
function mfxImg(f) { const I = mfxI[f]; if (I) return I; if (I === undefined && mfxOn() && mfxQ.indexOf(f) < 0) { mfxQ.push(f); mfxPump(); } return null; }
function mfxPump() {
  if (!mfxOn() || !mfxQ.length) return;
  if (scBusy || scBusyL || scQ.length) { if (!mfxT) mfxT = setTimeout(function () { mfxT = 0; mfxPump(); }, 400); return; } // the sprites first
  while (mfxBusy < 3 && mfxQ.length) { const f = mfxQ.shift(), F = MFX_F[f]; if (!F || mfxI[f] !== undefined) continue; mfxI[f] = null; mfxBusy++;
    getAsset(MFX_BASE + (F.b ? 'Beam/' : 'Particle/') + encodeURIComponent(F.n) + (F.b ? '.beam' : '.dir')).then(function (r) { return r.arrayBuffer(); }).then(function (buf) {
      return mfxPng(buf).then(function (im) { mfxI[f] = im; }, function () { mfxI[f] = false; });
    }, function (e) { if (e && e.missing) mfxI[f] = false; else { mfxI[f] = 0; setTimeout(function () { if (mfxI[f] === 0) mfxI[f] = undefined; }, 20000); } }).then(function () { mfxBusy--; mfxPump(); });
  }
}
// a .dir or .beam file: the PNG's length (8 bytes, little-endian), the PNG, then its frame layout (which MFX_F already holds)
function mfxPng(buf) {
  const dv = new DataView(buf), n = buf.byteLength >= 8 ? dv.getUint32(0, true) : 0;
  if (n < 8 || dv.getUint32(4, true) || n + 8 > buf.byteLength) return Promise.reject(new Error('not a picture'));
  const bl = new Blob([new Uint8Array(buf, 8, n)], { type: 'image/png' });
  if (window.createImageBitmap) return createImageBitmap(bl);
  return new Promise(function (ok, no) { const u = URL.createObjectURL(bl), im = new Image(); im.onload = function () { URL.revokeObjectURL(u); ok(im); }; im.onerror = function () { URL.revokeObjectURL(u); no(new Error('not a picture')); }; im.src = u; });
}
// moves by kind of art: shots, beams, and area moves (cones and blasts), for borrowing
const MFX_FAM = { shot: 's', multi: 's', hex: 's', beam: 'b', cone: 'c', nova: 'n', rain: 'n', erupt: 'n', air: 'n', leap: 'n', burrow: 'n' }, mfxBC = {};
const MFX_OWN = { Bonemerang: 1, 'Bone Rush': 1, Electroweb: 1, Snarl: 1, Uproar: 1, 'Struggle Bug': 1, 'Razor Wind': 1 }; // art too much its own move's to lend (a bone, a web, music notes)
// the first move in the move list of the same type and family (fam: family letters) with art for one of the roles, tried in order
function mfxBorrow(ty, fam, roles) {
  const key = ty + fam + roles; if (key in mfxBC) return mfxBC[key]; let R = null;
  for (let j = 0; j < roles.length && !R; j++) for (let i = 0; i < MOVES.length && !R; i++) { const m = MOVES[i], M = m && MFX[m.n]; if (M && m.t === ty && !m.ult && !MFX_OWN[m.n] && fam.indexOf(MFX_FAM[m.k] || '-') >= 0 && M[roles[j]]) R = M[roles[j]]; }
  return mfxBC[key] = R;
}
function mfxTravel(mv) { const M = MFX[mv.n] || {}; return M.t || M.s || M.a || mfxBorrow(mv.t, 's', 'tsa'); } // a shot in flight
function mfxBeamArt(mv) { // [1, beam] drawn as a beam, [2, bolt] striking where it ends, or [0, effects] streamed along it
  const M = MFX[mv.n] || {}; if (M.b) return [1, M.b]; if (M.s || M.t) return [0, M.s || M.t]; if (M.z) return [2, M.z];
  if (M.a && MFX_F[M.a[0][0]].v[0] <= 72) return [0, M.a]; // (its own area art, unless too big to stream)
  const b = mfxBorrow(mv.t, 'b', 'b'); if (b) return [1, b]; const p = mfxBorrow(mv.t, 'b', 'st') || mfxBorrow(mv.t, 's', 'ts') || M.a; return p ? [0, p] : null;
}
function mfxSpray(mv) { const M = MFX[mv.n] || {}; return M.s || M.a || M.t || M.h || mfxBorrow(mv.t, 'cn', 'sa'); } // a cone
function mfxArea(mv) { const M = MFX[mv.n] || {}; return M.a || (M.x || M.z || M.k || (M.c && mv.k === 'nova') || mv.k === 'air' || mv.k === 'leap' || mv.k === 'burrow' ? null : mfxBorrow(mv.t, 'cn', 'a')); } // what fills a blast (one round the user that has its own cast already has it; a landing keeps the dust)
// download a battle's (or a party's) move effects ahead: every file each move can use, borrowed ones too, and the hit sparks
function mfxWantMv(ids) {
  if (!mfxOn()) return; const want = function (L) { if (L) L.forEach(function (a) { if (mfxI[a[0]] === undefined && mfxQ.indexOf(a[0]) < 0) mfxQ.push(a[0]); }); };
  want([MFX_HN, MFX_HS]);
  ids.forEach(function (i) { const m = MOVES[i]; if (!m) return; const M = MFX[m.n] || {}; for (const r in M) want(M[r]); const f = MFX_FAM[m.k];
    if (f === 's') want(mfxTravel(m)); else if (f === 'b') { const B = mfxBeamArt(m); want(B && B[1]); } else if (f === 'c') want(mfxSpray(m)); else if (f === 'n') want(mfxArea(m)); });
  mfxPump();
}
const MFX_HN = [0, 3, -1, -1, -1, false], MFX_HS = [1, 3, -1, -1, -1, false]; // PMD's hit sparks: neutral and super effective
const MFX_SELF = { heal: 1, guard: 1, haste: 1, power: 1 };
// the effects playing: { a (its MFX entry), F (its file), im, x, y, ang, t0, fol (a body it follows), oy, vx, vy (drift), col (a column), u (behind bodies) }
const dfx = [], dfxGap = new Map(), DFX_S = 1.3; let dfxK = {}, dfxBM = 0, dfxV = null; // dfxV: the Royale's stacked view turned { up: stands a drawing upright at a world point, a: the turn, h: body height } // DFX_S: world px per effect pixel, the scale the Pokemon sprites are drawn at, so effects sit with them as in PMD
function dfxT() { const g = game(); return g ? g.clock() : 0; }
function dfxStop() { dfx.length = 0; dfxGap.clear(); dfxK = {}; }
function dfxAdd(a, x, y, ang, o) { // play one effect; o: delay, fol, oy, vx, vy, col, life. False until its file is in
  const F = MFX_F[a[0]], im = F && mfxImg(a[0]); if (!im) return false; if (dfx.length >= 220) return true; o = o || {};
  const sp = dfxSpan(a, F), n = sp[1] * Math.max(1, a[1]), L = o.life || (n >= 10 ? n : sp[1] === 1 ? 24 : n * Math.ceil(10 / n)); // (a still is held for 24 frames, and a flicker of a few frames loops for 10 at least, as PMD holds them)
  dfx.push({ a: a, F: F, im: im, x: x, y: y + (o.oy || 0), ang: ang || 0, t0: dfxT() + (o.delay || 0), L: L, fol: o.fol || null, oy: o.oy || 0, vx: o.vx || 0, vy: o.vy || 0, col: o.col || 0, u: a[5] }); return true;
}
function dfxPlay(L, x, y, ang, o) { let ok = false; if (L) for (let i = 0; i < L.length; i++) ok = dfxAdd(L[i], x, y, ang, o) || ok; return ok; }
function dfxSpan(a, F) { const n = F.b ? F.v[0] : F.v[3], s = a[2] >= 0 ? Math.min(a[2], n - 1) : 0, e = a[3] >= 0 ? Math.min(a[3], n - 1) : n - 1; return [s, Math.max(1, e - s + 1)]; } // [first frame, how many]
function dfxDir(a) { return ((Math.round((a - 1.5708) / 0.7854) % 8) + 8) % 8; } // an angle as PMD's eight facings: 0 down, then round clockwise on screen (1 down-left ... 6 right, 7 down-right)
// Draw the effects behind bodies (under) or in front onto g (the screen, in world units), each on its frame; ones that have finished go.
// Returns whether any drew.
function dfxDraw(g, under) {
  if (!dfx.length) return false; const T = dfxT(), sm = g.imageSmoothingEnabled; let j = 0, n = 0; g.imageSmoothingEnabled = false;
  for (let i = 0; i < dfx.length; i++) { const E = dfx[i]; let keep = true;
    if (!!E.u === under) { const age = T - E.t0;
      if (age >= 0) { const sp = dfxSpan(E.a, E.F), fr = Math.floor(age / Math.max(1, E.a[1])) % sp[1];
        if (age >= E.L) keep = false;
        else { if (E.fol) { const p = E.fol(); if (p) { E.x = p.x; E.y = p.y + E.oy; } else E.fol = null; }
          const x = E.x + E.vx * age, y = E.y + E.vy * age; n++;
          if (E.col) dfxColBlit(g, E.F, E.im, sp[0] + fr, x, y); else dfxBlit(g, E.F, E.im, sp[0] + fr, x, y, E.ang, E.a[4]); } } }
    if (keep) dfx[j++] = E; }
  dfx.length = j; g.imageSmoothingEnabled = sm; return n > 0;
}
// One frame of a particle strip at (x, y), turned or picked for angle ang as its sheet says (d: a facing the effect keeps whatever the angle).
function dfxBlit(g, F, im, fr, x, y, ang, d) {
  const v = F.v, fw = v[0], fh = v[1], dt = v[2]; if (d >= 0) ang = 1.5708 + d * 0.7854; else if (dfxV) ang += dfxV.a; const q = dfxDir(ang); let row = 0, rot = 0, mir = false; // (turned: aimed as it looks on screen)
  if (dt === 1) rot = ang - 1.5708; // drawn pointing down, turned to point anywhere
  else if (dt === 2) { row = q & 1; rot = ang - 1.5708 - row * 0.7854; } // down and down-left, turned
  else if (dt === 3) { row = q <= 4 ? q : 8 - q; mir = q > 4; } // five facings, the right-hand ones mirrored
  else if (dt === 4) row = q; // all eight drawn
  else if (dt === 5) mir = q > 4; // one, mirrored to face right
  const W = fw * DFX_S, H = fh * DFX_S, V = dfxV;
  if (!rot && !mir && !V) { g.drawImage(im, fr * fw, row * fh, fw, fh, x - W / 2, y - H / 2, W, H); return; }
  g.save(); if (V) V.up(x, y, V.h); g.translate(x, y); if (rot) g.rotate(rot); if (mir) g.scale(-1, 1); g.drawImage(im, fr * fw, row * fh, fw, fh, -W / 2, -H / 2, W, H); g.restore();
}
// A beam sheet holds a head, a body and a tail, frame i of each at x = i * its width, in three rows. The tail sits at the user, the
// body runs (stretched if it is one pixel long, repeated if not) to the head at the far end.
function dfxBeamBlit(g, F, im, fr, x1, y1, x2, y2) {
  const v = F.v, hw = v[1], hh = v[2], bw = v[3], bh = v[4], tw = v[5], th = v[6], z = dfxBM && bw * DFX_S > dfxBM ? dfxBM / bw : DFX_S, L = Math.hypot(x2 - x1, y2 - y1) / z; // (since 1.125.0) dfxBM: how wide the beam really hits, in the Royale; wider art is drawn that wide
  g.save(); g.translate(x1, y1); g.rotate(Math.atan2(y2 - y1, x2 - x1) - 1.5708); g.scale(z, z);
  if (bh <= 1) g.drawImage(im, fr * bw, hh, bw, 1, -bw / 2, 0, bw, L);
  else for (let yy = 0; yy < L; yy += bh) { const h = Math.min(bh, Math.ceil(L - yy)); g.drawImage(im, fr * bw, hh, bw, h, -bw / 2, yy, bw, h); }
  if (tw > 1) g.drawImage(im, fr * tw, hh + bh, tw, th, -tw / 2, -th / 2, tw, th);
  if (hw > 1) g.drawImage(im, fr * hw, 0, hw, hh, -hw / 2, L - hh / 2, hw, hh);
  g.restore();
}
// the same sheet as a bolt or pillar from the sky: the head where it lands at (x, y), the body standing up from it
function dfxColBlit(g, F, im, fr, x, y) {
  const v = F.v, hw = v[1], hh = v[2], bw = v[3], bh = v[4], H = Math.max(bh, 128), top = hh > 1 ? -hh / 2 : 0;
  g.save(); if (dfxV) dfxV.up(x, y, dfxV.h); g.translate(x, y); g.scale(DFX_S, DFX_S); // (a bolt from the sky stands straight up on a turned view)
  if (bh <= 1) g.drawImage(im, fr * bw, hh, bw, 1, -bw / 2, top - H, bw, H);
  else for (let yy = 0; yy < H; yy += bh) { const h = Math.min(bh, H - yy); g.drawImage(im, fr * bw, hh + bh - h, bw, h, -bw / 2, top - yy - h, bw, h); }
  if (hw > 1) g.drawImage(im, fr * hw, 0, hw, hh, -hw / 2, -hh / 2, hw, hh);
  g.restore();
}
// --- where the game hands its moves over (each returns false to leave the drawn effect in place) ---
// a move is used by the Pokémon at (x, y) (fol: its body to follow, oy: up from its feet), aimed along ang: its own effects, and a move
// used on itself shows its hit effect on it too. A close blow's swing plays with each blow (dfxSlash).
function dfxCast(mv, x, y, ang, fol, oy, d) {
  if (!mfxOn() || !mv || !mv.n || pfxX(d)) return false; const M = MFX[mv.n]; if (!M) return false; let ok = false; const o = { fol: fol, oy: oy };
  if (M.c && mv.k !== 'melee' && mv.k !== 'flurry' && mv.k !== 'rage' && mv.k !== 'zone') ok = dfxPlay(M.c, x, y, ang, o); // (since 1.122.0 nor a rampage's or a patch's: each blow of the one, and the ground of the other, plays it)
  if (MFX_SELF[mv.k] && M.h) ok = dfxPlay(M.h, x, y, ang, o) || ok;
  return ok;
}
// a blow lands on a body at (x, y), struck along ang: PMD's hit spark and the move's hit effect (a bolt from the sky comes down on it).
// key, gap: one target ticked by a beam shows it every gap frames. mv may be null (a basic attack: the spark alone)
function dfxHit(mv, x, y, ang, sup, key, gap) {
  if (!mfxOn()) return false;
  if (key && gap) { const T = dfxT(); if (dfxGap.get(key) > T) return !!mfxI[0]; dfxGap.set(key, T + gap); }
  let ok = dfxAdd(sup ? MFX_HS : MFX_HN, x, y, 0); const M = mv && mv.n && MFX[mv.n];
  if (M) { if (M.h) ok = dfxPlay(M.h, x, y, ang) || ok; if (M.z && dfxPlay(M.z, x, y, 0, { col: 1 })) { ok = true; dfxK['z' + mv.n] = dfxT(); } if (M.x && (mv.k === 'melee' || mv.k === 'flurry' || mv.k === 'dash') && !gap) ok = dfxPlay(M.x, x, y, ang) || ok;
    if (M.x && mv.k === 'beam') { const T = dfxT(), lx = dfxK['x' + mv.n]; if (!(lx <= T && T - lx < 40) && dfxPlay(M.x, x, y, ang)) { ok = true; dfxK['x' + mv.n] = T; } } } // (a beam's blast, once as it strikes)
  return ok;
}
// a shot ends at (e.x, e.y): what the move sets off, if anything; where it struck nobody, its hit effect or PMD's spark (a wall, a rock).
// In the Battle Royale (br) a blow that lands shows through brHit; ar: one of an area move's many, whose blast already went off
function dfxImpact(e) {
  if (!mfxOn() || pfxX(e.d)) return false; const mv = e.mn && MBYN[e.mn], M = mv && MFX[mv.n], a = Math.atan2(e.vy || 0, e.vx || 0), struck = e.br ? !e.wall : !!e.hit;
  if (!mv) return struck && !!mfxI[0];
  let ok = false; if (M && M.x && !e.ar) ok = dfxPlay(M.x, e.x, e.y, a);
  if (M && M.h && struck && mv.k === 'hex' && e.br) ok = dfxPlay(M.h, e.x, e.y, a) || ok; // (a status shot: no blow lands)
  if (!struck && !ok) ok = dfxPlay(M && M.h, e.x, e.y, a) || dfxAdd(MFX_HN, e.x, e.y, 0);
  return ok || (struck && !!mfxI[0]);
}
// a blast at (e.x, e.y) of reach e.r: a bolt from the sky and what goes off at its heart, and its area filled, nearest first (the ring
// that shows its reach stays)
function dfxNova(e) {
  if (!mfxOn() || !e.mn || pfxX(e.d)) return false; const mv = MBYN[e.mn]; if (!mv) return false; const M = MFX[mv.n] || {}, R = e.r || 60, x = e.x, y = e.y - 10; let ok = false;
  if (M.z) ok = dfxPlay(M.z, x, y, 0, { col: 1 });
  if (M.x) ok = dfxPlay(M.x, x, y, 1.5708) || ok;
  const A = mfxArea(mv); if (A) ok = dfxScatter(A, x, y, R) || ok;
  if (!ok && M.k) ok = dfxPlay(M.k, x, y, 1.5708);
  if (ok) { vfx.push({ k: 'shock', x: e.x, y: e.y, r: R, life: 14, max: 14, c: TLT[e.ty], rgb: TRGB[e.ty] }); light(e.x, e.y, R * 1.4, TRGB[e.ty], 0.4); }
  return ok;
}
function dfxScatter(L, x, y, R) { // an area effect over a blast: as many as it takes to cover it, the far ones a beat later
  const W = (MFX_F[L[0][0]].b ? 32 : MFX_F[L[0][0]].v[0]) * DFX_S, n = clamp(Math.round(5.7 * R * R / (W * W)), 1, 12); let ok = false;
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.2832, q = i ? Math.sqrt((i - 0.5 + Math.random()) / n) : 0; ok = dfxPlay(L, x + Math.cos(a) * R * q * 0.85, y + Math.sin(a) * R * q * 0.58, a, { delay: Math.floor(q * 8) }) || ok; }
  return ok;
}
// a cone breathed from (e.x, e.y) along e.a, e.r long and e.h wide each side: its effects pour out over it
function dfxSpray(e) {
  if (!mfxOn() || !e.mn || pfxX(e.d)) return false; const mv = MBYN[e.mn]; if (!mv) return false; const L = mfxSpray(mv); if (!L) return false; const n = clamp(Math.round(e.r / 15), 7, 18), dr = e.r / 70; let ok = false;
  for (let i = 0; i < n; i++) { const a = e.a + (Math.random() * 2 - 1) * e.h * 0.85, q = (i + Math.random()) / n, d0 = 14 + q * (e.r - 30); ok = dfxPlay(L, e.x + Math.cos(a) * d0, e.y - 12 + Math.sin(a) * d0 * 0.8, a, { delay: Math.floor(q * 12), vx: Math.cos(a) * dr, vy: Math.sin(a) * dr * 0.8 }) || ok; }
  if (ok) light(e.x + Math.cos(e.a) * e.r * 0.5, e.y + Math.sin(e.a) * e.r * 0.5, e.r * 0.9, TRGB[mv.t], 0.4);
  return ok;
}
// a shot in flight, at the clock t: its travelling effect, looping, turned along its way, leaving its stream behind it
function dfxShot(p, t) {
  if (!mfxOn() || !p.mv.n || p.mv.basic) return false; const L = mfxTravel(p.mv); if (!L || !mfxImg(L[0][0])) return false; const ang = Math.atan2(p.vy, p.vx), sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  for (let i = 0; i < L.length; i++) { const a = L[i], F = MFX_F[a[0]], im = mfxImg(a[0]); if (!im || F.b) continue; const sp = dfxSpan(a, F); dfxBlit(ctx, F, im, sp[0] + Math.floor(t / Math.max(1, a[1])) % sp[1], p.x, p.y, ang, a[4]); }
  ctx.imageSmoothingEnabled = sm;
  const M = MFX[p.mv.n]; if (M && M.s && M.s !== L && !still() && Math.floor(t / 5) !== p.dfxS) { p.dfxS = Math.floor(t / 5); dfxPlay(M.s, p.x, p.y, ang); }
  return true;
}
// a beam from (x1, y1) to (x2, y2), w wide, at the clock t (key names it): PMD's beam sheet, or its effects streaming from the mouth
// to arrive at the far end as they finish
function dfxBeam(mv, x1, y1, x2, y2, w, t, key) {
  if (!mfxOn() || !mv || !mv.n) return false; const R = mfxBeamArt(mv); if (!R) return false; const L = R[1], a0 = L[0], F = MFX_F[a0[0]], im = mfxImg(a0[0]); if (!im) return false; const ang = Math.atan2(y2 - y1, x2 - x1);
  if (R[0] === 1) { const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; dfxBeamBlit(ctx, F, im, Math.floor(t / Math.max(1, a0[1])) % F.v[0], x1, y1, x2, y2); ctx.imageSmoothingEnabled = sm; return true; }
  if (R[0] === 2) { const lz = dfxK['z' + mv.n], lt = dfxK[key]; if (!still() && !(lz <= t && t - lz < 16) && (lt === undefined || t - lt >= 16 || t < lt)) { dfxK[key] = t; dfxPlay(L, x2, y2, 0, { col: 1 }); } light(x2, y2 + 12, 90, TRGB[mv.t], 0.35); return true; } // (where it reaches, while it strikes nobody)
  if (!still() && dfxK[key] !== t && tkN(2)) { dfxK[key] = t; const len = Math.hypot(x2 - x1, y2 - y1), n = dfxSpan(a0, F)[1] * Math.max(1, a0[1]), life = n >= 10 ? Math.min(n, 30) : Math.round(clamp(len / 12, 10, 24)), sp = len / life, o = (Math.random() - 0.5) * w * 0.6;
    dfxPlay(L, x1 - Math.sin(ang) * o, y1 + Math.cos(ang) * o, ang, { vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: life }); } // (its pieces fly the beam's length in at most 24 frames: a still one is carried along, as PMD throws it)
  return true;
}
// a close blow (a slash in S.fx or B.fx): the move's strike where it lands, or its swing on the user
function dfxSlash(f) {
  if (!mfxOn() || !f.n || pfxX(f.d)) return false; const mv = MBYN[f.n], M = mv && MFX[mv.n]; if (!M) return false;
  if (M.k) return dfxPlay(M.k, f.x + Math.cos(f.a) * f.r * 0.7, f.y + Math.sin(f.a) * f.r * 0.6, f.a);
  return !!M.c && dfxPlay(M.c, f.x, f.y, f.a);
}
