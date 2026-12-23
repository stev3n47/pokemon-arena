'use strict';
// Royale: the match's own numbers: the island's size, how many play, the storm's phases, supply drops.
// ===== THE ROYALE: 24 trainers on one island, last one standing wins =====
// BR is the match being played (null on the menu): you are one of its trainers, seen from above on an island made from one number.
let BR = null, brEnts = [];
const BR_MAP_W = 8192, BR_MAP_H = 8192, BR_ROSTER = 24; // the island is 8192 px square (see ISL_W)
// The storm: per phase [seconds the next circle is shown before it moves, seconds it takes to close, radius as a share of
// the map, damage per second outside it]. Overtime starts at 14:30 and closes the last circle to nothing by 16:00.
// (Since 1.44.0 a match runs about 15 minutes, not 12: every wait and close is longer, the circles and damage are as before.)
const BR_STORM = [[195, 75, 0.45, 1], [80, 55, 0.28, 2], [70, 50, 0.16, 3], [50, 45, 0.08, 5], [45, 40, 0.0375, 8], [40, 55, 0.025, 12]]; // (the last circle was 0.0156, 128 px wide from its centre, 256 across: too small to dodge a move in)
const BR_STORM_CALM = 65, BR_OVERTIME = 870, BR_OVERTIME_LEN = 90, BR_OVERTIME_DPS = 20; // calm was 45 s before 1.42.0; the slower airship takes the other 20 s, so the storm closes at the same time after landing
const BR_CLOCK_K = BR_OVERTIME / 720; // how much longer a match is than the 12-minute one the wild levels were tuned on
const BR_SUDDEN_T = 900, BR_SUDDEN_LEN = 30; // sudden death: after 15 s with nobody able to fight, the storm closes in 30 s (it was 30 s and 90 s)
const BR_SUPPLY = [0, 0, 4, 4, 3, 2]; // since 1.42.0: supply balls dropped inside each new circle as it is marked (storms 1-6)
const BR_TRAINER_HP = 100, BR_TR_ONE = 45; // a trainer's own health, and the most one hit can take (since 1.44.0: with 100-power moves now learned within a match, a 120-power beam in the back took 82); the fighting rules are with BR COMBAT below
