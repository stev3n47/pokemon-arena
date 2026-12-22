'use strict';
// Battle: move animations of the Essentials Gen 9 pack (MOVE ART: CLASSIC).

// ----- Essentials move animations -----
// A small player for the Pokemon Essentials v22 animation format (PBS/Animations/*.txt): keyframed particles focused on the
// user, the target or the line between them, plus emitters. It plays them in the arena's top-down space: offsets are
// mirrored when the target is to the left, and anything drawn along the user-to-target line is turned to the real line.
const ESS_F = {"Vine Whip":"Grass/Vine Whip","Razor Leaf":"Grass/Razor Leaf","Ember":"Fire/Ember","Flamethrower":"Fire/Flamethrower","Water Gun":"Water/Water Gun","Bite":"Dark/Bite","Bug Bite":"Bug/Bug Bite","Tackle":"Normal/Tackle","Harden":"Normal/Harden","Bug Buzz":"Bug/Bug Buzz","Roost":"Flying/Roost","Double Kick":"Fighting/Double Kick","Thunder Wave":"Electric/Thunder Wave","Surf":"Water/Surf","Dazzling Gleam":"Fairy/Dazzling Gleam","Shadow Ball":"Ghost/Shadow Ball","Dark Pulse":"Dark/Dark Pulse","Hypnosis":"Psychic/Hypnosis","Quick Attack":"Normal/Quick Attack","Wing Attack":"Flying/Wing Attack","Venoshock":"Poison/Venoshock","Leech Life":"Bug/Leech Life","Psybeam":"Psychic/Psybeam","Zen Headbutt":"Psychic/Zen Headbutt","Bulk Up":"Fighting/Bulk Up","Acid Armor":"Poison/Acid Armor","Rock Slide":"Rock/Rock Slide","Rock Polish":"Rock/Rock Polish","Headbutt":"Normal/Headbutt","Slack Off":"Normal/Slack Off","Swift":"Normal/Swift","Ice Beam":"Ice/Ice Beam","Pound":"Normal/Pound","Sludge":"Poison/Sludge","Icy Wind":"Ice/Icy Wind","Crabhammer":"Water/Crabhammer","Charge":"Electric/Charge","Thunder Shock":"Electric/Thunder Shock","Knock Off":"Dark/Knock Off","Dragon Dance":"Dragon/Dragon Dance","Waterfall":"Water/Waterfall","Thunder Punch":"Electric/Thunder Punch","Fire Punch":"Fire/Fire Punch","Pounce":"Bug/Pounce","Work Up":"Normal/Work Up","Calm Mind":"Psychic/Calm Mind","Muddy Water":"Water/Muddy Water","Air Cutter":"Flying/Air Cutter","Dragon Claw":"Dragon/Dragon Claw","Defense Curl":"Normal/Defense Curl","Fury Swipes":"Normal/Fury Swipes","Confusion":"Psychic/Confusion","Fairy Wind":"Fairy/Fairy Wind","Peck":"Flying/Peck","Iron Defense":"Steel/Iron Defense","Astonish":"Ghost/Astonish","Pin Missile":"Bug/Pin Missile","Hone Claws":"Dark/Hone Claws","Power Gem":"Rock/Power Gem","Iron Head":"Steel/Iron Head","Aura Sphere":"Fighting/Aura Sphere","Protect":"Normal/Protect","Growth":"Normal/Growth","Bubble":"Water/Bubble","Tail Glow":"Bug/Tail Glow","Struggle Bug":"Bug/Struggle Bug","Gust":"Flying/Gust","Strength":"Normal/Strength","Mirror Shot":"Steel/Mirror Shot","Ice Punch":"Ice/Ice Punch","Quiver Dance":"Bug/Quiver Dance","Scratch":"Normal/Scratch","Crush Claw":"Normal/Crush Claw","Moonlight":"Fairy/Moonlight","Incinerate":"Fire/Incinerate"};
const ESS = {}, essOn = [];
const ESS_K = 0.42; // Essentials battlers are about two and a half times the size of ours
function essGfx(g) { return ESS_BASE + 'Graphics/Battle%20animations/' + g.split('/').map(encodeURIComponent).join('/') + '.png'; }
// Moves the pack has no animation for borrow the closest one it has: [animation, hue turn in degrees, tint RRGGBBAA, size, 'T' to play it on the target]
const ESS_A = {"Crunch":["Dark/Bite",0,"302040D8",1.25],"Fire Fang":["Dark/Bite",0,"FF6018A0"],"Ice Fang":["Dark/Bite",0,"70D8FFA0"],"Poison Fang":["Dark/Bite",0,"A040C0A0"],"Psychic Fangs":["Dark/Bite",0,"FF58B0A0"],"Hyper Fang":["Dark/Bite",0,"",1.2],"Jaw Lock":["Dark/Bite",0,"302040D8",1.2],"Shadow Punch":["Fighting/Mach Punch",0,"6040A0B0"],"Bullet Punch":["Fighting/Mach Punch",0,"C8D0E0D0"],"Drain Punch":["Fighting/Mach Punch",0,"58C850A0"],"Dizzy Punch":["Fighting/Mach Punch"],"Dynamic Punch":["Fighting/Mach Punch",0,"",1.35],"Sky Uppercut":["Fighting/Mach Punch",0,"",1.15],"Close Combat":["Fighting/Mach Punch",0,"",1.25],"Meteor Mash":["Fighting/Mach Punch",0,"90A8FFA0",1.2],"Plasma Fists":["Electric/Thunder Punch",0,"",1.2],"Payback":["Fighting/Mach Punch",0,"302040D8"],"Lash Out":["Fighting/Mach Punch",0,"302040D8",1.15],"Ice Hammer":["Ice/Ice Punch",0,"",1.35],"Supercell Slam":["Electric/Thunder Punch",0,"",1.3],"Brick Break":["Fighting/Karate Chop",0,"",1.2],"Cross Chop":["Fighting/Karate Chop",0,"",1.35],"Hammer Arm":["Fighting/Karate Chop",0,"",1.35],"Dual Chop":["Fighting/Karate Chop",0,"6048E0A0"],"Arm Thrust":["Normal/Double Slap"],"Force Palm":["Normal/Double Slap",0,"",1.2],"Wake-Up Slap":["Normal/Double Slap"],"Tail Slap":["Normal/Double Slap"],"Upper Hand":["Normal/Fake Out"],"Feint":["Normal/Fake Out"],"High Jump Kick":["Fighting/Double Kick",0,"",1.35],"Jump Kick":["Fighting/Double Kick",0,"",1.2],"Axe Kick":["Fighting/Double Kick",0,"",1.3],"Mega Kick":["Fighting/Double Kick",0,"",1.35],"Stomp":["Fighting/Double Kick"],"X-Scissor":["Bug/Fury Cutter",65,"",1.25],"Night Slash":["Bug/Fury Cutter",0,"302040D8",1.2],"Slash":["Bug/Fury Cutter",0,"EEF2FFE0",1.15],"Leaf Blade":["Bug/Fury Cutter",65,"",1.3],"Psycho Cut":["Bug/Fury Cutter",-95,"",1.15],"Psyblade":["Bug/Fury Cutter",-95,"",1.3],"Cross Poison":["Bug/Fury Cutter",0,"A040D0D0",1.2],"Aqua Cutter":["Bug/Fury Cutter",155,"",1.15],"Razor Shell":["Bug/Fury Cutter",155,"",1.2],"Smart Strike":["Bug/Fury Cutter",0,"C8D0E0D0",1.15],"Aerial Ace":["Bug/Fury Cutter",0,"EEF2FFE0"],"Kowtow Cleave":["Bug/Fury Cutter",0,"302040D8",1.3],"False Surrender":["Bug/Fury Cutter",0,"302040D8",1.2],"Solar Blade":["Bug/Fury Cutter",0,"",1.45],"Shadow Claw":["Normal/Scratch",0,"6040A0B0",1.2],"Metal Claw":["Normal/Scratch",0,"C8D0E0D0"],"Breaking Swipe":["Dragon/Dragon Claw"],"Air Slash":["Flying/Air Cutter"],"Poison Jab":["Poison/Poison Sting",0,"",1.2],"Take Down":["Normal/Tackle",0,"",1.15],"Double-Edge":["Normal/Tackle",0,"",1.3],"Body Slam":["Normal/Tackle",0,"",1.3],"Giga Impact":["Normal/Tackle",0,"",1.5],"Thrash":["Normal/Tackle",0,"",1.2],"Facade":["Normal/Tackle"],"Retaliate":["Normal/Tackle"],"Chip Away":["Normal/Tackle"],"Headlong Rush":["Normal/Tackle",0,"A08858A0",1.3],"Rock Climb":["Normal/Tackle",0,"",1.2],"Multi-Attack":["Normal/Tackle",0,"",1.3],"Brave Bird":["Normal/Tackle",0,"",1.35],"Flare Blitz":["Normal/Tackle",0,"FF6018A0",1.35],"Wild Charge":["Normal/Tackle",0,"FFD830A0",1.2],"Volt Tackle":["Normal/Tackle",0,"FFD830A0",1.35],"Wave Crash":["Normal/Tackle",0,"3888F0A0",1.35],"Head Smash":["Normal/Headbutt",0,"A08858A0",1.4],"Skull Bash":["Normal/Headbutt",0,"",1.3],"Slam":["Normal/Pound",0,"",1.3],"Rock Tomb":["Rock/Rock Throw",0,"",1.2],"Smack Down":["Rock/Rock Throw"],"Rock Blast":["Rock/Rock Throw"],"Rock Wrecker":["Rock/Rock Throw",0,"",1.6],"Stone Edge":["Rock/Rock Throw",0,"",1.35],"Mud Shot":["Ground/Mud-Slap"],"Mud Bomb":["Ground/Mud-Slap",0,"",1.25],"Scorching Sands":["Ground/Mud-Slap",0,"E0A050A0"],"Dragon Breath":["Dragon/Dragon Rage"],"Dragon Pulse":["Dragon/Dragon Rage",0,"",1.25],"Hyper Voice":["Normal/Growl",0,"",1.3],"Boomburst":["Normal/Growl",0,"",1.6],"Uproar":["Normal/Growl",0,"",1.2],"Round":["Normal/Growl"],"Echoed Voice":["Normal/Growl"],"Snarl":["Normal/Growl",0,"302040D8"],"Disarming Voice":["Normal/Growl",0,"FF88C8A0"],"Alluring Voice":["Normal/Growl",0,"FF88C8A0"],"Psychic Noise":["Normal/Growl",0,"FF58B0A0"],"Howl":["Normal/Growl"],"Sing":["Normal/Growl",0,"FF88C8A0"],"Grass Whistle":["Normal/Growl",0,"58C850A0"],"Glare":["Normal/Leer",0,"FFD830A0"],"Lovely Kiss":["Normal/Attract"],"Draining Kiss":["Normal/Attract"],"Toxic":["Common/Poison",0,"",1,"T"],"Poison Gas":["Common/Poison",0,"",1,"T"],"Poison Powder":["Common/Poison",0,"",1,"T"],"Stun Spore":["Common/Paralysis",0,"",1,"T"],"Sleep Powder":["Common/Sleep",0,"",1,"T"],"Spore":["Common/Sleep",0,"",1,"T"],"Dark Void":["Common/Sleep",0,"302040D8",1,"T"],"Will-O-Wisp":["Ghost/Grudge",0,"",1,"T"],"Recover":["Common/HealthUp"],"Milk Drink":["Common/HealthUp"],"Wish":["Common/HealthUp"],"Rest":["Common/Sleep"],"Synthesis":["Fairy/Moonlight",0,"58C850A0"],"Morning Sun":["Fairy/Moonlight",0,"FFC040A0"],"Detect":["Normal/Protect"],"Light Screen":["Normal/Protect",0,"FFC040A0"],"Reflect":["Normal/Protect",0,"FF88C8A0"],"Withdraw":["Normal/Harden"],"Agility":["Rock/Rock Polish"],"Autotomize":["Rock/Rock Polish"],"Meditate":["Psychic/Calm Mind"],"Nasty Plot":["Psychic/Calm Mind",0,"302040D8"],"Sharpen":["Normal/Harden"],"Swords Dance":["Dark/Hone Claws",0,"C8D0E0D0"],"Bubble Beam":["Water/Bubble",0,"",1.2],"Water Pulse":["Water/Water Gun"],"Brine":["Water/Water Gun"],"Scald":["Water/Water Gun",0,"FF906060"],"Hydro Pump":["Water/Water Gun",0,"",1.4],"Hydro Cannon":["Water/Water Gun",0,"",1.6],"Water Shuriken":["Normal/Swift",0,"3888F0A0"],"Liquidation":["Water/Crabhammer",0,"",1.15],"Aqua Tail":["Water/Waterfall"],"Aqua Jet":["Water/Waterfall"],"Whirlpool":["Water/Aqua Ring",0,"",1,"T"],"Thunderbolt":["Electric/Thunder Shock",0,"",1.3],"Thunder":["Electric/Thunder Shock",0,"",1.6],"Charge Beam":["Electric/Thunder Shock"],"Spark":["Electric/Thunder Shock"],"Zing Zap":["Electric/Thunder Shock",0,"",1.2],"Zap Cannon":["Electric/Thunder Shock",0,"",1.5],"Volt Switch":["Electric/Thunder Shock"],"Discharge":["Electric/Thunder Shock",0,"",1.3],"Electroweb":["Electric/Thunder Wave"],"Fire Blast":["Fire/Flamethrower",0,"",1.3],"Inferno":["Fire/Flamethrower",0,"",1.3],"Overheat":["Fire/Flamethrower",0,"",1.4],"Blast Burn":["Fire/Flamethrower",0,"",1.5],"Sacred Fire":["Fire/Flamethrower",0,"FFC040A0",1.3],"Blue Flare":["Fire/Flamethrower",190,"",1.4],"Fusion Flare":["Fire/Ember",0,"",1.4],"Flame Burst":["Fire/Ember",0,"",1.2],"Mystical Fire":["Fire/Ember",-60,"",1.2],"Pyro Ball":["Fire/Ember",0,"",1.4],"Heat Wave":["Fire/Incinerate",0,"",1.2],"Lava Plume":["Fire/Incinerate",0,"",1.2],"Eruption":["Fire/Incinerate",0,"",1.5],"Flame Charge":["Fire/Ember"],"Flame Wheel":["Fire/Ember",0,"",1.15],"Magical Leaf":["Grass/Razor Leaf"],"Leafage":["Grass/Razor Leaf"],"Leaf Storm":["Grass/Razor Leaf",0,"",1.4],"Leaf Tornado":["Grass/Razor Leaf",0,"",1.15],"Petal Dance":["Grass/Razor Leaf",-120,"",1.3],"Petal Blizzard":["Grass/Razor Leaf",-120,"",1.3],"Energy Ball":["Ghost/Shadow Ball",0,"60D048C8"],"Giga Drain":["Bug/Leech Life",0,"58C850A0",1.2],"Mega Drain":["Bug/Leech Life",0,"58C850A0"],"Horn Leech":["Bug/Leech Life",0,"58C850A0"],"Power Whip":["Grass/Vine Whip",0,"",1.4],"Bullet Seed":["Bug/Pin Missile",0,"58C850A0"],"Blizzard":["Ice/Icy Wind",0,"",1.4],"Powder Snow":["Ice/Icy Wind"],"Frost Breath":["Ice/Icy Wind",0,"",1.15],"Glaciate":["Ice/Icy Wind",0,"",1.3],"Icicle Spear":["Bug/Pin Missile",0,"70D8FFA0"],"Psychic":["Psychic/Psybeam",0,"",1.2],"Extrasensory":["Psychic/Psybeam"],"Psystrike":["Psychic/Psybeam",0,"",1.35],"Expanding Force":["Psychic/Psybeam",0,"",1.2],"Psyshock":["Psychic/Psybeam"],"Night Daze":["Dark/Dark Pulse",0,"",1.2],"Foul Play":["Dark/Knock Off",0,"",1.2],"Thief":["Dark/Knock Off"],"Covet":["Dark/Knock Off"],"Pursuit":["Dark/Knock Off"],"Assurance":["Dark/Knock Off"],"Drill Peck":["Flying/Peck",0,"",1.25],"Pluck":["Flying/Peck"],"Fury Attack":["Flying/Peck"],"Hurricane":["Flying/Gust",0,"",1.5],"Twister":["Flying/Gust",0,"6048E0A0"],"Silver Wind":["Flying/Gust",0,"EEF2FFE0"],"Ominous Wind":["Flying/Gust",0,"6040A0B0"],"Sludge Bomb":["Poison/Sludge",0,"",1.3],"Gunk Shot":["Poison/Sludge",0,"",1.45],"Sludge Wave":["Poison/Sludge",0,"",1.35],"Acid":["Poison/Sludge"],"Clear Smog":["Poison/Sludge"],"Flash Cannon":["Steel/Mirror Shot"],"Steel Beam":["Steel/Mirror Shot",0,"",1.15],"Lunge":["Bug/Pounce",0,"",1.15],"Skitter Smack":["Bug/Pounce"],"Outrage":["Normal/Strength",0,"6048E0A0",1.4],"Superpower":["Normal/Strength",0,"",1.3],"Play Rough":["Flying/Fly Damaging",0,"FF88C8A0"],"Iron Tail":["Normal/Strength",0,"C8D0E0D0"],"Shadow Sneak":["Ghost/Shadow Claw"],"Hyper Drill":["Normal/Headbutt",0,"",1.3],"Raging Fury":["Normal/Strength",0,"FF6018A0",1.3],"Bolt Beak":["Flying/Peck",0,"FFD830A0",1.6],"Double Shock":["Normal/Strength",0,"FFD830A0",1.3],"Sunsteel Strike":["Normal/Strength",0,"FFC040A0",1.4],"Spin Out":["Normal/Strength",0,"C8D0E0D0"],"Megahorn":["Normal/Strength",0,"A0C030A0",1.4],"Dragon Rush":["Normal/Crush Claw",0,"6048E0A0",1.3],"V-create":["Normal/Strength",0,"FF6018A0",1.6],"Bolt Strike":["Normal/Strength",0,"FFD830A0",1.6],"Gigaton Hammer":["Normal/Strength",0,"C8D0E0D0",1.6],"Glaive Rush":["Normal/Crush Claw",0,"6048E0A0",1.5],"Dragon Ascent":["Normal/Strength",0,"6048E0A0",1.5],"Feint Attack":["Normal/Crush Claw",0,"302040D8"],"Vital Throw":["Normal/Strength"],"U-turn":["Flying/Acrobatics",0,"A0C030A0"],"Drill Run":["Fighting/Rock Smash"],"Rapid Spin":["Flying/Acrobatics"],"Horn Attack":["Normal/Headbutt"],"Acrobatics":["Flying/Acrobatics",0,"",1.3],"Dragon Tail":["Normal/Crush Claw",0,"6048E0A0"],"Rollout":["Fighting/Rock Smash"],"Ice Spinner":["Flying/Acrobatics",0,"70D8FFA0"],"Branch Poke":["Poison/Poison Sting",0,"58C850A0"],"Needle Arm":["Poison/Poison Sting",0,"58C850A0",1.2],"Clamp":["Dark/Bite",0,"3888F0A0"],"Steel Wing":["Flying/Acrobatics",0,"C8D0E0D0"],"Grassy Glide":["Normal/Strength",0,"58C850A0"],"Fire Lash":["Normal/Crush Claw",0,"FF6018A0"],"Double Hit":["Normal/Double Slap"],"Dual Wingbeat":["Flying/Acrobatics"],"Gear Grind":["Flying/Acrobatics",0,"C8D0E0D0"],"Double Iron Bash":["Fighting/Mach Punch",0,"C8D0E0D0",1.3],"Brutal Swing":["Normal/Crush Claw",0,"302040D8"],"Bulldoze":["Fighting/Rock Smash",0,"",1.3],"Earthquake":["Fighting/Rock Smash",0,"",1.5],"Mind Blown":["Normal/Strength",0,"FF6018A0",1.6],"Body Press":["Normal/Strength"],"Stomping Tantrum":["Fighting/Rock Smash"],"High Horsepower":["Fighting/Rock Smash",0,"",1.2],"Wood Hammer":["Normal/Strength",0,"58C850A0"],"Precipice Blades":["Rock/Rock Slide",0,"E06030A0",1.5],"Dig":["Fighting/Rock Smash"],"Dive":["Water/Crabhammer",0,"",1.2],"Phantom Force":["Normal/Crush Claw",0,"6040A0B0",1.2],"Shadow Force":["Normal/Crush Claw",0,"6040A0B0",1.5],"Fly":["Flying/Fly Damaging"],"Bounce":["Flying/Fly Damaging"],"Sky Drop":["Flying/Fly Damaging"],"Sky Attack":["Flying/Fly Damaging",0,"FFC040A0",1.3],"Seed Bomb":["Normal/Strength",0,"58C850A0",1.2],"Icicle Crash":["Rock/Rock Slide",0,"70D8FFA0"],"Ancient Power":["Rock/Rock Slide"],"Signal Beam":["Psychic/Psybeam",0,"A0C030A0"],"Tera Blast":["Fairy/Dazzling Gleam",0,"EEF2FFE0"],"Hidden Power":["Fairy/Dazzling Gleam",0,"EEF2FFE0"],"Tri Attack":["Fairy/Dazzling Gleam",0,"FFC040A0"],"Smog":["Ground/Sand Tomb",0,"A040C0A0"],"Ice Shard":["Rock/Rock Slide",0,"70D8FFA0",0.75],"Hex":["Ghost/Shadow Ball",0,"",0.85],"Secret Power":["Normal/Strength",0,"FF88C8A0"],"Fusion Bolt":["Electric/Thunder Punch",0,"",1.4],"Aura Wheel":["Electric/Thunder Punch",0,"",1.1],"Terrain Pulse":["Fairy/Dazzling Gleam",0,"58C850A0"],"Ivy Cudgel":["Normal/Strength",0,"58C850A0",1.3],"Barrage":["Rock/Rock Throw",0,"F0F0E0C0"],"Bone Rush":["Rock/Rock Throw",0,"F0E8D0D0"],"Bonemerang":["Rock/Rock Throw",0,"F0E8D0D0",1.3],"Scale Shot":["Dragon/Dragon Rage"],"Future Sight":["Psychic/Psybeam",0,"FF58B0A0",1.2],"Draco Meteor":["Rock/Rock Slide",0,"6048E0A0",1.4],"Focus Blast":["Normal/Strength",0,"FFC040A0",1.4],"Judgment":["Fairy/Dazzling Gleam",0,"FFC040A0",1.5],"Prismatic Laser":["Psychic/Psybeam",0,"",1.4],"Armor Cannon":["Fire/Flamethrower"],"Moonblast":["Fairy/Dazzling Gleam",0,"FF88C8A0",1.2],"Earth Power":["Fighting/Rock Smash",0,"",1.4],"Meteor Beam":["Rock/Rock Slide",0,"",1.5],"Doom Desire":["Fairy/Dazzling Gleam",0,"C8D0E0D0",1.5],"Psycho Boost":["Psychic/Psybeam",0,"FF58B0A0",1.5],"Origin Pulse":["Water/Crabhammer",0,"",1.6],"Aeroblast":["Flying/Air Cutter",0,"",1.6],"Roar of Time":["Psychic/Psybeam",0,"40A0F0A0",1.6],"Spacial Rend":["Normal/Crush Claw",0,"FF88C8A0",1.5],"Eternabeam":["Psychic/Psybeam",0,"C02050C0",1.6],"Frenzy Plant":["Normal/Strength",0,"58C850A0",1.6],"Razor Wind":["Flying/Air Cutter"],"Water Spout":["Water/Crabhammer",0,"",1.4],"Shell Trap":["Fire/Incinerate"],"Dragon Energy":["Dragon/Dragon Rage",0,"",1.5],"Tera Starstorm":["Fairy/Dazzling Gleam",0,"",1.4],"Springtide Storm":["Fairy/Fairy Wind",0,"FF88C8A0",1.5],"Focus Energy":["Normal/Work Up"],"Shell Smash":["Fighting/Rock Smash",0,"",1,"T"],"Tailwind":["Flying/Roost",0,"EEF2FFE0"],"Cosmic Power":["Normal/Defense Curl",0,"9060E0A0"],"Double Team":["Bug/Quiver Dance",0,"EEF2FFE0"]};
function essSrc(n) { const a = ESS_A[n]; return a ? { p: a[0], h: a[1] || 0, c: a[2] || '', z: a[3] || 1, sw: a[4] === 'T' } : ESS_F[n] ? { p: ESS_F[n], h: 0, c: '', z: 1, sw: false } : null; }
function essWant(dexes) { dexes.forEach(function (d) { (monOf(d) || { mv: [] }).mv.forEach(function (id) { const s = essSrc(MOVES[id].n); if (s && !ESS[s.p]) essLoad(s.p); }); }); }
function essLoad(n) { // n: the animation's path in the pack, e.g. Fire/Ember
  const e = ESS[n] = { an: null };
  getAsset(ESS_BASE + 'PBS/Animations/' + n.split('/').map(encodeURIComponent).join('/') + '.txt').then(function (r) { return r.text(); }).then(function (tx) {
    const an = essParse(tx); if (!an) return; an.parts.forEach(function (p) { if (p.gfx && !/^(USER|TARGET)/.test(p.gfx)) artImg(essGfx(p.gfx)); }); e.an = an;
  }, function (er) { if (!(er && er.missing)) setTimeout(function () { if (ESS[n] === e) delete ESS[n]; }, 20000); });
}
const ESS_EMIT = /^(Emitter|Emitting|Spawn|Emit|Radius)/;
function essParse(tx) {
  const L = tx.split(/\r?\n/); let an = null, cur = null, take = false;
  for (let i = 0; i < L.length; i++) {
    const l = L[i].replace(/^﻿/, '').trim(); if (!l || l.charAt(0) === '#') continue; let m;
    if ((m = l.match(/^\[(\w+),([^\]]*)\]$/))) { if (take) break; const parts = m[2].split(','); take = (m[1] === 'Move' || m[1] === 'Common') && (parts.length < 2 || +parts[1] === 0); if (take) an = { fps: 20, parts: [] }; cur = null; continue; }
    if (!take) continue;
    if ((m = l.match(/^<(.*)>$/))) { cur = { name: m[1], focus: 'Foreground', cmd: {}, gfx: '', emit: 'None' }; if (!/^Fist afterimage/.test(m[1])) an.parts.push(cur); continue; } // at our size the darkened fist trails read as grey boxes
    if (!(m = l.match(/^(\w+)\s*=\s*(.*)$/))) continue;
    const k = m[1], v = m[2];
    if (!cur) { if (k === 'FPS') an.fps = +v || 20; continue; }
    if ((m = k.match(/^(Set|Move)(\w+)$/))) { const a = v.split(','), p = m[2], val = function (s) { s = (s || '').trim(); return s === 'true' ? true : s === 'false' ? false : /^-?\d+(\.\d+)?$/.test(s) ? +s : s; };
      const v2 = /^Color/.test(p) ? function (s) { return (s || '').trim(); } : val; // colours stay text: 00000080 is not a number
      const c = m[1] === 'Set' ? [+a[0], 0, v2(a[1])] : [+a[0], +a[1], v2(a[2]), (a[3] || 'Linear').trim()]; (cur.cmd[p] = cur.cmd[p] || []).push(c); continue; }
    if (k === 'Focus') cur.focus = v; else if (k === 'Graphic') cur.gfx = v; else if (k === 'Emitter') cur.emit = v; else if (k === 'EmitterRate') cur.rate = +v; else if (k === 'EmitterIntensity') cur.inten = +v;
    else if (k === 'SecondLayer') cur.l2 = v === 'true'; else if (k === 'PolarCoordinates') cur.polar = v === 'true'; else if (k === 'EmitterPositionPolarCoordinates') cur.epolar = v === 'true'; else if (k === 'EmitterSpawnPolarCoordinates') cur.spolar = v === 'true';
    else if (k === 'InitialAngle') cur.ia = v; else if (k === 'RandomAngleRange') cur.rar = +v; else if (k === 'RandomInvertAngle') cur.ria = v === 'true'; else if (k === 'RandomInvertFlip') cur.rif = v === 'true'; else if (k === 'RandomFrameMax') cur.rfm = +v;
  }
  if (!an) return null;
  let end = 0, hit = 1e9;
  an.parts.forEach(function (p) {
    for (const k in p.cmd) p.cmd[k].sort(function (a, b) { return a[0] - b[0]; });
    let first = 1e9, last = 0, pf = 1e9, pl = 0;
    for (const k in p.cmd) p.cmd[k].forEach(function (c) { first = Math.min(first, c[0]); last = Math.max(last, c[0] + c[1]); if (!ESS_EMIT.test(k)) { pf = Math.min(pf, c[0]); pl = Math.max(pl, c[0] + c[1]); } });
    p.first = first === 1e9 ? 0 : first; p.last = last; p.pOff = pf === 1e9 ? 0 : pf; p.pLen = Math.max(1, pl - p.pOff);
    p.isEmit = p.emit !== 'None'; if (p.isEmit) last += p.pLen;
    if (p.name !== 'User' && p.name !== 'Target' && p.name !== 'SE') end = Math.max(end, last);
    if ((p.name === 'Target' || /^Target/.test(p.focus)) && first < 1e9) hit = Math.min(hit, first);
  });
  an.end = end; an.hit = hit === 1e9 ? 0 : hit; return an;
}
function essEase(k, how) { return how === 'EaseIn' ? k * k : how === 'EaseOut' ? 1 - (1 - k) * (1 - k) : how === 'EaseBoth' ? (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) * (-2 * k + 2) / 2) : how === 'None' ? (k >= 1 ? 1 : 0) : k; }
function essMix(a, b, k) {
  if (typeof b === 'number') return (typeof a === 'number' ? a : 0) + (b - (typeof a === 'number' ? a : 0)) * k;
  if (typeof b === 'string' && /^[0-9A-Fa-f]{8}$/.test(b)) { const A = /^[0-9A-Fa-f]{8}$/.test(a) ? a : '00000000'; let s = ''; for (let i = 0; i < 8; i += 2) { const x = parseInt(A.substr(i, 2), 16), y = parseInt(b.substr(i, 2), 16); s += ('0' + Math.round(x + (y - x) * k).toString(16)).slice(-2); } return s; }
  return k >= 1 ? b : a;
}
function essV(p, k, f, def) { // value of property k at frame f
  const L = p.cmd[k]; let v = def; if (!L) return v;
  for (let i = 0; i < L.length; i++) { const c = L[i]; if (f < c[0]) break; if (c[1] === 0 || f >= c[0] + c[1]) v = c[2]; else { v = essMix(v, c[2], essEase((f - c[0]) / c[1], c[3])); break; } }
  return v;
}
function essPlay(mn, pi, fromHit) {
  const src = essSrc(mn), e = src && ESS[src.p]; if (!e || !e.an || !S) return; const an = e.an;
  for (let i = 0; i < essOn.length; i++) if (essOn[i].mn === mn && essOn[i].pi === pi) return; // still playing
  if (essOn.length >= 4) essOn.shift();
  const f0 = fromHit ? Math.max(0, an.hit - 2) : 0;
  essOn.push({ an: an, mn: mn, pi: pi, rc: src, t0: S.t - f0 * 60 / an.fps, kids: [], next: an.parts.map(function (p) { return p.isEmit ? -1 : 0; }),
    rnd: an.parts.map(function () { return { a: Math.random(), b: Math.random(), c: Math.random(), d: Math.random() }; }) });
}
// where a point of the animation lands in the arena; U and T are the user's and target's centres, Uf and Tf their feet
function essAt(fc, x, y, U, T, Uf, Tf, sx) {
  if (/Side/.test(fc)) return null; // a whole side of a side-view battlefield (Surf's walls of water): no top-down equivalent
  if (/AndTarget/.test(fc)) { const A = /^UserPosition/.test(fc) ? Uf : U, B = /TargetPosition$/.test(fc) ? Tf : T, dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1;
    const s = (x - y) / 400, q = (x + y) * 0.7071 * ESS_K; return { x: A.x + dx * s - dy / L * q * sx, y: A.y + dy * s + dx / L * q * sx, rot: Math.atan2(dy, dx * sx) + 0.7854 }; }
  const B = fc === 'User' ? U : fc === 'Target' ? T : fc === 'UserPosition' ? Uf : fc === 'TargetPosition' ? Tf : null;
  if (!B) return null; return { x: B.x + x * ESS_K * sx, y: B.y + y * ESS_K, rot: 0 };
}
const essTint = {}, essRc = {}; let essTintN = 0;
const essClr = new WeakMap();
function essClean(im) { // some graphics carry a near-invisible haze over the whole frame that shows as a square once scaled up: drop it, once per graphic
  if (!im) return null; let c = essClr.get(im); if (c) return c;
  c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  try { // and fade each frame's last few pixels, so a glow that reaches the frame's edge does not end in a straight line
    const W = c.width, H = c.height, fw = W > H * 2 ? H : W, fe = Math.max(2, fw * 0.12), he = Math.max(2, H * 0.12), d = g.getImageData(0, 0, W, H), a = d.data;
    for (let y = 0; y < H; y++) { const ky = Math.min(1, Math.min(y + 0.5, H - y - 0.5) / he);
      for (let x = 0; x < W; x++) { const i = (y * W + x) * 4 + 3; if (!a[i]) continue; if (a[i] <= 10) { a[i] = 0; continue; } const fx = x % fw, k = Math.min(ky, Math.min(1, Math.min(fx + 0.5, fw - fx - 0.5) / fe)); if (k < 1) a[i] = a[i] * k; } }
    g.putImageData(d, 0, 0); } catch (e) { c = im; }
  essClr.set(im, c); return c;
}
function essRecol(s, rc) { // a frame of a borrowed animation turned to the move's own colour, after the animation's own tint
  if (!rc || (!rc.h && !rc.c)) return s; const im = s.im;
  const key = (im.__id || (im.__id = ++essTintN)) + '|' + s.sx + '|' + rc.h + '|' + rc.c; let c = essRc[key];
  if (c) return { im: c, sx: 0, w: s.w, h: s.h };
  if (Object.keys(essRc).length > 600) for (const k in essRc) delete essRc[k];
  c = document.createElement('canvas'); c.width = s.w; c.height = s.h; const g = c.getContext('2d'); g.drawImage(im, s.sx, 0, s.w, s.h, 0, 0, s.w, s.h);
  if (rc.h) { const d = g.getImageData(0, 0, c.width, c.height), a = d.data, r = rc.h * Math.PI / 180, cs = Math.cos(r), sn = Math.sin(r);
    const m = [0.213 + cs * 0.787 - sn * 0.213, 0.715 - cs * 0.715 - sn * 0.715, 0.072 - cs * 0.072 + sn * 0.928, 0.213 - cs * 0.213 + sn * 0.143, 0.715 + cs * 0.285 + sn * 0.14, 0.072 - cs * 0.072 - sn * 0.283, 0.213 - cs * 0.213 - sn * 0.787, 0.715 - cs * 0.715 + sn * 0.715, 0.072 + cs * 0.928 + sn * 0.072];
    for (let i = 0; i < a.length; i += 4) { const R = a[i], G = a[i + 1], B = a[i + 2]; a[i] = m[0] * R + m[1] * G + m[2] * B; a[i + 1] = m[3] * R + m[4] * G + m[5] * B; a[i + 2] = m[6] * R + m[7] * G + m[8] * B; }
    g.putImageData(d, 0, 0); }
  if (rc.c) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(' + parseInt(rc.c.substr(0, 2), 16) + ',' + parseInt(rc.c.substr(2, 2), 16) + ',' + parseInt(rc.c.substr(4, 2), 16) + ',' + (parseInt(rc.c.substr(6, 2), 16) / 255) + ')'; g.fillRect(0, 0, c.width, c.height); }
  c.__id = ++essTintN; essRc[key] = c; return { im: c, sx: 0, w: s.w, h: s.h };
}
function essSprite(im, fr, col) { // one frame of a graphic, tinted the way RGSS's Sprite#color does
  const n = im.width > im.height * 2 ? Math.floor(im.width / im.height) : 1, fw = n > 1 ? im.height : im.width, f = ((Math.floor(fr) % n) + n) % n;
  const al = typeof col === 'string' ? parseInt(col.substr(6, 2), 16) : 0;
  if (!(al > 12)) return { im: im, sx: f * fw, w: fw, h: im.height };
  const key = im.width + 'x' + im.height + '|' + (im.__id || (im.__id = ++essTintN)) + '|' + f + '|' + col.replace(/(.)./g, '$1');
  let c = essTint[key];
  if (!c) { if (Object.keys(essTint).length > 600) for (const k in essTint) delete essTint[k];
    c = essTint[key] = document.createElement('canvas'); c.width = fw; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, f * fw, 0, fw, im.height, 0, 0, fw, im.height);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(' + parseInt(col.substr(0, 2), 16) + ',' + parseInt(col.substr(2, 2), 16) + ',' + parseInt(col.substr(4, 2), 16) + ',' + (al / 255) + ')'; g.fillRect(0, 0, fw, im.height); }
  return { im: c, sx: 0, w: fw, h: im.height };
}
function essDrawOne(p, R, f, lf, U, T, Uf, Tf, sx, em, rc) { // lf: frame within the particle's own commands
  if (!p.gfx || /^(USER|TARGET)/.test(p.gfx)) return;
  if (!(em ? true : f >= p.first) || !essV(p, 'Visible', lf, true)) return;
  let x, y; if (p.polar) { const r = essV(p, 'R', lf, 0), th = essV(p, 'Theta', lf, 0) * Math.PI / 180; x = r * Math.cos(th); y = -r * Math.sin(th); } else { x = essV(p, 'X', lf, 0); y = essV(p, 'Y', lf, 0); }
  let zx = essV(p, 'ZoomX', lf, 100) / 100, zy = essV(p, 'ZoomY', lf, 100) / 100, ang = essV(p, 'Angle', lf, 0), op = essV(p, 'Opacity', lf, 255) / 255, flip = !!essV(p, 'Flip', lf, false);
  if (em) { x = x * em.xm + em.x; y = y * em.ym + em.y; zx *= em.zx; zy *= em.zy; op *= em.om; ang += em.ang; }
  if (p.rar) ang += (R.a * 2 - 1) * p.rar; if (p.ria && R.b < 0.5) ang = -ang; if (p.rif && R.c < 0.5) flip = !flip;
  const fr = essV(p, 'Frame', lf, 0) + (p.rfm ? Math.floor(R.d * (p.rfm + 1)) : 0);
  const at = essAt(p.focus, x, y, U, T, Uf, Tf, sx);
  if (!at) { // a whole-screen wash: only plain white or black screens, kept faint
    if (!/^Screens\/(white|black)$/.test(p.gfx) || op <= 0) return; const col = essV(p, 'Color', lf, '00000000'), ca = parseInt(col.substr(6, 2), 16) / 255, base = /white/.test(p.gfx) ? 255 : 0;
    const ch = function (i) { return Math.round(base + (parseInt(col.substr(i, 2), 16) - base) * ca); };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.min(0.22, op * 0.22); ctx.fillStyle = 'rgb(' + ch(0) + ',' + ch(2) + ',' + ch(4) + ')'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); return;
  }
  if (/^Screens\//.test(p.gfx)) return; // full-screen side-view art (Surf's wall of water and the like) has no place in a top-down arena
  const im = essClean(artImg(essGfx(p.gfx))); if (!im || op <= 0.01) return; const z = rc ? rc.z : 1;
  const lay = function (dx, dy, kx, ky, da, o, col, frm, bl, fl) {
    const s = essRecol(essSprite(im, frm, col), rc), oy = /\[\s*bottom\s*\]$/i.test(p.gfx) ? s.h : s.h / 2;
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, o)); if (bl === 1) ctx.globalCompositeOperation = 'lighter';
    ctx.translate(at.x + dx * ESS_K * sx, at.y + dy * ESS_K); ctx.scale(sx, 1); ctx.rotate(at.rot - da * Math.PI / 180); ctx.scale(kx * ESS_K * z * (fl ? -1 : 1), ky * ESS_K * z);
    ctx.drawImage(s.im, s.sx, 0, s.w, s.h, -s.w / 2, -oy, s.w, s.h); ctx.restore();
  };
  lay(0, 0, zx, zy, ang, op, essV(p, 'Color', lf, '00000000'), fr, essV(p, 'Blending', lf, 0), flip);
  if (p.l2) lay(essV(p, 'X2', lf, 0), essV(p, 'Y2', lf, 0), zx * essV(p, 'ZoomX2', lf, 100) / 100, zy * essV(p, 'ZoomY2', lf, 100) / 100, ang + essV(p, 'Angle2', lf, 0), op + essV(p, 'Opacity2', lf, 0) / 255,
    essV(p, 'Color2', lf, '00000000'), essV(p, 'Frame2', lf, 0), essV(p, 'Blending2', lf, 0), !!essV(p, 'Flip2', lf, flip));
}
function essSpawn(o, p, i, tb) {
  const rr = function (v, r) { return r > 0 ? v + (Math.random() * 2 - 1) * r : v; }, V = function (k, d) { return essV(p, k, tb, d); };
  let ex = V('EmitterX', 0), ey = V('EmitterY', 0); if (p.epolar) { const r = V('EmitterR', 0), th = V('EmitterTheta', 0) * Math.PI / 180; ex = r * Math.cos(th); ey = -r * Math.sin(th); }
  let sx0, sy0; if (p.spolar) { const r = rr(V('SpawnR', 0), V('SpawnRRange', 0)), th = rr(V('SpawnTheta', 0), V('SpawnThetaRange', 0)) * Math.PI / 180; sx0 = r * Math.cos(th); sy0 = -r * Math.sin(th); }
  else { sx0 = rr(V('SpawnX', 0), V('SpawnXRange', 0)); sy0 = rr(V('SpawnY', 0), V('SpawnYRange', 0)); }
  const zm = function (k) { const v = V(k, 0); return (100 + (v > 0 ? (Math.random() * 2 - 1) * v : 0)) / 100; };
  const sp = rr(V('EmitSpeed', 0), V('EmitSpeedRange', 0)), dir = rr(V('EmitDirection', 0), V('EmitDirectionRange', 0)), zr = zm('EmitZoomRange');
  o.kids.push({ i: i, tb: tb, ex: ex + sx0, ey: ey + sy0, sp: sp, dir: dir, gr: rr(V('EmitGravity', 0), V('EmitGravityRange', 0)), dec: rr(V('EmitDeceleration', 0), V('EmitDecelerationRange', 0)),
    px: V('EmitPeriodX', 100) / 100, py: V('EmitPeriodY', 100) / 100, rx: V('RadiusX', 0) * zm('EmitRadiusXRange'), ry: V('RadiusY', 0) * zm('EmitRadiusYRange'), cw: !!V('EmitClockwise', false),
    xm: V('EmitXMultiplier', 100) / 100, ym: V('EmitYMultiplier', 100) / 100, zx: zr * zm('EmitZoomXRange') * V('EmitZoomMultiplier', 100) / 100, zy: zr * zm('EmitZoomYRange') * V('EmitZoomMultiplier', 100) / 100,
    om: V('EmitOpacityMultiplier', 100) / 100, ang: V('EmitAngleOffset', 0) + (p.ia === 'EmittedDirection' ? dir : 0), R: { a: Math.random(), b: Math.random(), c: Math.random(), d: Math.random() } });
}
function essDraw() {
  if (!S) { essOn.length = 0; return; }
  for (let n = essOn.length - 1; n >= 0; n--) {
    const o = essOn[n], an = o.an, f = (S.t - o.t0) * an.fps / 60; if (f > an.end + 2) { essOn.splice(n, 1); continue; }
    const sw = o.rc && o.rc.sw, UP = S.pl[sw ? 1 - o.pi : o.pi], TP = S.pl[sw ? o.pi : 1 - o.pi], U = { x: UP.x, y: UP.y - 18 - zOf(UP) }, T = { x: TP.x, y: TP.y - 18 - zOf(TP) }, Uf = { x: UP.x, y: UP.y }, Tf = { x: TP.x, y: TP.y }, sx = TP.x >= UP.x ? 1 : -1;
    an.parts.forEach(function (p, i) {
      if (!p.isEmit) { essDrawOne(p, o.rnd[i], f, f, U, T, Uf, Tf, sx, null, o.rc); return; }
      if (o.next[i] < 0) { const E = p.cmd.Emitting; let s = -1; if (E) for (let j = 0; j < E.length; j++) if (E[j][2] === true) { s = E[j][0]; break; } o.next[i] = s < 0 ? 1e9 : s; }
      const step = an.fps / Math.max(0.1, p.rate || 1);
      while (o.next[i] <= f && o.kids.length < 220) { const tb = o.next[i]; if (essV(p, 'Emitting', tb, false)) for (let q = 0; q < (p.inten || 1); q++) essSpawn(o, p, i, tb); o.next[i] += step; if (o.next[i] > an.end) o.next[i] = 1e9; }
    });
    for (let k = o.kids.length - 1; k >= 0; k--) {
      const c = o.kids[k], p = an.parts[c.i], rel = f - c.tb; if (rel > p.pLen + 1) { o.kids.splice(k, 1); continue; }
      const dt = rel / an.fps, rad = c.dir * Math.PI / 180, vx = c.sp * Math.cos(rad), vy = -c.sp * Math.sin(rad); let ax = 0, ay = 0;
      if (p.emit === 'Straight') { ax = vx * dt; ay = vy * dt; }
      else if (p.emit === 'Projectile') { ax = vx * dt; ay = vy * dt + c.gr * dt * dt / 2; }
      else if (p.emit === 'Dampened') { const u = c.dec > 0 ? Math.min(dt, Math.abs(c.sp / c.dec)) : dt, dx = c.dec * Math.abs(Math.cos(rad)) * (vx > 0 ? -1 : 1), dy = c.dec * Math.abs(Math.sin(rad)) * (vy > 0 ? -1 : 1); ax = vx * u + dx * u * u / 2; ay = vy * u + dy * u * u / 2; }
      else if (p.emit === 'Helix') { ax = c.rx * Math.sin((c.dir + (c.px ? 360 * dt / c.px : 0) * (c.cw ? -1 : 1)) * Math.PI / 180); ay = c.sp * dt; }
      else if (p.emit === 'Polar') { const w = (c.dir + (c.px ? 360 * dt / c.px : 0) * (c.cw ? -1 : 1)) * Math.PI / 180; ax = c.rx * Math.cos(w); ay = -c.ry * Math.sin((c.dir + (c.py ? 360 * dt / c.py : 0)) * Math.PI / 180); }
      essDrawOne(p, c.R, f, p.pOff + rel, U, T, Uf, Tf, sx, { x: c.ex + ax * c.xm, y: c.ey + ay * c.ym, xm: 1, ym: 1, zx: c.zx, zy: c.zy, om: c.om, ang: c.ang }, o.rc);
    }
  }
}
function artPrefetch() { artImg(ATL_URL); artImg(KM_URL); artImg(CRIT_URL); artImg(ITEM_URL); sdImg('pokeball'); SD_GLOW.concat(['rock1', 'rock3', 'icicle', 'feather', 'leaf1', 'petal', 'topbite', 'bottombite', 'fist', 'fist1', 'foot', 'leftchop', 'rightchop', 'leftclaw', 'rightclaw', 'leftslash', 'rightslash', 'impact', 'lightning']).forEach(function (n) { if (n) artLater(SD_BASE + n + '.png'); }); }
function artLater(url) { if (IMGS[url]) return; scLater(netLocal(url) ? 1 : 0, [function () { return getAsset(url).then(function () { artImg(url); }, function () { }); }], 0, 2); } // (since 1.74.0) a picture fetched ahead as a file that can wait (scX), so a Battle's Pokémon come first on a slow network
function essOnEvent(e) {
  if (!e.mn || e.pi === undefined || !essSrc(e.mn)) return; const mv = MBYN[e.mn]; if (!mv) return;
  if (e.t === 'cast') { if (/^(power|guard|heal|haste)$/.test(mv.k)) essPlay(e.mn, e.pi, false); }
  else essPlay(e.mn, e.pi, true);
}
