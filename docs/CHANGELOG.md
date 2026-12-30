# Release notes

What changed in each version, newest first. A feature is described where it stands today in the [README](../README.md); this page says what each release changed and why. Notes for 1.55.0 on; 1.56.0 is under Menus and Battle in the README, and earlier releases are marked "since 1.x.0" there and in the git history.

"Playtest", "in the tests" and "a stand-in player" mean scripted runs of the game, with human reaction times where a person's play is being measured.

## 1.138.1: nothing covers a button

Every move's name was tried on the battle buttons in every state, on 16 screen sizes and layouts from a small phone to a computer, upright, sideways and left-handed. What was in the way of something else has moved:

- **The star on your best move** stood on the first letters of SUPER and RESISTED on every phone. It has the other corner now.
- **Your third teammate** was partly under the move buttons on phones up to 375 px wide and on upright tablets, and hard to tap. All three are clear of them.
- **The pause button** lay on the end of the ULTIMATE on a phone held sideways in a browser, so that a tap for one could be the other. Held sideways, it is under the clock now, between the health bars.
- **Long names** such as Flamethrower lost their first and last letters on the smallest phones. They break in two there, with a hyphen.
- **The hit counters** were hidden under the buttons on a phone held sideways. They stand beside them.
- **Evolution battles on a phone:** the clock covered your health in numbers, and the level ran into them. Each has its own place. Health in numbers no longer breaks over two lines on small phones.
- As a battle opens, the clock (and the team, on a wide screen) slides in where it belongs, not to one side of it first.

## 1.138.0: every attack has its own pose, and lands when it looks like it lands

- **Every move is acted out.** Until now each attack used one of two poses, a lunge or a shot. Mystery Dungeon's sprites have dozens more, and now each move plays its own, or the nearest the Pokémon has: punches, kicks, bites, claws, a swing of the tail, a spin, a stomp, a roar, a song, a dance, a jolt of electricity. A Pokémon that uses Rest lies down to sleep.
- **Blows land on the frame that shows them landing.** The sprites say on which frame a blow connects. An attack is now wound up and held, and the snap is timed so that this frame falls exactly when the damage does. The pose used to begin as the blow landed, so the foe flashed first and the attacker lunged after. In a test of 396 attacks by 46 Pokémon and 20 crossover fighters, all 396 were on the right frame.
- **Attacks come from the right place.** Light gathers at the mouth, and beams and shots leave from it, following the head from frame to frame by the marks the sprites carry. They had started from one fixed spot in front of the body, whatever its size. Hits land on the middle of the foe's body and stay on it, and a run of quick hits lands here and there instead of all on one spot.
- **You can see who was hit.** A struck Pokémon was a solid white shape for as long as a hard hit froze the fight. Now it flashes for an instant and shakes along the line of the blow in its hurt pose, while the attack's own effect plays on over it. That effect used to freeze too, so jaws hung open and fire came out after it had burnt.
- **Knock-outs are Mystery Dungeon's too:** a burst that breaks into stars, puffs of earth at each bounce, then the Pokémon faints and goes in a sparkle. A big white blast and a cloud had covered it, and whoever came out next. Crossover fighters fall over and lie there; they had stayed on their feet.
- **Turning, walking and rolling:** a Pokémon turns through the directions in between instead of snapping round, its steps keep up with its real speed, and a dodge plays the whole hop. It strikes a pose as it leaves its ball and when it wins, if its sprites have one.
- **Crossover fighters** hold their most drawn-back frame until they strike, so Luffy's arm stretches behind him and then through the foe, and Goku gathers his Kamehameha between his hands.
- Nothing about how a battle plays has changed: twelve battles between computer players, replayed, ended alike to the last number. Drawing a fight takes as long as before. A team's extra poses are downloaded after everything a match needs to begin, and until they are in the old poses stand in.

## 1.137.0: every attack in its own game's art

- **No more mix.** A move had its Mystery Dungeon effect with things the game drew itself on top: a ball of light at every wind-up, rings, trails of sparks, painted beams and bursts of glow. Those are gone. The light that gathers, the lines and hoops of a power-up, shields, the puffs behind a charge, the marks of a status and the burst where two beams lock are Mystery Dungeon's now. What the game still draws is the ground: the danger marks, dust, craters and scorch marks.
- **Measured:** all 480 attacks of the Pokémon (345 moves and 135 Ultimates) were fired one by one and what was drawn counted. In 1.136.0 a typical move was 84% official art and an Ultimate 72%, and 90 attacks were under half. Now both are 100% and none is under half; the most of anything else is the dust a charging Pokémon kicks up.
- **Beams are built from the games' own beam sheets**, 12 of them, one for each type or near it: a red column for Flamethrower, a blue one for Hydro Pump, Solar Beam's and Hyper Beam's own. Hydro Cannon's jets are too.
- **The Street Fighter, Sonic and Mega Man fighters use their own games' attacks,** cut from the sheets their sprites are on: Ryu's Hadoken and Shinku Hadoken, Akuma's Gohadoken, Sagat's Tiger Shot, Charlie's Sonic Boom, Dhalsim's Yoga Fire, Rose's Soul Spark, M. Bison's Psycho Power, Shadow's Chaos Spear, Cream's Chao, the Mega Buster, Zero's saber. They had pixel-art balls and discs in the colour of their series.
- **The Jump fighters show the Mystery Dungeon effect nearest to each move,** as their sheets have next to no attacks on them: a blue column for the Kamehameha, a yellow one for Final Flash, a purple one for the Galick Gun, thrown stars for shuriken and thrown knives for Knife Throw. Theirs were the same balls and discs.
- **The move buttons, and the pictures in How to play, show the same art,** each fighter's own.
- **A match begins with its attacks in.** Your team's are downloaded while it stands in the menu, and at the start of a match those of the two on the field come first. On a first visit over a slow line (4 Mbit a second), 7 of the first 27 attacks had still played an older effect.
- **Fixed:** the Ultimates of Shadow Ball and Volt Switch ended in a painted blast, an Ultimate made of claw blows finished in an older effect, and five that rain down (Hurricane, Thunder, Draco Meteor, Hidden Power and Doom Desire) asked for their art too late. Switching quickly to one of the six Pokémon with fewer than four moves (Caterpie, Unown) could stop the pictures on the move buttons for the rest of the match (since 1.135.0).
- Drawing a fight takes about a tenth less time than before between Pokémon and a quarter less between crossover fighters. Move effects on Classic looks as it did. Nothing about how a battle plays has changed.

## 1.136.0: an easier team to pick, and a fairer fight

- **Choosing a team has its own screen.** Tap one of your three places and it opens: your team along the top with one place lit, then fighters that suit the team you have so far, ready-made teams, and everyone else behind tabs, a search and one Filters button. The place you fill hands over to the next empty one, and with a full team your choice swaps out the lit fighter, with an UNDO. Until now all 1,078 fighters stood in one list under the menu, more than a hundred phone screens long and in the order of their numbers, and a full team could not be changed from it.
- **You can see what a fighter is like before you pick it:** one to three stars for how easy it is to win with, a few words on how it fights, the types it beats, and which weakness of your team it covers. Types are written on the cards. They had been small coloured dots.
- **The stars are measured.** A stand-in for a new player fought some 100,000 battles with and against every fighter. It matters a great deal who you pick: on Normal, three of the same fighter won 98 battles in 100 as Snorlax, 83 as Charizard and 10 as Pikachu, and nothing in the game said so.
- **Your foes are chosen to be a fair match.** They were drawn by the sum of their stats, which says very little about a battle: with the same team, a new player's chance on Normal swung from about 1 in 3 in one battle to 6 in 7 in the next. Now it goes by the measured strength of both sides and by how their moves suit each other's types. In the tests a player in their first matches wins 76% on Normal (62% before), 98% on Easy (93%), and with Pikachu in front 61% on Normal (46%). Hard is about as hard as it was.
- **A helping hand.** Each loss in a row on Easy or Normal makes your next battles a little easier (after two on Normal, that first-timer wins 89%), and winning takes that back. The result card says so, and a switch in Settings turns it off. It never touches Hard or an online battle.
- **After a loss, the result card says what to try:** which move did the damage and who on your team resists it, that DODGE rolls through anything, that your ULTIMATE was full and never used. A new button starts the same battle again one step easier.
- **In a battle, a star marks your best move** against the foe in front of you, and a teammate hops when it is time to switch to it. Settings, Best move, turns both off.
- The menu fits on one screen on most phones, and does about a fifth less work while it is open.
- The rules of the fight are the same: 90 battles between computer players, replayed on 1.134.0 and on this version, ended alike to the last number.

## 1.135.1: the team slots are back in place

- **Fixed:** in 1.135.0 the name plates of your three team slots had come loose. They floated over the arenas, the filters and the Pokémon list, names were cut short, and the slots' × was out of place. The new switches in Settings used a style name the slots already had.

## 1.135.0: a real start and finish, move pictures, clearer panels

- **A battle opens with a face-off.** Both fighters slide in on slanted cards, yours against the foe's, and the health bars and buttons follow. It lasts about a second, any key, tap or button skips it, and a REMATCH gets a shorter one. Offline, the first battle waits for the card; an online battle never does. Before, a battle began with an empty field and the word READY.
- **The last hit lands.** The blow that wins flashes in the two fighters' shapes with lines running out of it, the camera closes in on the winner, and their teammates come out to celebrate beside them. It used to stop on a white blur.
- **A new result card.** The winner stays in view. The card counts up what each of your Pokémon dealt and took, marks the best of them, adds a word on how it went ("By a whisker!", "Charizard took all three!"), and shows a ladder badge as a medal. An online battle's result has the same card.
- **Every move shows its own picture on its button,** made from the move's own effect: Flamethrower's fire, Thunderbolt's bolt. The Ultimate, ATTACK and DODGE have one too, and so do the moves on a Pokémon's page. All 399 moves have a picture; 19 of them borrow a close relative's. With Move effects on Classic, the buttons are as they were.
- **Settings are easy to read.** Each one has a line of its own that says what it does, with a switch or the choices beside it, in groups: Sound, Picture and Controls. They had been a stack of like bars, each pressed until it said what you wanted. "Glow effects" is what GPU EFFECTS was called, and "Move effects" was MOVE ART.
- **How to play is short tips with moving pictures,** with your own first Pokémon in them, on four pages: Controls, Fighting, Arena and Modes. Controls shows touch, keyboard or controller, and opens on the one you are using. It had been ten long paragraphs.
- **Fixed:** when a team could Mega Evolve, the game asked for a sound file that does not exist.
- The Evolution battle's hint comes once GO! has left the screen.
- The fight itself is the same: 90 battles between computer players, replayed on 1.134.0 and on this version, ended alike to the last number.

## 1.134.0: arenas that keep the fight

- **Attacks leave real stuff behind.** A Water move leaves a pool with splashes flung out round it, the sky lying on it in streaks; it draws in and dries, and it splashes when you run through. Poison leaves slime that bubbles, Ice a skin of ice broken into plates, Psychic and Fairy moves a scatter of stars that go out. Before, these were tinted patches that never changed.
- **Each arena takes it its own way.** The pier's boards drink the water, the volcano boils it off, and on the ice, water and fire melt open a hole.
- **Quakes break the ground.** Earthquakes and heavy blows split the floor into plates that lie askew; the pier splinters along its boards, and on the volcano the gaps glow and cool. They used to be black scribbles.
- **Embers cool.** The glow in a burn or a volcano's crater fades to dark stone. Dashes and throws leave two furrows, in what the move is made of: charred, wet, frosted, or one jagged line for Electric.
- **Things stay where they fall.** Leaves, stones and shards of ice lie on the ground for a while. Run through them and they are kicked along; a blast sweeps them outward. Flying rubble is cut stone that turns over, and dust and smoke are drawn as pixel puffs.
- **The stadium is a real pitch:** cut in stripes, worn thin where fights happen, with short grass that bends. Two spotlights follow the fighters.
- **The ice has depth:** clear dark windows with bubbles and old things frozen in them, something large swimming underneath that darts away from a hard blow, and crystals that burst when somebody runs into them.
- **Beam clashes:** where two beams meet stands a star in both their colours, and both beams reach it. A beam whose art is still loading is drawn the new way too.
- The fight itself is the same: 90 whole battles and 12 replayed frame by frame came out exactly as before, and a frame takes no longer to draw.

## 1.133.0: authentic attacks

- **Every move looks like itself.** Every move in Battle now plays effects from the Pokémon Mystery Dungeon games, as in PokeRift: jaws close for Bite, a fist lands for Drain Punch, a sword stands up for Swords Dance, spikes tear up for Precipice Blades. They were drawn a third larger than a pixel and turned at any angle; now they are drawn in the same pixels as the Pokémon, and turned ones keep to the grid.
- **Beams are beams.** Ice Beam was a row of white eggs, Hydro Pump a dashed line, and Thunderbolt hardly showed. They are light that runs now, with an edge that suits the move: flames, lightning, foam, ice. They flare at the mouth, burst where they end, and whoever stands in a wide one shows dark against it.
- **Basic attacks have art.** They were beads of light. Each type throws its own thing now, or strikes with fists, fangs or claws, and every third is a bigger one.
- **Blasts, sprays and Ultimates:** a blast fills from the middle out, a spray is thrown in waves, an Ultimate shot is three winding round each other, and a barrage or an eruption brings down or throws up the move's own art. Earthquake no longer whites out the screen, and Fire Blast is fire, not blue stars.
- **You can still see who is fighting.** Flames and auras are drawn behind their user, tall spouts stand in a ring round it, and rock and earth no longer glow.
- The fight itself is the same: whole battles, replayed frame by frame, came out exactly as before, and a frame takes no longer to draw. MOVE ART: CLASSIC in Settings still brings back the old look.

## 1.132.0: the Royale has moved out

- **The battle royale is a game of its own now, IsleMon, and has left this one.** The ROYALE button, Royale with friends, Royale your way and their pages in How to play are gone, and so is about half of the game's code, so the page has less to load. Everything else plays as before.
- **Your Royale record is not lost.** It stays in this browser's save and in your save code, and IsleMon takes it over the first time you open it in the same browser.
- An old link to a Royale room or match now opens the pick screen.

## 1.131.0: Battle in whole pixels, on floors that answer

- **The pick screen opens on a living stage.** Its top is a small piece of the arena you chose, with the crowd, the water, the clouds and the grass moving, and your three Pokémon standing on it. Each one arrives in a Poké Ball that bounces and bursts open; take one off the team and it is called back. Point at them and they look your way and hop, sweep across the grass and it bends, tap the ground and the birds fly up. With Random chosen, the stage turns from arena to arena. Leave it alone for a while and they fall asleep.
- **Pick an arena by its picture.** The row under the stage shows a piece of each arena's real floor.
- **One look for the menus, the panels and a battle's screen:** pixel frames with stepped corners, buttons that go down when you press them, warm paper for the panels, and the game's own letters, drawn dot by dot for this release. Every dot is a whole number of screen pixels on your screen, so nothing blurs. Descriptions and long names in the list stay in a plain, rounder type.
- **Health bars show the blow.** What you just lost stays pale for a moment, then runs out, and the card shakes with a big hit.
- **Pokémon have weight.** They lean into a run, stretch as they lunge, squash when they are hit and when they land, and a knocked-out one is thrown back, bounces and slides to a stop. Their shadows are their own shapes now, falling the way each arena's light falls.
- **The floors answer.** Grass and flowers part round whoever walks through, get cut by slashes and scorched by fire, and grow back. The pier's planks, the volcano's stones and the ruins' slabs sink a little under a landing. Feet leave prints in snow and dust, big hits send a wave through it all, and birds, butterflies and fish mind their own business until you come near.
- **Drawn at one pixel size:** the aiming marks, danger rings, puddles, fires, damage numbers, move names and the Ultimate's banner used to be smooth shapes and a system font over pixel art. They are pixel art now, in the same grid as the floor.
- The fight itself is the same: 90 whole battles, replayed step by step, came out exactly as in 1.130.0. A frame of a battle takes about 5% longer to draw.
- With reduced motion set on your device the stage, the buttons and the bars keep still, and SHAKE OFF also stops the cards from shaking. The Royale's own screen looks as it did; only its pause card and its panels on the menu took the new look.

## 1.130.0: watch the airship on the Royale's map

- **The map is live on the airship.** Open it before you jump (tap or click the minimap, or N) and you see the airship fly along its line. Playing alone, the flight used to stop while the map was open.
- **Jump from the map.** A JUMP button counts down the seconds you have left; Space, Enter or A on a controller does it too. Tap a town first and you glide toward it.
- The map says which town or square you are over, and its list of marks shows the airship. If the line ends while the map is open, you jump and the map closes, so you can steer.
- On the ground nothing changes: when you play alone, the match waits while the map is open.

## 1.129.0: the trainers show their faces

- **The rings on the cards, name plates and news of the Royale show the trainers' faces.** Until now you only ever saw a letter there: the pictures were asked for from another site, which does not let other pages use them. The game now cuts each face from the trainer's own walking sprite, so it is the very person you meet on the island, sharp at every size, and it is there offline too.
- One download fewer from elsewhere: nothing comes from play.pokemonshowdown.com any more.
- The key hints along the bottom of the Royale's screen on a computer lost the little black spikes round some of their letters.
- **In an online Royale a ball comes down where the wild Pokémon really is.** When one was caught on the run, the other players could see the ball wobble up to 100 pixels away from it.
- For whoever works on the code: each game names the big effects it plays (`efx` in its `GAMES` entry), and only those are fetched. Here that is still all fifteen, as Battle plays them all; the Royale alone needs three.

## 1.128.0: the game in files, so the Royale can get a home of its own

- **The game's code is no longer one file of 1.8 MB.** It is in files by subject now: what both games share in `js/core/`, Battle in `js/battle/`, the Royale in `js/royale/`, and the styles in `css/`. Both games play as before; six whole Royale matches, seven online ones and 60 battles, replayed step by step, came out the same. It is the groundwork for moving the Royale to a site and a repo of its own ([ROYALE_SPLIT.md](ROYALE_SPLIT.md)).
- **A version is saved whole for playing offline.** A new one takes the old one's place only once every file of it is on your device. If the connection drops halfway, the version you had keeps working.
- **It starts on a poor connection too.** Once a version has come over the network twice, only the small page itself (13 KB) is asked for when you open the game; the rest comes from your device.
- **If a part of the game does not arrive,** the page says so and offers TRY AGAIN. It would otherwise have stayed at its loading line.
- **Battle's pause card no longer shows SHARE THIS MATCH,** a Royale button that did nothing there (since 1.120.0).
- In an online battle the effects keep moving under the pause card, as the fight itself does.
- For whoever works on the code: `node tools/release.js 1.129.0` makes a release's version, date and file addresses agree, and `tools/eslint.config.mjs` checks that the shared code names neither game and the two games never name each other.

## 1.127.0: Mega raids in the Royale

- **In about half the Royale's matches the raid is a Pokémon that Mega Evolves:** Charizard, Alakazam, Slowbro, Gengar, Kangaskhan, Aerodactyl or Mewtwo. The other half still bring a legendary bird.
- It lands as itself and waits. **Come close and it Mega Evolves in front of you,** in the same shell of light as in Battle. If anyone hits it first, it does so at once.
- **A new prize, the Key Stone:** a beaten Mega raid leaves one beside its Master Ball. It Mega Evolves your own Pokémon, if it is one of those seven, for 90 seconds: 100 more stat points, and sometimes a new type. The seconds left show on your card and stop while it rests in its ball. If it faints, it turns back.
- To use it, press X with a trainer or the raid near you, tap it in the item bar, or choose it in the bag. Its tile has a rainbow edge while it would work.
- About three more Key Stones lie on the island each match, in the best item balls. Computer trainers can use one too.
- **You can catch a Mega raid:** it turns back to normal, keeps the four moves it fought with, and leaves a Key Stone as well.
- Each of the seven has its own strength as a raid, set in test fights. A stand-in player alone, with three Pokémon at the middle level, beats any of them in about six fights of ten (a bird in about three of four). In 15 test matches the computer trainers took one to five minutes to bring a raid down, and left two standing, so there is time to get there.
- On the maps a Mega raid's star changes through the colours of the rainbow; a bird's stays gold. Both have a dark edge now, so they stand out from the land and the sea.
- It works in the online Royale: everyone sees the same form at the same time, also after a dropped connection.
- With the device set to reduce motion, the form changes once, without flicker or flying pieces.
- **Long messages are no longer cut short.** One that does not fit takes two lines, so you can read the raid's whole prize on a phone. (It used to end in "…".)
- The raid's name stays on the screen when the raid stands at its edge.

## 1.126.0: Mega Evolution in Battle

- **41 Pokémon can Mega Evolve in Battle,** among them Charizard, Alakazam, Gengar, Kangaskhan, Mewtwo, Steelix, Tyranitar, Gardevoir, Lucario and Rayquaza. Kyogre and Groudon return to their Primal forms. They are the ones whose Mega form PMD Sprite Collab's artists have drawn so far.
- **How it works:** each of them carries its Mega Stone unless you give it another item. When its Ultimate is ready, the button turns to rainbow colours and says MEGA EVOLUTION. Press it: the fight stops, a shell of light closes round your Pokémon and breaks, and the Mega form comes out with a roar and fires its Ultimate.
- From then on it is stronger, as in the main games: 100 points more over its stats, and sometimes a new type. It keeps its HP and its moves, and stays Mega until it faints, even when you switch it out.
- **Each side can do this once a battle,** so with two stones on your team you choose who gets it.
- A stone takes the place of a held item and is worth about as much. In test fights between equals, the side with a stone won 52 to 58% against one with an ordinary item.
- **The computer does it too:** always on Hard, and on Easy and Normal when you bring a stone.
- **In an Evolution battle nobody needs a stone.** At Lv 5, a last form that can Mega Evolve does so with its first Ultimate.
- **Eight crossover fighters power up the same way.** Goku, Vegeta and Gotenks turn Super Saiyan and SSJ Gohan goes one step further, Luffy shifts into second gear, Naruto takes on the Nine-Tails cloak, Nami brings out the Perfect Clima-Tact and Yoh the Spirit Sword.
- **Finding them:** the Pokémon list has a Mega filter, and the search box knows "mega" and every stone's name. Each one's page shows its Mega form moving and what changes.
- **It works in online 1v1** when both players have this version or a newer one. Against an older version neither side has a stone.
- A button you press while someone Mega Evolves counts as soon as the fight goes on.
- With the device set to reduce motion, the form changes once, without flicker or flying pieces.
- The artists of each Mega form are named on the Pokémon's page.
- On phones the held item's icon moved down beside your team's dots, so names have more room.

## 1.125.0: Moves that charge, build up and blow up

More moves in the Royale now do what they are known for in the main games. Battle plays as before.

- **Solar Beam, Skull Bash and Sky Attack charge first,** for up to a second, and then hit much harder. You can turn yours almost until it goes off, and an arc at your Pokémon's feet shows how far along it is. Skull Bash's user tucks its head in and is hurt 40% less meanwhile.
- **Hyper Beam** is the strongest beam of all, and afterwards its user has to rest for a moment.
- **Rollout** rolls up to five times, each roll harder than the last. You turn it between rolls, and the first one that hits nobody ends it.
- **Future Sight** marks a spot and strikes it two seconds later, while you fight on.
- **Magnitude is new:** a quake of size 4 to 10, with the games' odds. The size stands over it, and a 10 is worth running from. Diglett, Geodude and Sandshrew learn it early.
- **Fury Cutter is new:** each hit in a row is harder, up to double. Beedrill, Paras, Sandshrew, Scyther and Farfetch'd learn it.
- **Self-Destruct and Explosion are new:** after a second everything in a wide ring is hit very hard, and the user faints. Changed your mind? Press the move again and it stops; its button says STOP. Holding the button down doesn't stop it.
- **Watch out for a wild Koffing, Voltorb or Geodude** that is nearly beaten: some blow up. You read "IT'S ABOUT TO BLOW!" and see a red ring more than a second before. Get out of the ring, tap DODGE as it goes off, or throw a ball, which stops it. If it does blow up, whoever hurt it most still gets the experience.
- **You can see all of it coming.** Whatever a rival charges is marked in red on the ground, and its aim is fixed a third of a second before it goes off, so there is time to step aside. Rivals use blasts as a last resort only, and they run out of the ring of anyone else's.
- The new moves have their own Mystery Dungeon sounds, and effects where that game has them. A line explains each kind the first time you use one.
- **Mr. Mime, Jynx, Electabuzz and Magmar now live on the island.** That makes 145 of the first 151 you can have shiny; only the legendary ones can't be (and Ditto isn't in the game).
- A beam is no longer drawn wider than it hits. Solar Beam's light was almost twice as wide as its reach, so it seemed to pass through people.
- All of it works online too.
- Test matches took as long as before (about 15 minutes).

## 1.124.0: Shiny Pokémon look shiny

- About one wild Pokémon in 300 has long been shiny in the Royale, but only a gold star by its level told you. **Now it wears its real shiny colours.** They come from PMD Sprite Collab, like the other sprites, and every Pokémon on the island has them.
- The first time one comes onto your screen, stars circle it, Pokémon Emerald's own shiny sound plays, and a tip says what it is. After that a star twinkles on it now and then.
- **Catch it and it keeps its colours:** beside you, as your ride, when it evolves, on your party cards, in the Pokémon and bag screens and on the result card. Its picture has a gold star and the Pokémon screen says SHINY. The stars and the sound come again each time you send it out.
- Rivals can catch one too. You read "Hiker caught a shiny Onix!", and it shows the star by its level.
- In an online match everyone sees the same shiny Pokémon.
- **Your shiny collection.** Every kind you have had shiny, caught or evolved, is remembered from the moment you have it. In the menu's Pokémon list it gets a gold star, and a ★ Shiny filter shows just those. A match with changed rules doesn't count, as with your record. A save code carries the collection along.
- The page of each of the first 151 Pokémon shows its usual and its shiny colours side by side, moving, and says whether you have had a shiny one. Of those 151, 141 can be shiny on the island; the raid Pokémon can't, for example.
- It is only for looks: a shiny Pokémon is as strong as any other.
- With the device set to reduce motion, the stars stand still and fade, and none twinkle afterwards.
- Each Pokémon's page also names the artists of its shiny colours.
- Fixed: a plain Pokémon you let go could turn shiny. One in 300 did.
- Fixed: a type filter that was on had white letters whatever its colour, so Electric's were white on yellow. Each now has dark or white ones, whichever reads better.
- Fixed: the gold ring round a catch chance cut through the level above it, or sat on the health bar. It has its own line now.

## 1.123.0: Royale with friends

- **Up to eight of you can now play one Royale together online.** Tap Royale with friends on the menu, make a room, and send your friends the 5-letter code or the link. Everyone is on their own, and rivals fill the other seats. There is no account and no server of ours: the match runs in the browser of whoever made the room.
- The host picks the rules (the same ones as Royale your way) and starts each match. Everyone chooses from the same six partners and has 20 seconds. After a win the host can start the next match straight from the result card; anyone who joins during a match plays in the next one.
- **Your own moves have no delay**, however far away the host is, and what you dodge on your screen you have dodged. Only what you see of the others is as late as the connection.
- **Dropped out? You get back in by yourself.** If a line drops, a page reloads or a phone locks, a rival plays on for that person with their own Pokémon and items, and they get their trainer back when they return. What it caught for them is theirs, and moves their Pokémon could learn meanwhile wait for them to choose.
- People's names stand in green over their heads, and you read them in the messages and on the card of whoever you watch. Once you are out you can watch the others or go back to the room.
- Online, the match goes on while your bag, map or pause card is open, and it tells you so the first time.
- With the usual rules an online match counts in your record.
- **What to know:** the match ends for everyone when the host leaves, and the game asks before it lets them. If the host's phone locks or they switch to another app, everyone waits, for up to a minute.
- Not tested here: the public matchmaking server, and phones on mobile data. This build machine's network blocks both. The online battle connects the same way.
- Fixed: while you flew on a sky taxi, the airship and everyone still on it or falling stood still (since 1.121.0).
- A match number now gives exactly the same island in every browser. The last digit of some sums could differ from one to another before.

## 1.122.0: Moves that last

Some moves in the Royale now do what they are known for, instead of being one more shot or strike. Battle plays as before.

- **Patches on the ground.** Fire Spin burns, Sand Tomb slows you and drags you in, Whirlpool drags, and Poison Gas poisons whoever stays in it. Each lies there for 5 to 6 seconds. A broken red edge means it can hurt you; a whole blue one means it is yours. On foot, a person in the middle is out of fire in about half a second, a whirlpool in one and sand in one and a half; a roll takes a fifth of a second. A Water move puts fire out, and a Flying one blows gas and smoke away.
- **Smokescreen hides you.** For 7 seconds nobody more than a few steps away can see you, aim at you or find you on their map. Attacking gives you away for a second. Rivals use it too, when they are hurt.
- **Wrap, Bind and Clamp hold on** for 2.5 seconds and squeeze. A held Pokémon can still attack, but it can't be switched out. Roll to shake the grip off. A hard enough hit on the one holding does it too. A wild Pokémon you hold can't run, and is one and a half times as easy to catch.
- **Thrash, Outrage and Petal Dance are four blows in a row**, half a second apart, and you steer each one. If all four land they do about twice what the single hit did, but your Pokémon is confused afterwards. Roll away from the first and the rest usually fall short.
- **Leech Seed** saps the Pokémon it lands on every 2 seconds for 12 seconds and feeds yours. Going back in its ball, Rapid Spin or a Full Heal gets rid of it, and Grass types can't be seeded.
- **Weight counts.** Low Kick hits heavy targets harder, and Heavy Slam hits harder the more its user outweighs the target. Any hit knocks a light Pokémon back further than a heavy one.
- **Who learns them:** Bulbasaur starts with Leech Seed. Charmander learns Smokescreen at 13 and Fire Spin at 19, Magmar Fire Spin at 11, Sandshrew Sand Tomb at 19, Shellder Clamp at 15, Gyarados Whirlpool as it evolves, Snorlax Heavy Slam at 35 and Golem at 42. The rest come at the levels they already did.
- Each kind has its own word on the move button (PATCH, CLOUD, SMOKE, HOLD, RAMPAGE). A line explains it the first time you learn or use one, and a tap on a move in your Pokémon screen says it again. A Pokémon that is held or seeded has a HELD or SEED tag, on your card too.
- Rivals know what to do about them: they walk or roll out of a patch, go round one in their way, and roll out of a hold. The better the trainer, the sooner. Only the weakest walk into a patch.
- 16 more moves play their own Mystery Dungeon sounds, among them Confuse Ray, Supersonic, Rock Throw and Low Kick.
- Test matches took as long as before (about 15 minutes) and ended at the same levels.
- Fixed: with the camera turned in the stacked view, the marks that warn of an attack pointed the wrong way, and rings lay at a slant. Now the mark, the blast and the area it hits match at every angle.

## 1.121.0: Rides around the island, and sky taxis

- You no longer need a big Pokémon of your own to ride in the Royale. **16 rides stand around the island for anyone:** Rapidash, Dodrio, Arcanine, Tauros, Onix and Rhydon. Walk up to one and press M (RIDE on a phone, D-pad left on a controller). They run 1.65 to 2.1 times as fast as you, and your own Pokémon rests and heals in its ball until you get down.
- A trainer's hit on you lands on the ride, and nobody loses HP. Tauros and Onix shrug off one hit and Rhydon two; the next knocks you off. You can't attack, throw balls or go indoors from the saddle, and rides won't swim.
- **Six sky taxis perch at landmarks:** Pidgeot, Dragonite, Charizard and Aerodactyl. Get on one, choose any place on the map, and it flies you there in 3 to 24 seconds. Nothing can hit you on the way, not even the storm. Space (JUMP OFF on a phone, A on a controller) lets go early, and you glide down and steer.
- The map says before you fly if a place won't do: no land there, close enough to walk, or in the storm by the time you arrive.
- Both show on the map and the minimap, and on the airship's map, so you can land by one. The match number decides where they stand.
- There are fewer as the circles close, and none in the last two, which are fought on foot. Those the storm leaves behind move into the circle.
- Rivals ride them too, back into the circle and from town to town: 7 to 14 rides a match in three test matches, which took about as long as before (15 to 16 minutes). They don't take taxis.
- Riders now sit in the saddle. On all six rides, the four taxis and every Pokémon of your own that can carry you, the trainer sits on its back as it turns and runs, and fliers beat their wings. Before, you stood at one fixed height on all of them.
- The camera looks a little ahead of you while you ride or fly.
- Fixed: with the camera turned in the stacked view, the airship was partly or wholly off the top of the screen, and so were you on the way down.
- Fixed: houses and trees turned see-through under you while you were in the air (on the airship, gliding down or on a taxi), as if you stood behind them. They stay solid now.
- Fixed: on the big map, item balls in a town covered its name.
- Fixed: on a controller, the D-pad direction that opened a screen also counted as a press inside it when you held it.
- Fixed: on a computer, a long match number ran into "ROYALE WINNER!" on the result (since 1.120.0).

## 1.120.0: One number decides a Royale match, and you can play it your way

- Every Royale match has a number. It used to decide the island and the six partners on offer; the rest was drawn as the match started. Now it decides everything that is settled before the first step: the 23 rivals, how good they are, what they bring and where they jump, the airship's path, every item ball and what is in it, the first 120 or so wild Pokémon, all six storm circles, the supply drops, and the legendary bird with its landing spot. What happens in the match is up to you and them.
- **SAME MATCH** on the result (R on a keyboard, Y on a controller) plays it once more. PLAY AGAIN draws a new number, as before.
- **Royale your way** is a new tile on the menu. Start halfway through a match (two circles closed, 19 rivals, everyone at Lv 20 with three Pokémon) or in the final circle (5 rivals, Lv 40), or set out on foot without the airship. You can also change the number of rivals (1 to 23), the level (5 to 50), the storm (fast or off), what everyone's bag holds, how many wild Pokémon there are, and the difficulty. It remembers your last choices.
- What each start gives was measured in whole matches between bots: how many trainers were left at that point, and at what level. In test matches a usual one took about 15 minutes, a fast storm 8, one from halfway 7 to 8, and the final circle 2 to 3.
- Starting later, everyone is safe for 3 seconds and you for 5, or until you attack. In 12 final-circle test matches a player who only stood there had lost nothing after 5 seconds and a tenth of their team's HP after 20.
- A match with changed rules is practice: the result says so, and it stays out of your record. Changing only the difficulty doesn't make it practice.
- **Send a match to a friend.** Copy link and Share are on the tile's panel, and SHARE THIS MATCH is on the pause and SHARE on the result. Whoever opens the link sees which match it is and by what rules, and starts it with one press. The difficulty goes along, as it decides how good the rivals are.
- A link can also be written by hand: `?seed=7919&start=final&foes=5&lv=40&storm=fast&bag=full&wilds=none&diff=hard`, each part optional (see the README).
- A level above 5 changes the partners on offer to what they have become by then, and their cards say so. Your two companions are named on the card.
- With the storm off there are no circles and no time limit. The minimap shows everyone once five rivals are left, as always.

## 1.119.0: The other five arenas, seen at an angle

- Forest, Seaside, Volcano, Ice and Ruins were flat tiled floors with a border. Each is now a place with height to it, seen at the stadium's angle and painted pixel by pixel, with a battlefield laid out in what the place is made of.
- **Forest:** a clearing walled in by trees, on a ledge over a river with a plank bridge. The Poké Ball is drawn in the dirt where the paths meet.
- **Seaside:** a wooden pier on piles, with a worn, painted Poké Ball, roped off from a beach with palms, parasols and sailing boats.
- **Volcano:** a floor of basalt columns in a lake of lava, with the glow showing in the cracks near its edges and stepping stones at the sides.
- **Ice:** a rink with its lines under the ice, cracks and patches of snow, floes in the dark water round it, and snowbanks and snowy trees beyond.
- **Ruins:** a flagstone court with a mosaic Poké Ball, between old columns, statues and steps, under a wall whose stones spell WATER and LIGHT on either side of the gate.
- People have come to all of them: 24 to 46 trainers and small Pokémon stand along the trees, on the sand, on top of the columns, on the snowbanks and between the ruins' columns, and cheer as the stadium's do. The arena's own Pokémon stand on solid ground now: along the forest's edge instead of up in the trees, and some on the beach while the rest swim.
- The river, the sea, the icy water and the lava move. Two layers slide over each other, so you don't see a pattern repeat; the sea had been one striped tile, and the lava had stood still.
- The fields are the same size, with the rocks, crates and pillars where they were, so fights play as before. Each floor is about as bright as the one it replaces, so warning rings and marks stand out as they did.
- A floor is painted once a visit, a few thousandths of a second at a time while a menu is open, and the next match's first: on a phone slowed four times it is ready 2 seconds after the page opens, and all six after 22. Start sooner and the rest is finished as the match starts. The old ones were painted again before every match. Frames take as long as before, on all six.
- "Random" now picks its arena ahead of time, so that one is painted first too.
- With reduced motion on, the water, the lava and the people stand still. Pausing stops them.

## 1.118.0: A real stadium, seen at an angle

- Battle's Grass arena was a flat striped field with rows of coloured dots for a crowd. It is now a stage in the middle of a full stadium, and it is called Stadium.
- The pitch is mown in diamonds, with a Poké Ball chalked at its centre and a box for each side. Round it run a stone rim with lamps, a lit front with depth to it (blue on your half, red on the foe's) and a floor. Circles on the ground are drawn at the same angle as the warning rings.
- The stands on all four sides are full of people: the Royale's trainers, the same in other clothes, and small Pokémon. The far ones face you, those at the sides look across from stands that climb away, and the near ones have their backs to you. 26 blocks of them stand between the stairs.
- They react. A knockout has the whole stadium jumping, an Ultimate or one of the hardest hits sets off the blocks near it, now and then a block stirs by itself, and a wave goes round behind the results.
- A light board on the far wall scrolls both fighters' names, calls out the Ultimate in its type's colour and every K.O., and ends on the winner's name.
- The field is the same size, so fights play as before. The camera goes 48 px further past the two sides, so the stands show when you fight near one.
- With reduced motion on, the crowd stands still and the board does not scroll. Pausing stops both.
- On a phone slowed four times it takes as long to paint as the old one (0.3 seconds), but only once a visit instead of before every match, and frames take as long as before. The crowd is one 48 KB picture.

## 1.117.0: Lasers that sweep and jets that spin, in Battle

- Hyper Beam, as an Ultimate, was a straight line that one step to the side avoided. Now it swings 71 degrees across the arena in two thirds of a second, with a trail of light behind it, and leaves scorched lines that burst in five places about half a second later. Psybeam (Mr. Mime and Mime Jr.) does the same in pink. 80 Pokémon have one of the two.
- Hydro Cannon now turns three jets of water round its user, 160 degrees in a second and a half. They curve back as they turn, like a sprinkler's, and wash the foe's shots away. Blastoise, Feraligatr, Swampert, Empoleon, Samurott, Greninja, Primarina and Inteleon have it.
- The ground shows all of it first, for 0.7 seconds: the laser's fan with the side it starts from filled in, or the jets' ring and where each jet starts, with arrows for the way they turn. The foe's are red and yours are blue. With reduced motion on, the arrows stand still.
- They hurt for as long as they touch you. A roll against the turn as one arrives avoids it, and a late one still saves some of your health. A rock or Protect stops them, and out of the ring the jets don't reach.
- Yours lean toward your aim as they turn, and start ahead of a foe that is walking, so they meet it. You can walk, slowly, while your jets spin. The computer's go exactly where the ground showed, start on either side at random, and it stands still for them. It does not know in advance when to roll through yours: it has to see it coming, and gets it right less often than with a plain attack.
- They take about as much health as before. A stand-in for a casual player on Normal took 13% off the foe with each Hyper Beam, as before, and 12% with Hydro Cannon, from 11%. The computer's took 8% and 8% off that player, from 8% and 6%. On Hard they took less off a practised one: 7% and 6%, from 9% and 7% (320 fights each).
- The small blasts a beam leaves had each frozen the fight as long as the Ultimate itself. They now freeze it for a twelfth of a second, from a fifth, and shake and shove less.
- A laser can still lock with another beam; jets can't. Crossover fighters keep straight beams, so the Kamehameha is as it was.
- Online, both players see the same sweep, and a guest who walks with their jets stays where the other sees them: the same place at the same moment, tested at 120 ms.
- A Pokémon's page says "sweeping laser" or "spinning jets" beside such an Ultimate, and How to play has a word on them.
- `tools/humanbots/battle.js`, the stand-in player, sees these coming and rolls through them a little early or late, as a person does.

## 1.116.0: Something new at every few levels, in the Royale

- Some Pokémon went half a match without learning anything. Machop, at the middle trainer's pace, had nothing new for its first 7.7 minutes, and Growlithe, Poliwag, Tentacool and Geodude nothing for 7. Now 73 Pokémon also learn moves from later games, 158 in all, placed where they waited longest. Each is a move that Pokémon really learns by level there, at 70% of that level, as with the others: Machop's Knock Off at 11, Geodude's Bulldoze at 8, Vulpix's Incinerate at 11, Charmeleon's Fire Fang at 13.
- For the Pokémon you can start with, the first new move now comes at 2 minutes, where it was 3.5 (medians). The longest wait is 3.5 minutes, from 4.4, and the worst 4.5, from 7.7. Eight of 24 waited over five minutes; now none does. A line learns 6 moves in a match, up from 5.
- Counting only what makes it stronger (an attack that joins its best four, or a new form), the longest wait went from 5.8 minutes to 3.8.
- Every line but Meowth's and Kangaskhan's now learns an attack of its own type of power 75 or more by Lv 35. Thirteen had none before: Nidoqueen's best was Poison Sting. No main game teaches those two a stronger one.
- The card in the corner says what comes next, beside EXP: "Metal Claw at Lv 9", or "Charmeleon at Lv 11" in gold when that is first.
- The Pokémon screen has a third row under the moves: the next one, with its level, type and power, and what the Pokémon becomes, with how many moves only that form knows. A tap, or the mouse over it, says more.
- On the menu, a Kanto Pokémon's page lists its whole line in the Royale, level by level.
- Nine more Pokémon can be among the six on offer, 33 in all: Ekans, Sandshrew, Nidoran♀, Nidoran♂, Clefairy, Bellsprout, Koffing, Omanyte and Kabuto. Ten of the 33 are Water types and ten Poison types, and a set has room for one of each, so those two places are now drawn first. Each Pokémon is offered in 9% to 35% of matches, from 11% to 44%.
- The fights are about as hard as before. A stand-in player won 70% against wild Pokémon, from 68%, and 65% against rivals, from 62% (about 1,000 fights each). The starters against each other are a little more even: the weakest won 33% and the strongest 77%, from 21% and 78%.
- Fixed: closing a panel on the menu and opening another within a few hundredths of a second could make the next close leave the page. It had lost the step in the browser's history that the Back button uses.
- The five legendaries keep the moves they had, since those are what makes each raid. `tools/build_br_moves.py` holds the added moves and checks every one against PokéAPI's data.

## 1.115.0: Moves open as you level up, in Evolution battles

- A fighter in an Evolution battle now goes through five levels, shown under its health. Lv 1 is its first form with two attacks. Lv 2 opens its status move, Lv 3 is its next form, Lv 4 opens its strongest other attack, and Lv 5 is its last form with its Ultimate. The levels come at 25, 50, 70 and 90 EXP. In 1.114.0 all four moves and the Ultimate were there from the start.
- A closed move's button is grey, with a lock and its level, and a tap on it says when it opens. As a move opens its button lights up, and NEW MOVE! and the move's name show over your fighter. The result card lists the level each fighter reached, and a Pokémon's page says which moves it starts with and when it learns the others.
- The computer's fighters think one difficulty lower until they first evolve. With few moves open they had hit far more often than a person did: on Hard a stand-in for a casual player won 42% of these battles, against 59% of normal ones. Now it wins 64% (173 of 272), and a new player 49%, against 41%.
- The change of form is now the games': a white shape flickers between the old form and the new, then a quick flash, and there it is with its name. Before, the flash came first and hid all of it.
- Two Pokémon on your team that look alike but will become different ones, such as two Eevee, could show each other's moves on the buttons. Fixed.
- Teams of Pokémon with one stage won 45% against lines of three stages, and those with two stages 51%, in 305 computer matches each. A match lasts about 96 s.
- `tools/humanbots/battle.js`, the stand-in player, no longer presses a move that is still closed.

## 1.114.0: Evolution battle

- A new mode on the menu, against the computer: your three start as their first forms and evolve during the fight. Pick any stage of a line: Charmander, Charmeleon or Charizard all start as Charmander and end as Charizard. Where a line branches (Eevee, Gloom, Tyrogue) the branch is drawn for each match, and a REMATCH keeps it. Normal battles, the ladder, the draft and online are unchanged.
- Each fighter earns EXP of its own, shown as a thin bar under its health: 1 a second on the field, 0.2 a point of damage dealt, 0.1 a point taken, and 25 when a teammate faints. At 50 and at 90 it takes its next step and heals 30%, never in the middle of a move. In computer matches the first evolution came at about 16 s and the last at about 28 s, and a match lasted about 90 s (61 s in a normal battle).
- A fighter looks, is named and is typed as the form it is in, but has its last form's four moves and Ultimate from the start, so the buttons never change under your thumb. Its strength is a share of the last form's: 80, 90, then 100% for a line of three stages, 85, 93, 100% for two.
- A Pokémon with one stage starts at 77% and grows at the same two marks. In 345 computer matches such teams won 46.7% against lines of three stages, as in a normal battle (47%).
- Eight crossover fighters transform: Goku, Vegeta, SSJ Gohan, Gotenks, Luffy, Naruto, Nami and Yoh.
- The next form's picture is fetched ahead of time, and until it is in, the old form stays on screen. The mode keeps a record of its own, and a Pokémon's page shows its line. The table of who evolves into whom is from PokéAPI (1.2 KB).

## 1.113.0: Cut shots out of the air, and hits that knock back

- Royale: your Pokémon's close blows (STRIKE moves and combos) now knock shots out of the air: strike at a rival's or a wild Pokémon's shot as it comes in and it is cut in two (CUT!). It works from the start of the dart in until a moment after the blow, so in the tests a strike at a shot anywhere from 30 to 180 px away met it 20 times in 20. Beams and blasts go through. Only yours cuts: rivals' blows, which are aimed at you and not at shots, had knocked down one of yours every 50 seconds or so by luck.
- Royale: a hit knocks a Pokémon back, further for a stronger move (about 7 to 10 px), and it runs back to its trainer's side. Not a raid boss, nor a Pokémon in the middle of a move that carries it. Combos still land every hit.
- The balance is as it was: in 60 duels each at the same level against a stand-in player with human reactions, the player won 49 before, 55 with this, and 53 when cutting shots.

## 1.112.0: Fights mark the Royale's ground

- Royale: big hits now leave their mark on the island, as they do on Battle's floor: craters from blows, charred ground and embers from fire, puddles, frost, jagged scorch lines from electric moves, torn turf, poison stains, shadows burnt in by ghosts, a hole where Dig comes up, long cracks from Earthquake and the track of a dash. They take the colours of the ground they are on (soil, sand, rock, paving), stop at the water's edge, and break planks on a bridge. They last a minute and a half, then fade, up to 40 at a time. Looks only.
- For phones: a mark is painted over two frames, about 3 to 8 ms each with the processor slowed four times, and 40 on screen add about half a millisecond a frame. Battle's marks are drawn by the same code and come out exactly as before.
- Royale: sudden death that starts while a circle is on the move closes on a spot you can walk to and stand on. It had closed on wherever the circle's middle was at that moment, which was in deep water, in a wall or on a cut-off islet 1 time in 11.

## 1.111.0: Fixes from a review of the Royale's storm, endgame and spectating, and of its loot and held items

- Royale: when you and a rival go out on the same tick (the storm takes you both, or one blast does), your place is worked out as the crown is: the one with more KOs is ahead, and a tie is yours. Every such rival had counted as ahead of you, which cost you a place on the card and in your record.
- Royale: once a match is decided the storm stops where it is. Behind the result card it had gone on announcing circles, supply drops, a raid and "Overtime!", with the raid's cries.
- Royale: Shell Bell gives back an eighth of the damage, as it says, on every move. It had rounded up on each hit, so a beam's five small hits or a combo's three gave back up to a third. This goes for rivals' Pokémon too.
- Royale: the bag's line for a held item reads as a sentence ("Give it to a Pokémon to hold: Fire moves +20%."). For 20 of the 25 it had read "it Fire moves +20%.".
- Docs: these release notes moved here from the README, which had grown to 208 KB; the README now describes the game as it is. ASSETS, HOSTING and ROYALE_SPLIT are brought up to date.

## 1.110.0: Fixes from a review of the Royale's wild Pokémon and of levelling, evolution and moves, each as a whole

- Royale: backing off from a wild Pokémon that shows a red ! now lets you go whichever way you came at it. It measured from where it first saw you, so while you reacted you kept closing in, and walking at it up or down the screen you were never let go. In the tests, turning back after 250 to 333 ms now gets you away about every time (it had been half the time); standing still or walking on still never does.
- Royale: a ball you throw at a wild Pokémon goes to that one, not to a healthy one or a rival's Pokémon standing beside it. In the tests 26% of balls at a weakened Pokémon in a flock had opened on a neighbour, and a rival's Pokémon beside it had wasted 13 of 96 balls (CAN'T CATCH THAT!).
- Royale: the catch chance shown is the one used even if you stop sneaking while the ball flies. The bonus for sneaking up in tall grass was worked out when the ball landed, so letting go of the stick to watch the throw cut a 94% catch to 71%.
- Royale: the raid bird waits 3 s after it lands before it picks a fight on its own, as other wild Pokémon warn you first. It had landed beside a trainer and hit at once, taking up to 81% of a Pokémon's HP from someone running away. Hitting it still starts the fight at once.
- Royale: Confuse Ray now works on Normal types, and Supersonic, Sing and Glare on Ghost types, as in the main games. Each had shown NO EFFECT and lost you the cast and its 4.5 s wait, with no warning on the button: Confuse Ray missed 21 of the Royale's 144 species, among them the common Pidgey, Rattata and Spearow. Thunder Wave still does nothing to a Ground type. Rivals can now use these moves on your Normal and Ghost types too.
- Royale: a badly poisoned Pokémon (Toxic) starts again from the first, small bite after a rest in its ball, as in the main games. It had come back out at the bite it had reached: at full HP after 20 s in the ball it fainted in 8.7 s; now in 14.7 s, the same as a fresh Toxic.

## 1.109.0: Fixes from a review of the Royale's computer trainers and of your items and Pokémon, each as a whole

- Royale: with a fainted Pokémon out and one that can fight in your party or pen, that one now always comes out after the usual moment, as after a faint. Three ways had left you with no Pokémon out until you swapped by hand: a Revive used on a Pokémon in its ball (on the bench, or in the pen from the POKÉMON screen) while the one out was down; TO PEN on your last Pokémon that could fight; and releasing it on the POKÉMON screen and closing the screen without bringing one in (V in the field already brought one in). In the tests the fainted one had stayed out for 5 to 10 s and on; now the fighter is out 50 ticks after you close the screen. This holds too when you swap your last fighter for a fainted Pokémon in the pen (the screen asks you to choose twice): the fighter comes back out.
- Royale: a rival you have not hit no longer walks into the building you are in to fetch its item ball and fight you there. You lose a chasing rival at a door unless you hit it in the last 8 s, but its look round for loot could still pick the ball in your building. In the tests that happened in 7 of 10 runs; now in none. Rivals still go in for loot in every other building.
- Royale: the 5 s of mercy after a rival knocks out one of your Pokémon is no longer ended by a shot of yours still in the air. Only your hits from 1.25 s after the faint on count as hitting back. In the tests 2 of 18 faints had lost their mercy that way, and the rival shot at you again within 5 s; now none.
- Royale: a computer trainer healing on a Pokémon Center mat no longer fights from it. Each move it made cancelled its own heal, so a hurt rival stood on the mat for 29.7 s of 30, shooting, and never healed. Now it heals in about 2 s and then fights on.
- Royale: a rival fighting you keeps its usual distance when you sneak. It had read you as farther off than you were, so it came about a quarter closer (162 px against 215), where its shots hit more often. Its spacing against wild Pokémon was off in the same way and is fixed too.

## 1.108.0: Fixes from a code review of 1.105 to 1.107

- Online: after the host's page stops for a moment, a press the guest made in the gap is played in full and then the host jumps straight on to the guest's present. Since 1.105.0 the host had stopped its jump at that press and caught up the rest of the gap two ticks at a time, so for about 23 ticks the guest's controls were played up to 0.9 s late (in 9 of 10 test runs); now none are.
- Royale: a Pokémon that faints again within half a second of a Revive or a Pokémon Center starts its 45 seconds afresh. The count from before had been cleared only at the next half-second check, so it came round in under 5 s (in the test, at 1 to 29 ticks after the Revive).
- A new match with a different team: the last team's sprite files still waiting to download no longer go ahead of the new team's. In the test all 6 of them had started before the new team's first.
- The 3D models that VIEW: 3D stored in the browser from 1.101.0 to 1.105.0 (18 files, about 280 KB) are deleted the next time the game opens. They had stayed for up to 60 days.
- A tab from before 1.106.0 still open during the update can no longer save the 3D code back into the offline copy. The service worker had deleted it only once, when it took over.
- The credits say "These sounds are official game assets", as the models are gone. The README, docs/HOSTING.md (the sounds are 37 files, about 1.1 MB, not 376 KB), docs/ROYALE_SPLIT.md and four tool READMEs no longer describe the 3D view as current.
- README: the notes from 1.99.0 and 1.105.0 are put right where they claimed more than the game does.

## 1.107.0: Fixes from a code review of 1.98 to 1.104

- Royale: your poison or burn ticking on a rival's Pokémon no longer counts as a fresh hit for the bots. Since 1.99.0 each tick had. A rival that knocked out your Pokémon while it carried your poison fired again 0.65 to 1.8 s later, though it owes you 5 seconds of mercy. A second rival whose Pokémon carried your poison could hunt you for as long as the poison lasted (up to 19 s of 21 in the test), though only one rival hunts you at a time. Now the mercy holds for its 5 s in all six test cases, and the second rival lets you go after 5 s, as before 1.99.0. Your poison still counts you for an assist.
- Royale: a bot just off your screen no longer leaps, flies or digs at a trainer near you. Its landing blast could hit your Pokémon with no ring drawn, as little as 0.17 s after the bot came into view. In the test, with Dig, Fly and Body Slam from 120 px past the edge, it cast 20 times out of 20; now none. At a target far off screen it casts as before.
- Royale: storm lightning caught by the POKÉMON screen or the pause card holds its shape. It had been drawn in a new random shape every frame (300 shapes in 5 s in the test; now 1). In play it still crackles, once a game tick.
- README: the notes from 1.98.0, 1.99.0, 1.102.0 and 1.103.0 are put right where they claimed more than the game does.

## 1.106.0: The 3D view taken out

- The Royale's VIEW now switches between STACKED and FLAT. The stacked view already gives the island its depth from the game's own pixel art, so the 3D view went: its module (`js/hd2d.js`), the Three.js bundle it ran on (`assets/vendor/three/`), the 17 ripped building, lamp, statue and airship models (`assets/models/`) and the tools that made them (`tools/three_bundle.mjs`, `tools/models/`), about 1 MB in all. Settings no longer has 3D CAMERA, and the credits no longer list Three.js or the model rips.
- A save that had VIEW: 3D opens the Royale on STACKED. The service worker drops any saved copy of the 3D code from the browser (since 1.108.0 also one a page from before 1.106.0, still open, asks for again), and since 1.108.0 the page drops the models it had stored.

## 1.105.0: Fixes from a code review of 1.88 to 1.97

- Royale: after a Revive or a Pokémon Center, the Pokémon you have out starts its 45-second count afresh if it faints again. It had kept the time it had lain fainted before: in the test, revived after 40 s down, it came round 4.8 s after its next faint; now after 44.8 s, as without the Revive. The bots' Pokémon too.
- Royale: a wild Pokémon set on you that stands under the HUD (the item bag, the move bar, a touch button) walks out toward you, as a trainer's Pokémon does since 1.92.0. It had stayed there unseen and did not fire. In the test on a landscape phone, a ranged wild under the item bag had neither moved nor fired in 10 s; now it walks out in under a third of a second and fires.
- On a device set to reduce motion, the SHAKE it turns off is no longer written into your save or a save code. Opened later on a device without reduce motion, or from such a save code, SHAKE had stayed off though you never chose that; now it is on, for a save made from 1.105.0 on (one that 1.95.0 to 1.104.0 had already written that way still opens with SHAKE off). A SHAKE you chose in Settings is kept as before, and so is an OFF chosen before 1.95.0.
- Royale: while a ball is on the wild Pokémon you locked, the bag's BALLS card says "A BALL IS ON IT: WAIT", and the item bar shows no catch chance on another wild. The card had offered THROW AT the next wild in reach, and pressing it said "A ball is on it: wait".
- Online: the guest's own team's sprite sheets go first, as the host's do. Since 1.92.0 the guest had marked the host's team as its own. Each match now starts with no earlier team marked (and since 1.108.0 that team's files still waiting no longer go first). When the downloads are busy, your team waits first and in team order, then the rival's (the one it has out is moved up at once); each Pokémon had gone to the very front, so the rival's came ahead of yours, last one first.
- Online: a basic attack the guest taps while the host's page is stopped (switched away, or a long freeze) reaches the host. The catch-up 1.91.0 added after such a stop could jump past a short tap; it now stops at any new press. In the test, with the host stopped for 0.9 s and the guest tapping 0.15 to 0.45 s into it, 6 of 10 taps were lost; now none.
- README: the notes from 1.73.0, 1.88.0, 1.90.0, 1.93.0, 1.96.0 and 1.97.0 are put right where they claimed more than the game does, and those from 1.92.0 and 1.95.0 point to these fixes.

## 1.104.0: Fixes from a code review of 1.0 to 1.9

- Battle: the CPU's close-range shots, volleys, status shots (Sleep Powder, Glare and the like) and charges wind up a moment longer, as its strikes have since 1.72.0, so that from its first sign to the hit takes as long as its strike: 0.33 s on Easy, 0.27 s on Normal and 0.2 s on Hard. From 50 px they had landed 0.15 to 0.23 s after the first sign (Ember 9 frames, Take Down 14); now Ember takes 20 frames and Take Down 21 on Easy. From farther off nothing changes, as the flight already gives you the time.
- Battle: after you land from Fly, a leap or Dig, the CPU waits a person's reaction time before it picks a move. It had picked one on the very frame you could be hit again; now after a median of 32 frames on Easy, 19 on Normal and 15 on Hard.
- Battle: the CPU takes a reaction time to see your Protect, as it does everything else, so in the first 1/3 s on Normal it may still swing into it. It had stopped attacking on the frame the shield went up.
- Battle, a stand-in player who reacts in 250 ms give or take 80, over 240 fights with the three changes above: the damage you take a minute fell from 200 to 169 on Easy, 280 to 258 on Normal and 365 to 338 on Hard, and the share of the CPU's hits you could have rolled clear of rose from 41% to 46% (shots 46% to 53%, charges 44% to 50%). On Easy, CPU hits that land under 0.33 s after their first sign fell from 23% to 6%. The stand-in wins 100% on Easy, 99% on Normal (98% before) and 86% on Hard (81%).
- Battle: two equal beams that clash fizzle out where they met. They had locked again straight away, four times in a row: 5.7 s of BEAM CLASH! in a Venusaur mirror, with neither side able to act; now one clash of 1.3 s.
- Battle: a rock between two beams stops them clashing; each beam chips the rock instead, and they meet once it breaks. They had locked straight through it with the rock untouched.
- Battle: a held Potion also works when burn, poison, burning ground or a hazard takes health below a third. It had waited for a hit (in the test a burn took a Pokémon from 40% to 27% with the Potion unused, so the next big hit could knock it out; now it heals at a third and ends at 57%).
- Battle: a Pokémon put to sleep or frozen as it takes off or lands with Fly, Dig or a leap drops to the ground. It had hung half off the ground for the whole sleep, and then finished the old move.
- Battle: when both last Pokémon fall on the same frame, you win, as in the Royale; it had always gone to the CPU. Online it is unchanged.
- Battle: the result card credits a knockout to the Pokémon that dealt the hit, as it does the damage. A shot or delayed blast that landed after its user was switched out had credited the Pokémon that came in.
- Battle: a rock breaks on the hit that should break it. Ten 0.3 hits had left a 3 HP rock standing on a rounding error.
- Menu: every press of SOUND plays a sound at the new level. After six quick presses the preview had gone quiet (in the test, 3 of 9 presses that left sound on were silent; now none).
- Draft: on the result card the ring, Enter and A start on REMATCH, as the README says. They had started on NEW DRAFT, which threw the draft away; NEW DRAFT is still on the card.
- Ladder: REMATCH keeps the Pokémon that filled your empty team slots at random. They had been drawn again for every rematch (3 rematches out of 3 in the test; now none).
- Royale: its battle music follows the Royale's own difficulty. It had taken the last 1v1 fight's: after the ladder's Champion, a Normal Royale played the Final Battle.
- Controller: the ring can reach the UNDO button on the Random team note, from the buttons under it; it had skipped over the note.
- Settings: the version check reuses its answer for 10 minutes (3 visits to Settings had downloaded the page 3 times; now once), and an answer that comes back after a newer check is dropped.
- Text: Menu on a controller closes an open panel; TEXT SIZE grows the bottom bar less; the music also drops under the How to fight card; which fights get the bigger battle themes; the Guard Amulet also shortens freezing; a leap goes where you aimed and cannot be steered; a critter drops its pick-up when beaten; equal beams fizzle out and a rock stops a clash.

## 1.103.0: Fixes from a code review of 1.10 to 1.14

- Royale: a foe's Dig, Dive, Phantom Force or Shadow Force shows its ring where it will come up while it winds up (not while it is underground). Nothing had been drawn (in the test: no ring before, now one). A bot off your screen shows no ring; since 1.107.0 it does not dig, leap or fly at a spot whose blast reaches your screen.
- Royale: a foe's leap or flight ring sits where it will land, cut short at its reach or off a wall as the move is. Aimed past its reach, the ring had been drawn where it aimed (in the test, with a 250 px reach: 50 px off at 300 px and 90 px off at 340 px; now on the spot each time).
- Royale: a bot just off your screen no longer fires a beam, cone, blast or charge at another trainer that reaches onto your screen, where its wind-up was out of sight (Solar Beam from 100 px past the edge: 20 casts out of 20 before, now none; on screen, or far away, all 20 as before). A leap, flight or dig, which ends in a blast, still could until 1.107.0.
- Royale: indoors, the rule that nothing opens fire on you from off your screen holds too. A room can be bigger than a phone's view (a gym is 384 px wide; the phone showed 260), and a rival out of sight in it had fired at you 20 times out of 20, with a 6-frame wind-up; now it waits till it is on screen.
- Royale: a trainer pushed past a room's doorway stays in the doorway. The space around a room reads as deep water, so they had swum out of the room (in the test, 41 px below the doorway and drifting off); now they stay put.
- Online: a join that fails before the match starts leaves the room open, with "Your rival could not connect", so the same code works again; a join that hangs frees it after 20 s. The room had closed ("No room with that code" for the second try), and a hung join kept it full ("That room already has two players").
- Online: the guest's screen no longer rolls you while your own beam is going (the host does not): at 100 ms each way it had rolled you 81 px and snapped you back; now you stay rooted, as on the host.
- Online: a match that ends while the pause card is open closes the card, so the result card and its buttons get the keys and the controller. The card had stayed up over the result on both screens.
- Online: the fight goes on under the pause card, and now its effects and screen shake do too. They had frozen in place till you closed the card (in the test, an effect and a shake were both still there after a second under the card; now both had run out).
- Online: one REMATCH per result. A second press, or one that arrives while a match is on, counts for nothing; a double press had left the host saying "Your rival wants a rematch!" after the next match, and a REMATCH there started a match the rival had not asked for.
- Online: a REMATCH keeps the host's random team slots and a random arena, as offline (in the test the host's team and arena had changed at each rematch; now all three matches were the same).
- Online: the guest takes the host's effect and event lists only as lists of objects, and caps their counts. A bad message had thrown on every frame (150 errors in 2.5 s of the test; now none).
- Crossover fighters: a charge ultimate's blasts get their pixelfx explosion, and their moves no longer get Mystery Dungeon cast art in 1v1 and online (2 of the 4 moves of the fighter in the test had played it; now none), as the README says.
- Effects: the GPU heal glow lasts 70 match ticks; it had lasted 70 drawn frames, so half as long on a 144 Hz screen.
- Effects: a pixelfx file that loads without the library in it counts as not loaded, and the plain effects play. Every crossover hit had thrown an error, once a frame (120 errors in 2 s in the test; now none).
- README: a trainer knocked off a mount over open water stays and swims; the minimap shows everyone once five rivals are left (six trainers with you); a bot's reaction time to a shot is now 9 to 15 frames; and the Street Fighter fighter's name is Sakura Kasugano.

## 1.102.0: Fixes from a code review of 1.15 to 1.19

- Royale: when your trainer and the last other trainer go out on the same tick and the crown is yours, it is saved as a win. It had been saved as 2nd place, under a victory screen (in the test: 0 wins and best 2nd before, now 1 win and best 1st).
- Royale: a roll keeps status shots (Sleep Powder, Thunder Wave and the like) off your Pokémon, as it does every other shot. In the test, a Sleep Powder hit it while rolling; now it says DODGE.
- Royale: tapping the results card after a win no longer swaps or releases the Pokémon on the party bar under it (2 taps had made 2 swaps; now none).
- Royale: a Pokémon caught while your whole party has fainted goes out at once. It had stayed in the pen, leaving you with nothing out (0 HP out in the test; now the new Rattata, at 53 HP).
- Royale: with reduced motion on, the evolution scene fades from one form to the other once instead of flickering between them (26 swaps in the test, now 1), and its flash, the loot glow and the bobbing of dropped items stay still.
- Royale: once the match has been over for 4 seconds, the screen is redrawn 10 times a second, not every frame, as on the pause card (121 redraws in 2 seconds before, now 20), which saves a phone's battery. The island goes on moving at full speed and is shown at 10 frames a second.
- Royale: BEST LV on the results card counts the Pokémon in your pen as well as your party.
- Royale: quitting from the pause card while the Pokémon screen is open no longer hides the stick and buttons in the next match on a phone.
- Royale: a dash move hits a trainer on a flying mount where they are drawn, up in the air, and knocks them off (in the test, from 70 and 100 px to the side: missed both times, now hit both times).
- Royale: while a ball is on your locked wild Pokémon, another ball waits ("A ball is on it: wait") instead of flying at a different wild Pokémon nearby (in the test one ball had gone at the other one; now none, and all 9 balls are kept).
- Royale: an Abra or Kadabra that breaks out of a ball stays dazed for its second or so, like any other, then runs off on foot and cannot teleport for about 6 seconds (its wait to teleport does not count down while it is dazed). It had teleported at once.
- Royale: a wild Pokémon that is spawned as a lower form, to suit the trainers' levels, takes that form's temper: a red Gyarados turned into a Magikarp no longer hunts trainers.
- Royale: the raid boss leaves alone a trainer five or more levels below it, as the README says; it had gone for one exactly five below (now it leaves them alone; four below, it still comes for you).
- Royale: you cannot get on a mount while your Pokémon is using a move ("Not while it uses a move"); getting on had cut the move short.
- README: a raid boss hits a trainer's Pokémon at 60%, softer than other wild Pokémon, not harder.

## 1.101.0: Fixes from a code review of 1.20 to 1.24

- 3D view: no more holes in the ground at the edge of a wide screen. It kept at most 24 pieces of ground, even when more were on screen; at 1920×1080 with the camera pulled back after a knockout, a strip of 3% of the screen showed bare background. Now pieces on screen are never dropped (34 were kept in the same test, and no strip).
- 3D view: when a building's model finished loading, every piece of ground was thrown away and rebuilt, so the island blinked in and out while the models came in (6 times in the first 26 seconds of the test, down to 2 pieces at one point). Now the pieces stay and are redrawn in place (none blinked out).
- 3D view: a building that comes down leaves its heap of rubble, as in the 2D views; it had left bare ground.
- 3D view: sprites and textures that are no longer drawn are freed from the graphics card with their batches (6 of 6 in the test; none had been), and the lighter setting frees the blur and bloom it no longer uses (11 textures).
- 3D view: quitting a Royale hides the 3D layers and drops their pieces of ground; they had stayed behind the menu and the next 1v1.
- 3D view: the buildings' models and their list go through the game's own download cache, so a 3D view that was used online loads them offline too (the 7 models it had seen, where before not even the list loaded and no building had a model).
- 3D view: when it cannot start (no WebGL, or its files did not load), VIEW says 3D (UNAVAILABLE), the tilt setting is hidden, a line in the match says the flat view is shown instead, and choosing VIEW: 3D again tries again. Before, it said VIEW: 3D and never tried again in that visit.
- 3D view: it waits 4 seconds after it first shows before judging whether it runs too slowly, so loading the island no longer counts against it.
- 3D view: swaying trees and grass move as one, instead of each corner taking its own phase.
- 3D view: your own see-through outline no longer shows your trainer's or Pokémon's legs through the sea while wading.
- Sounds: if the list of ripped sounds fails to load, it is asked for again 20 seconds later. Before, one failure kept them silent for the rest of the visit (in the test, 0 sounds; now 44 at the next sound).
- Tools: running `tools/hgss/build_hgss_strip.py` again keeps the town pieces under its strip (it had cut the atlas off and lost all 10), moving them down when the strip grows; `tools/town/town_sprites.py` works out where the atlas ends instead of assuming it; `tools/models/import_models.py` reminds you to bump the models' version so players' kept copies are replaced.
- README: the HGSS walking sheets are still used by the 1v1 stadium's crowd; the trees and boulders are drawn at several sizes; two-storey houses and landmarks have no model; Emerald's Knock Off sound plays when a trainer is knocked off a ride; the Three.js bundle loads only once VIEW is set to 3D.

## 1.100.0: Fixes from a code review of 1.25 to 1.29

- Battle: the computer meets your beam with its own, and times its ultimate on your wind-up, only once the wind-up has been on screen for a person's reaction time, as for everything else it reacts to. In the test, on Hard with a beam and a shot of the same type and power, it had picked the beam every time on a wind-up 2 ticks old; now half the time, the same as with no wind-up, and every time once the wind-up is 18 ticks old. On Normal it had fired its ultimate every time on a 2-tick wind-up; now 18%, as with none (20%). Win rates for the stand-in casual player did not move beyond noise: 1,000 fights each, Normal 78% before and after, Hard 36% before and 38% after.
- Battle: soaked belongs to the Pokémon that was hit. Switched in, or sent out after a knockout, the next one had come out still soaked (239 and 170 ticks in the test) and took a SURGE from an Electric move it never earned; now it comes out dry. Stepping out of a water patch now leaves a Pokémon soaked for 4 seconds, as How to play says; it had dried at once.
- Battle: a dodge pressed exactly 13 ticks before it is back says NO DASH!. It had neither gone nor said anything.
- Battle: Dragon hits on the Ice arena char the ice instead of melting into water puddles. Only Fire melts it.
- Battle: a shake adds up tick by tick, so at 30 fps two ticks of a beam shake as hard as at 60 (0.06 in the test, where it had been 0.03 and a beam all but stopped shaking).
- Battle: words that pop up at the same spot (NO DASH! with a move's name, say) stack 18 px apart instead of covering each other (0 px apart in the test).
- Battle: with the device set to reduce motion, the combo counter no longer swells on each hit (it had grown to 140%).
- Royale: computer trainers wade only where the path itself does. A straight line across a shallow bay had always been taken; in the test, over 150 trips with a shallow bay between start and end, every one had waded straight across (82 px of water a trip on average); now the path search decides, and they wade 39 px a trip and arrive sooner on average (451 ticks against 459).
- Royale: the water looks the same at 30 fps as at 60. Each catch-up step works as of its own tick: in the test at 30 fps only 20 of 40 still bodies had sent out rings (the rest twice as often), a shot's trail was pushed twice on the same spot, and a moving Pokémon's wake was a quarter weaker and rang as if it stood still. Now all match 60 fps.
- Royale: on a screen wider than the water grid (40 tiles, about a 3440 px window with the far camera), the grid is no longer re-laid every frame when nothing moved (5 ms a frame in the test; now none).
- README: a Hard computer reacts after about a quarter of a second, not a fifth; current win rates; a red wild Pokémon gives up about five seconds after its first attack; an ultimate's name is in gold; a few shakes are set outside `FEEL`.
- Checked and left as it is: the computer still thinks during freeze frames and the READY/GO count, and those choices are thrown away. That only ever helps the player, and the difficulty was tuned with it in place.

## 1.99.0: Fixes from code reviews of 1.30 to 1.40

- Royale: when a building falls, the item ball inside it lands in the rubble, where you can pick it up. It had stayed behind the dead door, still on the maps but out of reach, while a new ball appeared in the rubble: in the test a Pokémon Center with one ball inside left it behind the door and added another. Now nothing is left behind, the ball is in the rubble, and the island has no extra ball. A building already emptied drops nothing.
- Royale: a rival's status move (Toxic, for one) landing on your Pokémon raises UNDER ATTACK and counts that rival for an assist, as a hit does, and each poison tick keeps the assist fresh. In the test neither had happened; now both do. (Until 1.107.0 the ticks also counted as fresh hits for the bots, which ended a rival's 5 seconds of mercy and let a second rival hunt you; now they count only for the assist, and for which rivals hold fire once your Pokémon is knocked out.)
- Royale: with the device set to reduce motion, storm lightning no longer flashes the whole screen (in the test 38 of 60 frames had flashed; now none, and 30 of 69 without the setting). The flash fades by game time, the same on every screen rate, so it holds while the game waits (the POKÉMON screen, the pause card); since 1.107.0 the bolt holds its shape then too, where it had taken a new one every frame. The dashed glide line stands still.
- Royale: knocked out by the storm counts as any knockout: your waypoint goes, a controller buzzes, and whoever hurt you in the last 15 seconds is named ("The storm got you (assist: Tuber)"). In the test the waypoint had stayed and the controller had not buzzed.
- Royale: the wading tip and How to play say deep water can be swum, slower still, or crossed riding a Pokémon that can carry you. They had said it needs such a Pokémon, true only until 1.39.0. How to play also says wild Pokémon keep pace with the trainers' levels, not that they grow stronger as the storm closes in.
- Royale, 3D view: a damaged building shows its cracks on the front, as in the 2D views, on houses drawn from models too. It had looked untouched until it fell.
- Royale: a confused wild Pokémon that hurts itself stops at 1 HP, as poison and burns do, so you can still catch it. In the test one at 1 HP fainted.
- Royale, on a 90 Hz or faster screen: the parachute drop is drawn between game steps like everything else, so your trainer no longer shakes against the sliding camera. In the test, halfway between two steps the falling trainer had been 1.8 px across and 1.7 px up from where it should be on screen; now 0.
- Royale: the camera no longer shakes under the POKÉMON screen. The match waits while it is open, so a shake from a hit just before stayed at full strength (12 in the test) until the screen closed; now none.
- Royale, stacked view turned: things no longer hop on a ground shock there, as that view draws no ridge for them to ride (4.6 px in the test; now 0, and still 4.6 unturned).
- Battle: the result screen keeps drawing at full rate while confetti is still falling (74 frames in 1.5 s in the test; it had dropped to 14, 10 a second, and the confetti stuttered). Without confetti it still drops to 10 a second, to save battery.
- Battle: with the device set to reduce motion, the stadium crowd cheers without hopping (it had hopped in 1,357 frames of the test; now none).
- README: wild Pokémon number about 190 and are held to the trainers' levels; CAMERA is on the pause card too, names grow less than the world, and a lock lets go past the screen's edge; wild Pokémon left far below the trainers' levels are cleared away out of sight; deep water needed Lapras or Gyarados only until 1.39.0; raid bosses do not hold on at 1 HP but the easier catch, the curve and the daze work on them; cloud shadows have a half-dark edge band, not a checker; GPU effects draw at one pixel per two world pixels.
- Checked and left as it is: the cloud shade's tile store (96 tiles) holds every tile in view even pulled back after a knockout on a 2560 x 1440 screen (9 tiles made in 2 s, as with more room).

## 1.98.0: Fixes from a code review of 1.41 to 1.45

- Royale: on the POKÉMON screen, the Pokémon you just sent out can be swapped with one in the pen a second later, with the screen still open. The match waits while the screen is open, and the wait after a switch had waited too, so SWAP said "You switched a moment ago: wait a little" until you closed the screen; now it says "Charmander came out a moment ago: wait a second", and in the test the swap went through 2 seconds later. A move the Pokémon out is in the middle of no longer stops a swap or a send-out from the screen either: it is dropped, as a switch drops it. That had said "You switched a moment ago" or "Not just now" with no wait to run out.
- Royale: locked onto a Pokémon you released, a ball is not thrown: it says "You let it go: it won’t come back to you", the bag's BALLS card says YOU LET IT GO, and the item bar shows no catch chance on it. In the test the bar had shown a chance, and the ball went at the wild Pokémon beside it. A ball at a wild Pokémon you locked onto goes at that one or not at all: one just out of reach says "Too far to throw: get closer". The ball had gone at another one in reach beside it.
- Royale, with a controller or the arrow keys: with a SWAP waiting on the POKÉMON screen, the D-pad and the arrows pass over Pokémon on the same side and stop only where the swap can go, or back on the Pokémon you pressed SWAP on (A there drops the swap and sends it out). In the test, SWAP on a party Pokémon and one press down had stopped on the next one in the party, and A dropped the swap and sent that one out; now it stops on the pen Pokémon and A makes the swap.
- Royale: a Pokémon Center's mat starts its heal for a fainted or hurt Pokémon in your pen too, as the heal covers the pen. It had started only for you or your party: in the test a fainted Pidgey in the pen stayed at 0 HP on the mat; now it is healed within 2 seconds, and the feed says "Your Pokémon are fully healed!".
- Royale, on a touch screen: a tap on the card of the Pokémon that is out says "Hold to release Charmander" whenever it may go, with a party of one and a fighter in the pen too. It had said so only with two or more in the party.
- Royale: supply drops show on the big map and the minimap wherever they land, and the feed says to look at your map. Like any item ball, they had shown only within 1,000 px of you or once you had been near: in the test none of four drops over 1,000 px away showed on either.
- README: the raid boss is five levels above the middle trainer, from 15 to 28 (since 1.67.0), not eight above, from 18 to 30; the airship's fin-tip lights shine steadily and only the tail strobe and the beacon blink; with a free party slot the pen's best just joins the party; and How to play names every kind of mount.

## 1.97.0: Fixes from a code review of 1.46 to 1.50

- Royale: go from the POKÉMON tab to the bag (RB with a controller, or the BAG tab) and an item goes on the Pokémon you had chosen there, if it helps that one, as the tab's hint says ("RB opens your bag: use an item on Squirtle"). It had gone on whichever the bag thought best: in the test a Potion meant for Squirtle at 60% HP went on a Charmander at 30%.
- Royale: the bag's BALLS card says when a ball would not go: TOO STRONG for a raid Pokémon not yet knocked below the gold mark, NO ROOM with your party and pen full. A, Enter or the big button then keeps the bag open and says why. The card had said A SURE CATCH (ABOUT 1% for the raid boss), and the button closed the bag only for the throw to be refused.
- Royale: the town card names a town once you are on its lawn (or a landmark once you are close round it), and the map's WHERE names a town once you are on its lawn (near a landmark it gives the nearest town). They had used a circle as wide as the town, which for a city 46 cells wide reached up to 30 cells past the north edge of its lawn. In the test, 6 cells past that edge, the card came up and the map named the city; now there is no card and the map says "Near Saffron City · 14 m".
- Royale, on a phone: a town's card held back by a tip, a move card or UNDER ATTACK waits for as long as you are still in the town, up to 20 seconds. It had been dropped after six: in the test, held back for seven seconds, it never showed; now it shows as soon as UNDER ATTACK clears.
- Royale: R, the drinks slot and the bag offer a drink only when you are short of HP as your card shows it (rounded up). The storm takes a fraction of a point each frame, so at 99.7 HP (shown as 100/100) R drank a Fresh Water for +0 HP. The bag's drink card shows your HP rounded up too.
- On a device set to reduce motion, more pulses hold still: in the Royale's bag the outlines and the green and blue bars that show what an item would heal, the + on a resting Pokémon's party card, the gold marker over your head, and on the big map the ring round you and the rings where trainers fight. In the test the bag's gold outlines took 20 shades in a second and a quarter; now 4 fixed ones.

## 1.96.0: Fixes from a code review of 1.51 to 1.55

- Royale, VIEW: 3D: a house or a tree in front of a rival or a Pokémon near the middle of the screen dithers away round them, as it does round you (up to four at a time, the nearest the middle). Since 1.55 the flat and stacked views made trees and houses see-through over them, but the 3D view did nothing, so a rival behind a house could fight you unseen. A sneaking trainer still stays hidden.
- Royale: QUIT on the airship or on the way down leaves at once and counts nothing, as this README said. It had asked LEAVE? COUNTS AS OUT, and a second press put the match into your record as out in last place.
- Royale, with a controller: let go of L3 while the game is paused or a screen is open, and the sneak ends when you come back. It had stayed on until you pressed and let go of L3 again.
- Royale, with a controller or the arrow keys: with a swap waiting in the Pokémon screen, the cursor also stops on a free slot that can take the Pokémon (MOVE HERE, outlined in gold), and A or Enter moves it there. Only a tap or a click could reach a free slot, so a controller could not put a party Pokémon in the pen while the pen held one or two.
- Royale, with a controller: the tips that tell you to roll (a rival far above your level, and the few seconds rivals hold fire after beating your Pokémon) say A, the roll button. They had said B, which heals.
- Royale, on a phone: the item bar and the tips move as soon as the Pokémon screen hides or shows the stick. The stick's place was looked up only twice a second, so for up to half a second they kept to where it had been.
- On a device set to reduce motion, five more pulses hold still: in the Royale the spot you are gliding to, the UNDER ATTACK! banner, the gold ring under you and the MOVE HERE slots in the Pokémon screen; in Battle the ring round a wild critter you aim at and the dashed ring where the supply box is about to drop.

## 1.95.0: Fixes from a code review of 1.56 to 1.60

- Royale: a raid boss that is not down yet gets no catch chance on the item bar, and a ball from the bar goes at another wild Pokémon in reach first. The bar had shown a chance for the boss (100% for a Master Ball), and the throw was then refused with "Too strong to catch". In the test, with the boss at 38% HP on one side of you and a wild Pokémon on the other, the ball now goes at the wild one; with the boss alone, the bar shows no chance and the throw still says why.
- On a device set to reduce motion, SHAKE starts off unless you chose it in Settings. 1.57 meant to keep a choice you had saved, but every save holds SHAKE, so anyone who had saved anything (a team, a match) kept the shake on. In the test, an older save opened with reduce motion now starts with SHAKE off; turned on in Settings, it stays on after a reload.
- Royale, on a computer: a fainted Pokémon's move bar no longer shows a frozen cooldown number. 1.58 had fixed this only on the touch buttons.
- Royale, with a controller: the messages about no Revive, a full party and pen, a free party slot and swapping name the controller's buttons (View, LB / RB, choose). They had said Tab, Q/E, "press 1-3" or "click".
- Royale, with a controller: the chip while you watch another trainer says "B or Menu: back". It had said Menu leaves, but Menu goes back to the result card, as B and Esc do.
- Menu, with the keyboard: after Remove from team on a Pokémon's page opened from a team slot, focus goes to that slot, which now holds the next Pokémon or is empty. The slot had been rebuilt, so focus was lost and the next Tab started again from the top of the page.
- Royale: a shiny wild Pokémon shows its temper too: "★ ▲ Lv 5" in red for one that attacks on sight. The star had taken the mark's place, and its gold the colour's.
- Royale, on a device set to reduce motion: the legendary's star and your waypoint's ring on the big map hold still, as on the minimap.
- Royale, watching another trainer: when the one you watch falls to the storm or a wild Pokémon, the camera moves on to the next trainer in the roster after them. It had gone back to the first one still in. When a trainer beats them, you still watch the winner.

## 1.94.0: Fixes from a code review of 1.61 to 1.65

- Royale: the gold ring that shows which wild Pokémon a ball from your bag will go at now always shows. It is drawn round that Pokémon's catch chance, under its label. But when two stood side by side, only one kept its label, chosen by other rules (any damage, a red !, fighting anyone), so the ring was often on neither and the chance you saw was the other one's. Now the one the ball goes at keeps its label, after the one you are locked on to. In a test of 36 pairs side by side on a computer (one asleep, hurt to half, or showing a red !), the ring showed for 6 before and for all 36 now.
- Royale, the Pokémon screen: the warning before a fainted Pokémon takes a healthy one's place names the right one to choose again. If you started with SWAP on the healthy one, it had told you to choose that one again, which did nothing (and SWAP then cancelled). Now it says to choose the fainted one again, and doing so swaps. A second fainted one gets its own warning; it had swapped in with none.
- Royale, on a phone: the tips about a wild Pokémon on screen (the first one you meet, a sleeping one, a red or blue level) come only once it is on your screen, and are dropped once it has left. They had used boxes wider than an upright phone shows. In the test, the tip came for a wild Pokémon 200 px to your side, where the screen shows 130 px; now it waits until one is in sight.
- Royale: a move card you left alone comes back on the POKÉMON tab however you get there. From the map (N, then Tab) it had not; it came back only once you closed the screen and opened your Pokémon again.
- Royale: the type and status tags on your card grow with its other small words. 1.63 said they grew by 2 px, but they grew by 1, so on an upright phone they were 7.2 px tall on screen. Now they are 8 px.
- Royale: with the 3D view turned off as too slow, a press of VIEW tries 3D again, as the news line says. It had gone on to FLAT, three presses away from 3D. 3D CAMERA is hidden while 3D is off.
- Royale, stacked view with the camera turned: your walk follows a camera turn at once, however slow the frame. A quarter turn in a frame of 72 ms or more had looked like the jump in or out of a building, so the key or stick kept walking the old way until you let go. Through a door you still keep walking the same way.

## 1.93.0: Fixes from a code review of 1.66 to 1.70

- Royale: the Pokémon you had out comes round too. 1.68 said a fainted Pokémon comes round after 45 seconds with no trainer fighting you, but only ones already back in their ball did. Everyone starts with one Pokémon, so a starter knocked out with no other stayed down for the rest of the match. Now it gets up at your side with 15% of its HP ("Charmander came round"), and your card counts down to it. In the test a lone starter knocked out came round at 45 s; before, not in 60 s. With two or three, the last one to faint starts its count at once, not only after another has come round. The bots' Pokémon come round the same way.
- Royale: on a phone held sideways or a computer, a wild Pokémon or a trainer fighting you no longer stands off the top or bottom of the screen. The distance they keep was fitted to the screen's width only, and since 1.68 nothing opens fire from off the screen, so one could stand just past the edge and do nothing for seconds. One off the screen now walks in toward you. Over 70 set-up fights on a 1280×720 screen, wild Pokémon set on you spent 2% of their turns off the screen (12% before, the longest 0.9 s against 5.6 s), and trainers 2% (5%; 1.3 s against 5.4 s). They hit you as often as before (404 hits against 402).
- Royale: at most two wild Pokémon attack you at once, as 1.67 said, but one that only stood waiting had counted as one of the two. Now only one that has attacked in the last 0.8 s counts.
- Royale: with a controller, or with no rival near the mouse, the lock key takes a target on your screen. It could take a nearer one off the screen, which the lock let go of at once, so you could not lock the rival you saw. In the test, with one rival just past the top edge and another on screen to the side, 1.92 locked the one off the screen; now the one on it. The lock and the aim also pass over trainers still gliding down from the airship (this changed nothing in play: a trainer still gliding is not on the field yet).
- Royale, in a narrow computer window (under about 790 px across): the move bar keeps clear of your item bag. 1.69 moved the bar left to clear the minimap, and it then ran under the bag, and under 694 px off the left edge. Where there is no room beside the bag, the bag now sits above the bar's left end and the slots get narrower. In a 640×720 window the first slot had started 54 px off the screen, with two slots under the bag; now the four slots and the switch button run from 16 px to 436 px and the bag sits above them.
- Royale: wild Pokémon near you that are a fair fight for you are kept while you are inside a building. Since 1.68 they are not cleared away when the island's levels move past them, but indoors that had stopped. In the test, a wild Pokémon 500 px from your door at a fair level was kept 10 times in 10, against 0 before. New ones near you still appear only once you are outside.
- Battle: a draft REMATCH keeps the CPU's lead. On Easy and Normal the CPU leads with a random one of its three, as 1.68 said, but REMATCH had gone back to its first pick, which was chosen to beat your first. In 8 test rematches on Normal it had led with its first pick every time; now it keeps the lead it had all 8 times.

## 1.92.0: Fixes from a code review of 1.71 to 1.74

- Battle: your own ring moves against the CPU (a blast around your Pokémon, a landing, an eruption, a rain of hits) test the wider circle again, as they do in the Royale. 1.72's fit of the rings to their drawn shape was meant for the CPU's rings on you, but it had shrunk yours too. Over 240 test fights your blasts now hit 64% of the time (58% before), landings 65% (60%), ultimate rains 72% (64%) and eruptions 75% (70%). Online, both players' rings keep to the drawn shape.
- Battle: your own team's sprite sheets are now marked as yours, as the Royale's are, so they go ahead of any other download. They had come first only by being first in the list. On a slowed sprite host your first Pokémon had all its sheets at 2.6 s, against 3.3 s before; the CPU's still follow at 4.6 to 5.6 s. (Since 1.105.0 for the online guest too, and in team order when the downloads are busy.)
- In the tilted 3D view, the test for whether something is on your screen now follows the tilt. It had used the flat view's rectangle: about 1 spot in 10 that it took for on screen was below the bottom edge or past a near corner, where a rival or a wild Pokémon could open fire on you unseen, and the far ground that the tilt shows at the top counted as off screen. Now the two agree everywhere, on a phone and on a computer screen. The same test picks what your lock and aim assist take, and when the under-attack arrow shows.
- In the 3D view, a Pokémon whose sprite has not arrived yet is drawn as a pale body in its type's colour, with a shadow, as in the other views. 1.74 said it was; in 3D it was invisible until its sprite came, with only its wind-up marked.
- A rival trainer whose Pokémon stands under your HUD now walks out toward you. 1.73 said it already moved on; it had only held its fire. In the test on a phone, the moments a bot set on you had its Pokémon under the HUD fell from 1 in 30 to 1 in 37, and stays there of a third of a second or more by 40%.
- A bot that gave up on reaching someone (no nearer in 4 s) left them alone for the next 5 s even while they attacked it: it neither fought back nor, when hurt, ran from them. It now fights back at a trainer who hit it in the last second, and runs from a wild Pokémon that is after it while it is hurt. In the test, a bot that had given up on you and that you hit three times a second took 0 of its turns against you in 2 s before; now 5, and it came after you.
- The result card's row of your Pokémon is centred when you have fewer than three; it had sat to the left.

## 1.91.0: Fixes from a code review of 1.88 to 1.90

- Online, when the guest's page stalled for under a second (a busy phone or a hitch): the host ran on ahead of the guest's own count, by 15 ticks after a 0.4 second stall and 39 after 0.7 seconds, and for 1 to 1.4 seconds after the stall the guest's fighter answered its controls only after the round trip. The guest now tells the host to start counting again after any stall over a quarter of a second, or when the host's count runs far ahead of its own. In the test, after the same stalls, the host was 3 to 4 ticks behind the guest straight after, as in normal play, and the guest's fighter answered its own controls again within 0.2 seconds.
- Online, when the host came back from an app switch: in the first second back the guest's controls reached the fight 20 ticks late (53 in 1.89), while the host caught up 2 ticks at a time. The host now picks up the guest's controls where they are at once. In the test, after 4 seconds away, they were 3 ticks late, as in normal play.
- Online, a guest getting back in after its page reloaded gives up with "it has ended" when the host's room is missing twice in a row. A miss before a connection that then dropped was still counted, so one more miss later ended it. The count now starts again whenever the guest gets through.
- "Your rival stepped away. The rematch starts when they are back." showed only on the host's card. The guest's card now says it too when the host steps away.
- With the 3D view on, the page now also saves the 3D view's graphics library (652 KB) a few seconds after it opens online, as well as its own 3D code. A player who had never opened the 3D view online used to get the 2D view offline; in the test the 3D view now loads.

## 1.90.0: Fixes from a code review of 1.75 to 1.78

- On a screen between the common rates the game could run fast or slow. In the test it ran 7% slow at 110 Hz, 3% fast at 130 Hz, and 4 to 15% fast from 150 to 185 Hz (15% at 165 Hz). Each frame's time was taken as the nearest common rate within a millisecond, so, for example, 165 Hz frames counted as 144 Hz ones. The game now works out the screen's rate from its last second of frames and snaps a frame only to that rate. In the test it runs at the right speed (within 0.2%) at the common rates from 60 to 240 Hz (a screen within 3% of a common rate, such as 141 Hz, can still run up to 3% off), with frame times rounded to whole milliseconds as some browsers give them, and with 10 or 20% of frames dropped.
- At 90 to 144 Hz, from the second match on, status sparks, a walking fighter's dust and small shots' trails could go missing for the whole match. They waited for both a match step and an effect tick, and after a rematch the two could fall out of step. In the test at 120 Hz there were no sparks and no dust; now there are as many as at 60 Hz.
- At 120 Hz, a frame the browser dropped was drawn without the in-between position, so a fighter jumped ahead (about 1 frame in 10 with 10% of frames dropped). The choice now goes by the screen's usual frame time.
- One picture download that failed (a dropped connection) showed the "Pokémon pictures can't be reached" notice, even when every picture then loaded. It now takes three failures before any picture has loaded, or the host failing again after its 15 s pause. A blocked host still shows the notice at once (0.4 s in the test).
- Offline, the service worker could hand a newer page an older version's 3D view code, which may not fit it. It now gives only the exact version. With the 3D view on, the page saves its own version's 3D code a few seconds after it opens online, so the 3D view still plays offline after an update.

## 1.89.0: Fixes from a code review of 1.79 to 1.83

- Online, after the guest switched apps or locked the phone and came back: the host's count of the guest's moves had run on while the guest's page was stopped, so for as long as the guest had been away its own fighter answered its controls only after the round trip, as if the game could not tell what it was doing. In the test, after 10 seconds away the host's count was 590 ticks (about 10 seconds) ahead, and still 361 ahead 3 to 6 seconds later. Now the host starts counting again from the guest's next message, and the guest re-sends its controls at once. The host was 4 ticks behind the guest straight after, as in normal play, and the guest's fighter answered its own controls again 0.1 seconds after the return.
- The same happens after a page stops for over a second without an app switch (a long freeze). The page's own silence no longer counts as the rival's, and a guest's page tells the host to start counting again. In the test, with a 3 second freeze, the host was 3 ticks behind the guest straight after.
- A quick tap of the basic attack during a hit's freeze (up to 12 ticks on a big hit) was lost. The F key and a mouse click now keep a tap for 6 ticks, as a touch tap always has, and those ticks wait out the freeze. Online, the host keeps the guest's tap the same way. In the test, taps made in a 12-tick freeze went from 0 of 4 to 4 of 4 for the F key and for a click, and from 0 of 5 to 5 of 5 for an online guest.
- Online, a rematch you both asked for could start while your rival was away, with nobody at their controls. It now waits, and the card says "Your rival stepped away. The rematch starts when they are back." It starts as soon as they are.
- On the result screen, after 4 seconds the effects ran at two thirds speed (39 of 60 ticks a second in the test), since the screen is drawn 10 times a second from then. They now run at full speed (60).

## 1.88.0: Fixes from a code review of 1.84 to 1.87

- Online, after the guest's page reloads: if its first try to get back in failed (a connection that opened and then dropped), the guest gave up at once with "Could not get back into that match: it has ended", while the host was still waiting for it. It now tries again, as it does when it gets no answer. In the test, with the host dropping the first try, the guest was back 6.7 seconds after its page loaded; before, it gave up. "It has ended" is now said when the host has ended the match, or when its room can no longer be found (which also happens when the host is still in the match but has lost its link to the matchmaking server). After 40 seconds without an answer it says "Could not get back into that match", or that the device is offline.
- Online, a duplicated tab: duplicating the guest's tab mid-match copied the match's pass, and the two tabs took the match from each other every few seconds (10 times in 16 seconds in the test), with a READY, GO! each time. Now the newest tab plays on, and the other ends with "Playing in another tab".
- Save code: a code followed by other words, such as an email signature on the next line, failed to load for about a third of codes ("not a whole save code"). Words before or after a code, and line breaks inside it, are now left out. Tested on 126 pastings: codes of every length, each in ten forms, and four that must be refused.
- Save code: if the browser refused the note it keeps for after the reload, the code's save had already been written, but the page said storage was blocked and could then quietly write the old save back over it. A refused note is now passed over: the code loads all the same, and only the "loaded" note after the restart is missing.
- How to play says where a copy of your ladder progress is kept (Settings, Save code).

## 1.87.0: A save code for your progress

- Teams, ladder badges, battle and Royale records, held items and settings are kept in the browser only, and a browser can clear them. Safari on an iPhone clears a site's saved data after about a week of using Safari without visiting it, unless the game was added to the home screen. Nothing could be backed up or moved to another device.
- Settings now has Save code. Copy my code puts the whole save on the clipboard as one line of text that starts with PA1: (about 600 characters for a save with two teams, three badges and twelve Royale matches). Share sends it to a note or a message where the browser can share. Where the clipboard is blocked, the code goes into the box, selected, to copy by hand.
- To load a code, paste it into the box and press Load this code. The first press says what the code holds and what this browser has now, for example "2 teams, 3 of 8 badges, 6 battles won, 12 Royale matches (2 wins)". A second press within 10 seconds loads it, and the page starts again with it, checked like any save. A note then says it was loaded. Changing the box first asks again.
- A code with line breaks or words around it (as a mail program may leave it) still loads. A code cut short, or anything that is not a save, is refused with a note, and nothing is changed.
- Tested: a code copied in one browser and loaded in a fresh one brought back the same teams, badges, records, TEXT SIZE, SOUND and MUSIC levels and LEFT-HANDED. The sheet fits a 320 px phone, a 360 px phone at TEXT SIZE Largest, a phone on its side and a 1280 px screen, and the accessibility check finds nothing new on it.

## 1.86.0: Sound and music volume levels

- SOUND and MUSIC, in Settings and on the pause card, were only on or off. Each now steps 100%, 60%, 30%, OFF and back to 100% with every press. A press of SOUND plays a sound at the new level, and the music carries on at its new level, so you hear what you picked. Both levels are saved.
- Every sound effect and every Pokémon cry now goes out through one volume, so the SOUND level covers them all. While a match is paused, or the first battle's How to fight card is up, the music still drops to 45% of the level you chose.
- In the test, the sound effects' volume went 1, 0.6, 0.3, off and back to 1, and the music while paused went 0.27, 0.135, off and back to 0.45. Both levels were the same after a reload. The pause card's buttons fit on a 320 px phone, on a 360 px phone at TEXT SIZE Largest, and on a 640 × 360 phone on its side.

## 1.85.0: Bigger words on the menus, if you want them

- Pinch-zoom stays off (see 1.83.0), so Settings now has TEXT SIZE: NORMAL, LARGE or LARGEST. It scales the menu, the bottom bar, every sheet (Settings, How to play, a Pokémon's card, the ladder, the draft, Online battle), the pause and result cards and the undo note, buttons and all, by 1.15 or 1.3 (the bottom bar by 1.08 or 1.15, so its five buttons still fit). The menu's smallest words, 10 to 11 px, become 11.5 to 12.7 px at Large and 13 to 14.3 px at Largest. The field of a match is not scaled; the Royale has its own HUD SIZE.
- Where the words no longer fit on one line, they wrap. The title goes onto two lines, as do the ladder's and the draft's lines on the menu. The team row sticks right under the header however tall the header gets. With the keyboard or a controller, the Pokémon you move to scrolls clear of both, and of the bottom bar.
- Tested on a 320, 360 and 390 px phone (upright and on its side) and a 1280 px screen, at all three sizes: nothing runs off the side of the screen, no sheet or card runs off the top or bottom, and a tap at the middle of each button reaches that button. In the test, a 390 px phone at Largest lays out the menu 300 px wide.
- On a 320 px phone the Battle button's line ("Normal · Random arena") used to spill out of the button, at the normal size too. The bottom bar's buttons now grow to fit their words. At the normal size the bar looks the same everywhere else; on a 360 px phone it is 2 px taller.

## 1.84.0: Back into an online battle after the page reloads

- A phone may throw away a page that is in the background, and load it again when you come back to it. A page can also crash. If that happened to the player who joined (the guest) mid-match, the match's pass went with the page. The page came back on the menu, and the host's match waited 45 seconds for a guest that could never return, then ended as "Connection lost".
- Now the guest's page keeps the pass for the tab (in the browser's session storage, renewed every 2 seconds while the match runs). When the page loads again within 90 seconds, it opens Online battle with "Getting you back into your match…", connects to the same room and shows the pass. The host takes it back, as it does after a dropped link since 1.82.0, and play goes on after a READY, GO!, with "Back in the match!" at the top.
- In the test the guest was back 0.5 to 0.65 seconds after its page loaded. That was 0.8 seconds after it went, with an instant reload. It was 6.7 seconds after it went when the page was gone for 6 seconds, and 20.8 seconds after when it was gone for 20. Its Pokémon moved on the host's screen again straight away.
- If the host has ended the match by then (the page was gone longer than the host waits), the guest is told "Could not get back into that match: it has ended." It took about 12 seconds in the test. A pass older than 90 seconds is dropped quietly, and the page opens on the menu as usual.
- Leaving on purpose still ends the match at once. Closing the tab, Leave, and a reload you start yourself say goodbye first, and the goodbye drops the pass. The pass is dropped too when the match ends, when you press Cancel while it tries, and when you open someone's invite link. It never leaves your browser tab.
- The host's page can't come back the same way, because the match itself lives on the host's page. Mixed versions: the guest needs 1.84.0; the host needs 1.82.0 or later.

## 1.83.0: Easier to read, easier to use with a screen reader, and lighter on the battery

- An automated accessibility check (axe-core 4.14, WCAG 2.2 AA rules) went through 15 screens on a computer and the same 15 on a phone. It found 6 kinds of problem in 298 places. All are fixed except one, which stays on purpose (see the last point).
- White words on the red buttons (Battle, the ladder's next Battle, Create a room) were too faint: 3.5:1 contrast, where 4.5:1 is the minimum. The red is a little deeper now, 4.65:1. The Battle button's second line was faded white (3.1:1) and is plain white now. The grey small print was 3.7:1 and is 5.1:1 now: the number on a Pokémon's card, the ROYALE heading in Settings and the version line.
- The × that takes a Pokémon off your team sat inside its team slot, which is a button too. A screen reader heard the two as one control. Now it sits beside the slot, in the same place on screen.
- The pause button was read out as "Pause" plus the letters "II". The pause sign is drawn now. The held-item "None" button was named "No item", which differs from the word on it. It is "None" now, and each item button says whether it is the one chosen.
- The menus and the match are marked as the page's main part, and the bottom bar as "Start a match". The sheets (Settings, How to play, a Pokémon's card and the rest) and the pause and result cards are announced as dialogs with their names.
- Menus were drawing the team's three sprites 60 times a second each. Now a sprite is drawn only when its picture changes, 18 times a second for all three in the test. A paused match, a paused Royale, and the result card once it has been up for 4 seconds are drawn 10 times a second instead of 60: the scene behind the dark veil is still. In the test (a computer with no graphics card), the page's work per second fell from 132 to 64 ms on the menu, from 657 to 187 ms on a paused match, from 615 to 183 ms on the result card and from 610 to 205 ms on a paused Royale. An online match never pauses, so it is not touched.
- Pinch-zoom stays blocked, on purpose. Allowing it on the menus was tried. A page zoomed in on the menu stays zoomed when a match starts: in Chrome, locking the zoom then doesn't undo it, and a pinch in a match would fight the stick and buttons. The phone's own magnifier (Zoom on an iPhone, Magnification on Android) still works, and so does a computer browser's zoom.

## 1.82.0: Coming back after the connection drops

- If the link between the two players dropped mid-match, the match was over. A phone that moves from Wi-Fi to mobile data drops it, and so can a train in a tunnel. When the connection closed, both players were told "Your rival left" at once, though nobody had left. When it went silent instead, the host played on for 13 seconds against a Pokémon the guest could no longer move (in the test the guest's team took 72 damage meanwhile), and then the match ended anyway.
- Now the match waits. The host's match stops a second after the guest's messages stop, so nobody plays on alone. The guest, after 3 seconds with no word from the host, or as soon as the connection closes, connects to the same room again with the match's pass; the host takes it back, sends the whole match, and play goes on after a READY, GO!. In the test, after a connection closed play went on 1.1 seconds later, and after one went silent for good 4.2 seconds later, each counting the one-second READY, GO!. A link that comes back by itself (a 2-second blip) just carries on.
- While it waits, both screens say so ("Reconnecting…" or "Rival reconnecting…", then "The match waits" with a countdown) and the clock stops. After about 45 seconds without getting back, the match ends as "Connection lost", as before.
- Leaving on purpose still ends the match at once: closing the tab or Leave says goodbye first. A rematch after a match that reconnected works, and can reconnect again.
- Mixed versions: both players need 1.82.0. With one of them on 1.81.0 a dropped link ends the match as before.

## 1.81.0: Leaving an online battle for a moment

- A phone stops the game's page when you switch apps or lock the screen. If the player who joined (the guest) did that, the host kept playing their last controls: their Pokémon walked on into the wall, or kept attacking, until the 12-second timeout. That came in with 1.79.0's input queue, which played the last controls over the "let go" the page sends as it leaves.
- If the host did it, the match stopped with their page but the guest's own Pokémon kept walking about on the guest's screen (660 px in 4 seconds in the test). Worse, once the host was back, the guest's controls reached the match 4 seconds late, and were still 4 seconds late 6 seconds later.
- Now the guest's Pokémon stands still while they are away. When the host is away, the guest's Pokémon stops after half a second, and when the host is back the guest's controls are on time again within a second (26 ticks late on average in that first second, then 4, as before: 5).
- The other player sees "rival away" beside the clock, with a notice under it that says what happens ("The match waits for them" or "Their Pokémon stands still"), and "Your rival is back!" after. The notice sits under the clock and lets touches through, so it never covers a move button. A rival who said they were stepping away gets 30 seconds to come back before the match is called off, instead of 12.
- Mixed versions: with either player on 1.80.0 the away Pokémon still stands still; the notice needs both on 1.81.0.

## 1.80.0: Online aim with the mouse

- Aiming with the mouse has a light assist since 1.72.0: point within 12 degrees of the rival and you aim straight at it. Online, the player who joined (the guest) sees the rival where the host's last update put it, a moment behind, so the assist sent that direction and the shot went where the rival had been. With the test's guest pointing its mouse exactly at the rival it saw, the typical (median) shot passed 17 px from the rival at a 120 ms round trip, and 27 px at 200 ms.
- Now, when the assist locks on, the guest says so and the host aims at the rival where it really is, as it already did for keys, touch and a controller. The typical shot now passes 8 px from it at 120 ms and 9 px at 200 ms; within 15 px went from 30 of 61 shots to 79 of 103 at 120 ms, and from 16 of 45 to 23 of 30 at 200 ms. What is left is the rival moving after the aim sets, the same as offline. A mouse pointed away from the rival still shoots where it points.
- Mixed versions play as before: a host on 1.79.0 ignores the new flag, and a guest on 1.79.0 never sends it.

## 1.79.0: Online battles at real-world delay

- In an online battle the player who joined (the guest) saw their own Pokémon move only once the host's answer came back. Measured with delay added in the page: at a 60 ms round trip it started moving 118 ms after the key, at 120 ms 185 ms after, at 200 ms 278 ms after. A roll that showed as ready could come out as NO DASH! on the host: 1 press in 6 at 120 ms, 3 in 6 at 200 ms.
- The guest now moves its own Pokémon the moment it steers, the way the host will play it: walking, the slower walk while a move is readied and just after it, rolls, dashes (round rocks, bouncing off them, the freeze when one lands, an ultimate's extra passes), standing still for a beam, haste, an ultimate's cut-in, being shoved by a hit, and swaps. Each update from the host says which of the guest's ticks it has played, and the guest walks again, from where the host had it, the steps the host has not had yet, so a difference is put right without a jump.
- Now, at round trips of 0, 60, 120 and 200 ms, your Pokémon starts moving on the same frame as the key, and 6 rolls of 6 come out, with no NO DASH!. In a 20-second fight at 120 ms, your Pokémon on your screen was on average 2.5 px from where the host had it, and within 10 px 95% of the time; without prediction it was 31.6 px on average, and within 58.8 px 95% of the time. With a team that dashes a lot (Machamp, Infernape, Herdier) it was 2.3 px on average.
- The host now plays the guest's controls tick by tick from a queue, so the guest's walk keeps its rhythm when messages arrive in bunches. It stays just behind the slowest recent messages: in 20-second fights 4 to 8 of 160 to 215 messages came too late to be played on time.
- Still decided on the host, and seen by the guest a round trip later: whether a hit lands, and being hit. Most of the gap left is that. Leaps, flurries and burrows also wait for the host. ?pred=0 turns the prediction off. A guest on 1.79.0 with a host on 1.78.0 plays as before, without prediction, and the other way round too.
- A bug in every battle, online or not: swapping in the middle of a roll made the Pokémon you sent out finish that roll once it landed, 40 ticks later. The same happened after a knock-out mid-roll (from poison or a burn). The roll now ends with the swap.

## 1.78.0: Play offline once the game has been opened online

- Since 1.76.0 the game can be added to a phone's home screen or installed as an app. Opened with no signal, it showed the browser's "no internet" page, even though the game had already saved the Pokémon pictures and cries it had loaded.
- A small service worker (sw.js) now keeps a copy of the game's page, its code and the effects library. Offline, the game starts at once (in a third of a second here) and Battle and the Royale both play. Pokémon you have seen show as before. One that was never loaded online shows as a stand-in in its type colour, with the offline notice from 1.75.0.
- New versions are never held back: when the network is there, the page and its code always come from it, and the saved copy is used only when the network fails. Tested by publishing a different version on a test server: the next load online showed it, and so did loads offline from the game's address, from the bare site address and from a link with ?seed=. The worker only stores what the game's own cache does not, so nothing is stored twice, and pictures the game downloads don't pass through it. Loading online is no slower (repeat loads 0.16 to 0.24 s with it, 0.14 to 0.21 s without; the Royale started in 1.6 s with it, 1.8 s without).
- The worker works only over https, as on GitHub Pages. To try it on a local server, add ?sw=1 to the address; ?sw=0 leaves it out. To switch it off for everyone, publish a sw.js that only unregisters itself (as its first lines say).
- On the first visit the game loads before the worker takes over, so the page sends it the list of the code and pictures it asked for, then again 5 and 30 s later for downloads still under way. The worker never touches the game's own picture cache; when it updates, it removes only its own older copies.

## 1.77.0: The game at other screen refresh rates: 30, 90, 120 and 144 Hz

- Many Android phones run the browser at 90 or 120 frames a second, gaming laptops and monitors at 144, and an iPhone in Low Power Mode at 30. Tested with a stand-in frame clock at each rate, as this machine has no screen.
- The Royale already ran the same at every rate. In Battle the match itself did too, but its effects went by drawn frames: sparks, smoke, dust, the ground's ripples after a big hit, the crowd in the stands, afterimages and the drips off a soaked fighter. At 120 Hz they ran twice as fast and faded twice as soon, and at 144 Hz 2.4 times as fast; at 30 Hz half as fast. Burn, poison, paralysis and freeze sparks and the boost wind came twice as often at 120 Hz; at 30 Hz some came half as often and some not at all. The camera's follow was quicker at higher rates too. All of it now goes by game time: the same number of effect ticks per game step at every rate tested, and about the same number of particles.
- At 90, 120 and 144 Hz a fighter now moves a little on every frame, drawn part of the way between steps as in the Royale. At 144 Hz it had stood still on 59% of frames and then jumped a step. At 60 Hz and slower nothing is drawn late: the newest step shows as it is.
- At 60 Hz Battle sometimes ran no step in one frame and two in the next, a small hitch. Chrome gives frame times rounded to a tenth of a millisecond (16.6 or 16.7 ms), and a frame a hair short of 1/60 s ran no step. With Chrome's own frame times here that was 19 frames in 594, about one hitch a second. Frame times close to a common screen rate now count as exactly that, as the Royale's do, and every frame runs one step.
- The last KO's slow motion is drawn smoothly between steps, not in jumps.
- In the Royale, the fade through a door now lasts the same time at any rate, and a trainer's dust and a Pokémon's status sparks come as often at 120 Hz as at 60.

## 1.76.0: A random-input test on every screen, and a phone's long press

- A test tapped, dragged, held, pressed keys and turned the mouse wheel at random for about 3 minutes at a time, six times, about 3,800 actions in all: three times as an upright phone, once as a phone on its side and twice as a computer. Between them the runs went through the menu, the Royale, Battle and the settings and help sheets. No errors came up.
- Holding a finger on a picture opened the phone's picture menu (save, share, copy) over the game. In Battle that was every team button, since each shows its Pokémon's picture, and in the menu the Pokémon cards. A long press on the game no longer opens that menu. The menu buttons and the text in the help sheets still answer a long press as before.
- On an iPhone, a phone call, Siri or an alarm puts the game's sound into a paused state of its own, which the game did not undo, so the match went on silent. Sound now comes back on the next tap or key, and when you come back to the page. (Tested by putting the sound into that state by hand; this machine has no iPhone.)
- The game has its own icon: a glowing arena ring with a spark, drawn for this game by tools/make_icons.py. Browsers show it on the tab, and Add to Home Screen gives a proper icon named "Poké Arena" in place of a picture of the page. Chrome and Edge now offer to install the game as an app; installed, it opens in its own window without the browser's bars, in either orientation.

## 1.75.0: A playtest with the sprite host blocked, and on a slow phone CPU

- Pokémon sprites, cries and Battle's effect pictures come from raw.githubusercontent.com, which some school and work networks block. With it blocked (refused, answered with an error page, or never answered), nothing told the player. The Royale's six starter cards were blank, and Battle's team buttons showed the browser's broken-picture icon.
- A one-time notice now says the pictures can't be reached, or that you're offline, and that stand-ins show until they load. In the menu and Battle it's a toast. In the Royale it's a tip, so it doesn't sit over the touch controls. If it first came in the menu, it's said again once the match starts.
- A starter card without its picture shows a shape in the Pokémon's type colour; its name, types and line are enough to choose. On the island, a Pokémon whose sprite hasn't come is drawn in its type colour too, not pale grey. Battle's team buttons show the Pokémon's name until its picture comes, and a picture not in yet no longer shows the broken-picture icon.
- A host that never answered held all four loading slots for good. A request to it now gives up after 15 s without an answer, and the usual retry with a growing wait takes over. The 15 s only runs until the host starts to answer, so a slow download is not cut off.
- Any of the game's own files loading reset that growing wait, so the wait for a failing host never grew past 15 s. Now only the host's own files reset it.
- Slow CPU: measured with Chrome slowing the CPU 4 and 6 times, on a phone screen at twice its resolution. This machine has no graphics chip, so drawing costs more here than on a real phone.
- Tapping Royale froze the menu with no sign that anything was happening. Building the island took 0.7 s here at full speed and its first frame 0.7 s more; at 4 times slower, about 6 s in all. "Building the island…" with a moving bar now shows at once and goes with the match's first frame. PLAY AGAIN shows it too.
- At 4 times slower, the Royale ran at 5 frames a second and Battle at 9. Most of the time went on drawing at twice the screen's resolution. If the game now runs under 25 frames a second for 6 s, it draws at 1.5 times, then at 1 time, for the rest of the visit. The pixel art looks the same; only the text softens. At 4 times slower, the Royale now runs at 14 frames a second and Battle at 25. A phone held to 30 frames a second in low-power mode is left as it is, and at full speed nothing changes (48 and 52 frames a second here). The 3D view keeps its own check.

## 1.74.0: A playtest of the first load on a slow phone network

- Measured on a phone against a server that compresses as GitHub Pages does, with the network held to 4G (1.6 Mbit/s, 150 ms), 3G (750 kbit/s, 300 ms) and slow 3G (400 kbit/s, 400 ms), a fresh browser each time.
- The menu is drawn within a second, but the game's code comes in 2.5 s later on 4G, 5 s on 3G and 9.5 s on slow 3G. Until then the menu had looked ready, yet Battle, Royale and every other button did nothing when tapped. Now it says "Loading the game…" with a moving bar, and its buttons are dimmed and take no taps until the game is ready.
- A Pokémon's sprite counted as ready only once all 8 of its sheets had arrived (walking, standing, attacking, shooting, charging, hurt, sleeping, hopping: 80 to 110 KB), and its cry was fetched first. On 3G the first of the Royale's six starter cards showed its Pokémon after 8.4 s, and two were still blank after 20 s. Now a Pokémon is drawn once it can walk and stand. Its other sheets, the cries and Battle's effect pictures follow, one at a time while other sprites are loading and six at a time once none is. Your own Pokémon's sheets go first (in Battle, by being first in the list; marked as yours since 1.92.0).
- Royale starter cards, all six drawn: 4G 9.8 s before, now 4.5 s; 3G 4 of 6 within 20 s before, now 7.1 s; slow 3G 1 of 6 before, now 8.5 s. The starter you pick has all its sheets about 2 s later, before the airship drops you.
- Battle, all six Pokémon drawn: 4G 11.3 s before, now 3.0 s; 3G 21 s for your team, with the CPU's not in after 20 s, now 6.3 s for both; slow 3G none within 20 s, now 9.5 s.
- The 41 sound-effect files (1.1 MB of WAV) all downloaded at once at the first tap, beside a match's sprites. They now wait their turn behind the sprites. They also carried the game's version in their address, so each release downloaded all 1.1 MB again; they now have a version of their own.
- A Pokémon on the island whose sprite has not arrived yet is now drawn as a shadow and a pale shape (in the 3D view since 1.92.0), and its wind-up is marked on the ground. Before, it was invisible and could attack unseen.

## 1.73.0: A playtest of whether the Royale's hits are fair to a person, and of a long session's memory

- Royale, what hits you and whether you could have got away (set-up scenes on a phone and a computer: 260 with every kind of attack from a bot and from a wild Pokémon, 140 with natural movesets in duels, crowds, wild fights and raids, and 160 with homing shots; a stand-in player reacts in 250 ms give or take 80, and each attack on you was replayed to see whether a roll or a run started in time would have got clear):
  - Another trainer's Pokémon on your screen winds up for 1/3 s before its move lands, as a wild Pokémon's already did, and its move is marked on the ground while it winds up: a lane for a shot, a strike or a dash, a wedge for a spray, a ring for a blast or a landing. A bot's moves had landed 83 ms after the first sign, faster than anyone reacts: 97% of the bot hits on you on a phone came within 1/3 s, and 2% of close blows (a strike, a flurry, a spray, a blast or a charge) could be got away from. Now none come within 1/3 s, and 52% of close blows and 82% of the rest can be got away from. This counts for a bot's move aimed at someone else beside you too. Bots off your screen fight as before.
  - Your roll carries your Pokémon through another trainer's attack, as it already did through a wild one's. A bot's blast around itself could be dodged 10% of the time; now 64 to 74%.
  - A ring that lands (a blast around a Pokémon, the landing of Fly, Bounce or Dig) hits you, and your Pokémon, only inside the ring it draws. The rings are drawn flattened, 0.66 as tall as wide, but the game had tested a circle: 23% of ring hits on you landed past the drawn edge, by up to 66 px on a phone. Now 0 to 3%, by at most 11 px. The ring marking where it will land is drawn the same shape. Your own rings keep the wider circle.
  - A shot that homes in (Swift, Aura Sphere, Aerial Ace and the like) stops homing on you once you roll, and flies on straight. It had turned back after the roll: a wild Pokémon's homing shot could be got away from 30% of the time on a phone and 10% on a computer, against 81% and 97% for a plain shot. Now 46% and 35%, and a bot's homing shot, 14% and 63% before, 76% and 69%.
  - Nothing opens fire on you from under the HUD (the cards, the minimap, the stick and buttons), where its wind-up and mark would be hidden. A bot whose Pokémon stands under one holds its fire: on a phone that was 1 in 30 to 1 in 40 of the moments a bot is set on you, in different tests (since 1.92.0 it also walks out toward you; 1 in 37 in that test). Since 1.105.0 a wild Pokémon set on you walks out too. A panel counts where it was drawn, an empty or fainted party slot included.
  - In the 3D view, the wind-up marks are drawn too; there had been none.
  - Across the natural scenes, the bot hits on you a minute fell from 23.7 to 9.5 on a phone and 17.7 to 8.0 on a computer, and the HP your Pokémon loses a minute from 366 to 216 and from 266 to 152. The damage you deal is unchanged (584 and 582 a minute on a phone, 457 and 463 on a computer).
- Battle and the Royale, a long session's memory (Battles back to back in one page, CPU against CPU):
  - The outline each Pokémon's status effects are drawn round (a burn's flames, a haste trail) was kept for every frame of every Pokémon met, for good: about 45 KB a frame and 1.5 MB a Pokémon, so the memory in use rose from 14 MB after the first Battle to 41 MB after 12 and kept climbing with each new Pokémon. Now the 384 frames used last are kept (a fight uses about 75 at a time) and the rest are worked out again if they come back: over 16 Battles with new Pokémon in each, the memory in use stays at 22 to 25 MB.

## 1.72.0: A playtest of whether Battle's hits are fair to a person

- Battle, what hits you and whether you could have got away (240 fights against the CPU, 80 on each difficulty, by a stand-in player who reacts in 250 ms give or take 80 and aims as keys and touch do; each CPU attack was replayed to see if a person reacting in time could have rolled clear):
  - A ring on the ground (Earthquake, Sludge Wave, a barrage or an eruption landing, a hazard, a burning or flooded patch) hits only inside the ring it draws. The rings are drawn flattened, 0.66 as tall as wide, but the game had tested a full circle, so a ring reached up to 64 px past its drawn edge above and below. 22% of the CPU's ring hits on you had your feet outside the ring, 18% by more than 8 px on a computer screen; now 2%, by at most 3 px. (Your own rings were fitted too; since 1.92.0 they keep the wider circle against the CPU.) The ring that shows where a move will land is drawn the same shape.
  - The CPU's close-range moves (a strike, a flurry of blows, a spray) wind up a moment longer before they hit: 0.2 s on Easy, 0.13 s on Normal, 0.07 s on Hard. They had landed 0.13 to 0.23 s after the first sign, faster than anyone reacts, so a person rolled clear of a CPU strike 5% of the time; now 40%. Your own moves are unchanged.
  - The CPU's ultimate beam holds the line it was fired along; it had turned after you as you rolled out of it. The CPU's ultimate charge no longer wheels round for you again once you have rolled through it; its second and third passes had re-aimed at you at once, so a roll saved you from one pass and the next hit. A well-timed roll now escapes it 57% of the time (9% before).
  - On Easy and Normal the CPU no longer waits for your roll to be cooling down before it starts its ultimate. You cannot see its roll's cooldown, so it could not be done back. Hard still does it.
  - With a mouse, pointing within 12° of the foe aims straight at it, as keys and touch already lock on. Mouse aim had been raw: a mouse shot hit 51% of the time against 64% with the lock (about 60% with the assist, modelled).
  - Across the 240 fights, the damage you take a minute fell from 237 to 194 on Easy, 315 to 268 on Normal and 390 to 355 on Hard; the share of the CPU's hits you could have rolled clear of rose from 34% to 43%. The stand-in still wins every fight on Easy and Normal, and 84% on Hard (86% before, within the spread of 80 fights).

## 1.71.0: A playtest of the Royale's bots getting stuck, and of you snagging on trees as you walk

- Royale, bots that got stuck (32 bots-only matches, each bot tracked every half second; a bot counts as stuck when it moves less than 60 px in 5 s while it means to go somewhere):
  - A bot with a hurt Pokémon runs from every rival near it at once, and along the edge of the safe circle when straight away would take it out. A rival busy fighting someone else no longer counts as a threat; the bot keeps clear of that fight and waits. It used to flee the nearest rival, turn back for the Pokémon Center as soon as it felt safe, then flee again, on the spot: over half of all stuck time.
  - A bot that has made no progress toward its goal for 4 seconds gives that goal up for a while: an item ball it cannot reach, a Pokémon Center, a fight, a wild Pokémon it means to catch, a rival it chases, an errand indoors, or a ride.
  - A bot replans its path when the next point on it has gone out of sight, and sooner when its plain walk is blocked.
  - A bot fighting near the edge of the circle no longer backs off or circles out into the storm, and does not chase a rival who stands outside it. It drops an item ball it chose just before the storm moved in, and skips item balls that are not well inside the circle, and those left in a building that has been knocked down.
  - A swimmer blocked against a bank climbs out onto the shore ahead of it, for you as well as the bots.
  - Over 16 matches, bots now spend 386 bot-seconds stuck a match (1452 before); stuck spells of 20 seconds or more fell from 14.5 a match to 1.5, the longest from 190 seconds to 63, bots knocked out while stuck from 60 to 18 in all, and bot-seconds in the storm from 20 a match to 8. With fewer of them stuck in a corner, more fight: 7.3 bots are left at 10 minutes (9.0 before), while the first knock-out comes later, at 3.2 minutes (2.5).
  - Over 12 whole matches on a phone the stand-in player lasted a median 11.6 minutes, its median place was 7.5, and it won one (over 8 on 1.69: 8.6 minutes and 16.5). The sample is small, so read this only as the bots not having got harder for you.
- Royale, walking into trees and corners (4000 straight walks over the island, by keyboard in 8 directions and by stick at any angle, 200 minutes in all):
  - Walking mostly one way into the corner of a tree trunk, a rock or a wall, you now slide round it by up to 1.5 px a step, as long as a sidestep of 5 px or less would clear it. You had stopped dead: 495 times in the test walks, 261 of them on trees. Now 13 times. Walking square into a flat wall still stops you, and you still never pass through anything. Bots and rolls use the same movement.

## 1.70.0: A playtest of Battle's screens on every device, from a 360 px phone to a wide monitor

- Battle, what covers what on screen (CPU-against-CPU fights at nine screen sizes, with every word drawn and each fighter measured against the cards and buttons):
  - On a phone held sideways and on a computer, the camera frames both fighters between the cards at the top and the team bar at the bottom, as it already did on an upright phone. It had kept you near the middle and the foe above you half under its card, with the bottom of the screen empty. In the test fights the foe had touched a card, the clock or a button a quarter to a third of the time on a computer (now 0 to 10%), and 41% of the time on a phone held sideways (now 14%).
  - On a phone, the camera's frame starts under the clock and leaves room over the top wall for the words above a fighter standing there.
  - The numbers and words that float over a fighter (damage, SUPER EFFECTIVE!, a move's or an ultimate's name) stay in the open field: never under the name cards, the clock or the pause button, nor past a side of the screen. On a computer 10 to 25% of them had been partly hidden; now none are, at any of the nine sizes.
  - On a computer, where the buttons stand in the bottom-right corner, the camera scrolls far enough down that a fighter at the bottom wall stands above them. In the seaside arena the fighters' feet had been under a button about 7% of the time.
  - Left-handed on a screen 760 px or wider, the team bar is centred again. Your third Pokémon had sat under the stick.
  - On a phone held sideways, an ultimate's banner puts its portrait and name in the strip between the stick and the buttons. The foe's had been under the ULTIMATE button ("FRENZY PLANT!" read "FRENZY").
  - A long ultimate name breaks onto two lines, or gets smaller, instead of running off the screen. "FATHER-SON KAMEHAMEHA!" had run 70 px off a 360 px phone.
  - The name cards keep the type tags on one line, and the name gives way instead. With a held item the tags had stacked, the card grew under the clock, and a status chip pushed them off the screen. On a phone, a status chip takes the type tags' place while it lasts (the move buttons still show the matchups), so the name has room: "Venusaur BRN", not "V…".
  - The hit counter sits under the cards wherever they are; under an iPhone's top inset it had been hidden.
  - On an iPhone held sideways, the stick, buttons, cards and pause button keep clear of the notch.
  - A move name with a word of 12 letters or more is set a size smaller ("Futsunomitama" had read "utsunomitam"), in the Royale's buttons too.
  - In the draft on a phone held sideways, tapping a Pokémon brings the Pick button into view.

## 1.69.0: A playtest of the Royale's screens on every device and view, and of new players losing fights to trainers

- Royale, losing a fight to a trainer (a stand-in player played 12 whole matches on a phone, and set-up scenes of you at Lv 10 against a bot at Lv 18, 24 tries each):
  - Mercy. When a rival beats your Pokémon, every rival that hurt you in the last 10 seconds holds fire on you for 5 seconds, unless you hit it. A tip says to run the first two times. Before, one lost fight sent your low-level bench in one at a time and then knocked you out: 22 of the stand-in's 29 times with no Pokémon left came straight after two or more faints in a row.
  - Until four trainers are left, only one rival hunts you at a time; a second joins only if you hit it. In 56 of 125 of the stand-in's faints, two or more rivals had hit it in the 10 seconds before.
  - A hit while your next Pokémon is on its way out only staggers you, as it does while one is out. That 0.8-second gap had cost about half the trainer's HP each match.
  - A rival's level under its Pokémon now reads "Lv 17": red with ▲ when it is 3 or more above your Pokémon, green when 3 or more below, with a pip for each Pokémon it has (grey once fainted). It was a small white number. In 39 of 105 fights the rival was 3 or more levels up, and the stand-in lost 31 Pokémon to them against 3.
  - A rival turning on you flashes a red ! over its Pokémon and waits 0.6 seconds before its first move, as wild Pokémon do. One first attack in seven had come within half a second of the rival appearing on screen.
  - The first time a rival 3 or more levels up hits your Pokémon, a tip says to run and roll. Running at once got away 23 times in 24; standing to fight, 5.
  - On a phone, the stick reaches full speed two thirds of the way out, and you sneak below about 40%. Held at 70% you had walked slower than the bots, and none of 24 got away.
  - Rivals follow you into a building only if you hit them in the last 8 seconds. All 24 who ran indoors had been followed in and knocked out.
  - Over 16 whole matches on a phone the stand-in now lasted a median 10.4 minutes and placed 14th (over 12 before: 7.6 minutes, 18th). When it also ran for 8 seconds after each faint, 12.9 minutes and 8th.
- Royale, what covers what on screen (every text box and panel was measured against the buttons and your trainer, on phones of 360×640, 360×800 and 390×844, an iPad both ways, a phone on its side, and computer screens from 1024×700 to 2560×1080):
  - UNDER ATTACK no longer lands on a new move's card. On a computer and a tablet it had covered the card's move buttons; now it sits just over the card. It also stays between the stick and the buttons and clear of the pause button, getting smaller if it has to: its longer lines ("UNDER ATTACK! NO POKÉMON CAN FIGHT") had run under the pause button on phones and under the move buttons on an upright iPad.
  - On a short phone (360×640) the storm warning had covered your name. There the storm chip at the top now says IN THE STORM! by turns with the time, and the arrow still points to the circle.
  - On a computer the storm warning goes under a town's name while that shows; the name had hidden it.
  - On a phone on its side, the news feed shows one line while you are in the storm, so the storm warning does not print over the second.
  - HUD size Normal is no bigger than the screen has room for. On a 360 px wide phone it had put your card under the minimap. Large is never smaller than Normal.
  - On a tablet or a phone on its side, tips, a new move's card and UNDER ATTACK fit between the stick and the buttons as big as they really are. HUD size Large makes the buttons bigger, and on an upright iPad tips and cards had run under them; where there is no room between the two, they go above both.
  - A tip too long for two lines gets smaller, then ends in "…", instead of running out of its box. On a computer a tip keeps clear of the minimap and grows upwards over the move bar's key line, not down over it.
  - On a small computer window with HUD size Large, the move bar and a new move's card keep clear of the minimap, and the type and power under each move stay inside its slot. (Below about 790 px across, the bar then ran under the item bag, and below 694 px off the left edge, until 1.93.0.)
  - With two moves on offer, the card's heading leaves room for "+1 more".
  - The FAINTED line on your card is short enough not to be squeezed: "FAINTED · back in 20 s", "back 20 s after fights" while a trainer is fighting you, and "swap one in: POKÉMON".
  - A roof turns see-through when any part of you or your Pokémon is behind it. At a house's corner it had stayed solid and hidden you.
  - The waypoint's distance sits beside its arrow. Between the arrow and you, it could land on you or your Pokémon.
- Battle: How to play now says that each ladder trainer fights at its own difficulty, which the menu's Easy or Hard moves a step, and how the computer drafts and picks its lead on each difficulty.

## 1.68.0: A playtest of Battle's trainer ladder, the draft and how moves show type matchups, and of the Royale's levelling pace and attacks from off screen

- Battle, how fighters move:
  - Fighters walk again. Since 2 December a comment had hidden the end of one line, so fighters slid along in their standing pose and showed no pose for beams or dashes. A scan of every script in the game found no other line like it.
  - An asleep crossover fighter holds still. Their sprites have no sleeping pose, and the standing bob had made them look awake.
- Battle, the trainer ladder:
  - Psychic Sage, the sixth trainer, fights on Normal, not Hard. A stand-in player had won 9% of fights against Sage with a random team, 14% with a Pokémon team and 8% with a crossover team. Now it wins 60%, 70% and 37%. Champion Nova stays on Hard.
  - The difficulty in the menu now moves every trainer a step: on Easy each trainer is one step easier, on Hard one step harder. Each row says the difficulty you will meet ("Water team · Seaside arena · Normal"). Yuki's row had read "Ice · Ice · Normal".
  - After a loss, the result names two move types that hit that trainer's team hard ("Ghost and Bug moves hit their team hard: try a fighter that has them.").
- Battle, the draft:
  - On Easy and Normal the CPU leads with a random one of its three, and weighs type matchups against your picks less (on a REMATCH, only since 1.93.0: it had gone back to its first pick). Its lead had out-typed yours 83% of the time on Easy and 90% on Normal; now 43% and 53%. On Hard it still counters, at 91%. A stand-in player picking at random won 57% of Normal drafts; now 68%.
  - One pool slot in ten is a crossover fighter, as in the rest of the game. It had been one in six.
  - Long names in the draft wrap to two lines and shrink to fit ("Crabominable", "Yoh (Spirit Sword)").
  - The Draft button says when a draft is in progress or its teams are ready.
- Battle, type matchups:
  - Each move button shows how the move does against the foe in front of you: NO EFFECT (the button dims), RESISTED or SUPER ×2. Before, the first sign was an IMMUNE label after the move was spent.
  - Your team's pictures show when to switch: a red ! on one the foe's moves hit hard, and a green tick on one that resists all of them. How to play explains both.
  - A beam on a foe it cannot hurt shows one IMMUNE label, not one for every tick.
  - The info card lists what a Pokémon is weak to, resists and is immune to ("Weak to Rock ×4, Water, Electric · Resists … · Immune to Ground").
- Royale, keeping up with the bots:
  - A player who trains on wild Pokémon keeps up for longer. In four matches on a phone, a stand-in player that mostly fought wild ones had fallen 11 levels behind the middle bot by 11:00 (16 at worst). Now it is 6 behind (9 at worst), and 1 on an Android-sized screen. A stand-in that also fights trainers lasted 7 minutes on average, up from under 5. The changes:
    - About half of the new wild Pokémon now appear within 900 px of you, out of sight but on your minimap, at 2 levels below your best to 1 above it, and the ones near you that are a fair fight for you are no longer cleared away (while you are indoors too, since 1.93.0). Wild ones had levelled with the bots and been cleared once below them, so from about 5:00 there were few you could beat.
    - Knocking out a trainer's Pokémon pays the same EXP as a wild one, not half again, and an elimination a quarter more, not double. The bots had taken 37–55% of their EXP from each other.
    - Below the middle trainer still standing, your EXP is 10% more for each level between you, up to double.
    - A fainted Pokémon in its ball comes round after 45 seconds with no trainer fighting you, at 15% of its HP, and goes out by itself if none of yours is standing. Your card counts down to it ("FAINTED · one comes round in 20 s"). The bots' Pokémon come round the same way. (Until 1.93.0 the one you had out did not: a lone starter knocked out stayed down.) With a whole team fainted and no Center or wild one close, a stand-in had sat out the rest of the match. How to play says so, and that EXP comes faster while you are behind.
- Royale, attacks from off screen:
  - Nothing, wild or trainer, opens fire on you from off your screen, and a trainer fighting you keeps within what your screen shows (across it: until 1.93.0, on a screen wider than tall, one could stand past the top or bottom edge). On an upright phone the island shows only 130 px either side of you. Hits from an attacker off the screen fell from 5% to 2%: those are moves already on the way when you or it moved.
  - A hit from a wild Pokémon you can't see now shows UNDER ATTACK and the arrow pointing at it. Only trainers' hits did, and 8 hits in three matches had come with no sign of where from.
  - Your moves aim by themselves only at what your screen shows. With nothing locked, a tap had sent a move at a wild Pokémon or a trainer up to 600 px away, and a locked move went on at a target up to about 100 px past the edge of the screen. A lock now lets go 40 px past the edge. (Until 1.93.0, with nothing near the cursor, the lock key could still pick a rival off the screen and then let go of it at once.)
- Royale, small fixes:
  - The FAINTED line on your card fits on a phone ("FAINTED · catch one or find a Center"). It had run off the card.

## 1.67.0: A playtest of Battle with the crossover fighters, and of the Royale's wild Pokémon and raids

- Battle, crossover fighters:
  - A crossover fighter's move is never wasted on a type. Where a Pokémon's move would do nothing, theirs does half. 21 of them had no move that could touch a Ghost type. Played by a stand-in player on a phone, Goku, Luffy and Ryu against Gengar, Mismagius and Dusknoir on Easy went from 0 wins to 78%.
  - Their moves hit 20% harder (their Ultimates do not). Their moves are built on weaker Pokémon moves, and their teams had lost more often than Pokémon teams of the same strength. On Normal, a stand-in player's crossover team won 64% of fights with a mouse and 75% with tap-to-aim, against 83% and 87% for a Pokémon team of base stat total 490 to 620. Now it wins 82% and 83%, against 83% and 89%.
  - Sonic's Spin Dash is built on Take Down (power 90) and Shadow's Homing Attack on Kowtow Cleave (Dark, power 85). Both had been Quick Attack (power 40), and the two were among the weakest fighters.
  - A crossover fighter faces its foe, as in a fighting game, and turns away only to strike or dash the other way. A turn holds for a fifth of a second. Their sprites have only a right and a left view, and they had turned with every step: 135 times a minute in a CPU fight, now 43.
  - The search finds a crossover fighter by its series and game, such as "sonic battle" or "jump ultimate". The count says how many of the fighters show ("11 of 1078 fighters"). When nothing matches, it names the filters that are on ("No matches with ghost on. Turn it off, or try another name.").
  - Long series names on the cards end in "…" with a backing, instead of running under the + button.
- Royale, wild Pokémon and raids:
  - A wild Pokémon winds up for at least a third of a second before it attacks (a raid boss 0.4 s, and 0.6 s for a beam, a cone or a blast). It had used the same short wind-up as a trainer's Pokémon, often a tenth of a second. A red mark on the ground shows where the attack will go: a lane for a shot or a dash, a wedge for a cone, a ring for a blast or a landing.
  - A roll now saves your Pokémon from a wild Pokémon's attack, as well as you. It is a step behind you and could not get out of the way in time. A rival trainer's attacks still hit it. A stand-in player who rolls a quarter of a second after the mark shows dodged every shot and strike in tests, and one who walks out of the lane dodged 38 to 100% of shots, by range. Before, with no mark to go on and reacting to the shot itself, rolling dodged only shots from 230 px away, and walking at most half of them.
  - A raid boss cannot be caught until it is down to its gold mark (30% of its health). A ball thrown at it before then goes back into your bag, with a line saying why, and the ball key does not throw at it. The mark is drawn on its health bar, and the bar says CATCH IT! once it is down. A ball thrown too early had been lost.
  - A raid boss is 5 levels above the middle trainer's level, between 15 and 28. Alone, a stand-in player whose trainers were near the middle level downed it in 32 to 42 fights of 48, by level. It had been 1 to 7 of 12, with none caught.
  - The raid's prize goes to whoever did the most damage to the boss: they get double EXP, and its loot is kept for them for 15 seconds. The feed says who it is for. It had gone to whoever landed the last hit and whoever got to the loot first.
  - Two wild Pokémon at most go after the same trainer at once. A flock had all attacked together. (Until 1.93.0 one that only stood waiting counted as one of the two.) A stand-in player at level 14 lost 2 fights of 18 to three Pidgey, Rattata or Spearow at level 9, and 4 of 18 to four, against 2 to 7 of 8 before.
  - A wild Pokémon attacking you stays where you can see it on a phone. It had kept its distance, up to 230 px, which was off the edge of an upright phone's screen. (On a phone held sideways or a computer it could still stand off the top or bottom edge until 1.93.0.)
  - Strong species that attack on sight (base stat total over 400) come at lower levels, by one level for every 50 points over 400, so they are as tough as they look.

## 1.66.0: A playtest of the Royale's trainer fights, sound, tablets and odd screen sizes

- Aiming at a trainer without a mouse:
  - A shot leads its target by how far they will walk before it gets there: the move's wind-up plus its flight, taken at 0.8 so a rival who turns is still near the line. It had always aimed a sixth of a second ahead. In tests against a rival walking one way, hits went from 0% to 79% at 200 px and at 300 px. Against one strafing back and forth they went up at 200 px and 300 px but down at 100 px, from 88% to 79%.
  - Hit by a trainer, your aim goes back at them for 3 s, even with a wild Pokémon nearer. It had gone at the nearer wild one.
  - With a controller, the right stick snaps to a rival within about 11° of where it points and leads them. In tests aimed 5° to 10° off, hits at 150 px to 250 px went from between 0% and 21% to between 30% and 73%.
- A move pressed while your Pokémon is still recovering from the last one waits and goes as soon as it can. A quick second tap had often been lost.
- After a move, the other move buttons show the recovery with a lighter shade that drains, so you can see when the next move will go.
- The music drops while the Royale is paused, as it does in Battle.
- On a phone the result card is laid out for the screen: a smaller portrait, the stats two by two, larger party cells and full-width buttons. Its smallest text is 9.5 px on a 360 px phone and 10 px on an iPhone. It had been the computer's card shrunk to fit.
- On a touch screen the pause screen's switches and buttons are 44 px tall and solid, so the tip behind no longer shows through.
- On a 360 px phone the panel's smallest text (the TRAINER, HP and EXP labels and the type labels) is drawn a size larger. It had come out at 7.6 px.

## 1.65.0: A playtest of the Royale's opening, riding and interiors

- The drop:
  - Hold the mouse button or your finger down and your landing spot keeps moving on ahead of you, so you can glide past the edge of the screen. A click or tap had only reached what was on screen, a small part of where you could land on an upright phone.
  - A waypoint set on the big map during the drop steers the glide by itself until you steer. The message said "Your drop glides toward it", but it had not. The prompt says when you are gliding to your waypoint.
  - Your parachute is drawn over the airship as you jump. It had been hidden under the ship.
- A tip about something on screen (a wild Pokémon, a sleeping one, an angry one, a shy one, or wading in shallow water) cuts in within a second instead of waiting behind the general tips. If what it was about has gone by the time it would show, it is dropped and comes again next time. (On a phone, until 1.94.0, a wild Pokémon up to 260 px to your side counted, further than an upright phone shows, so such a tip could come with none in sight.) A general tip it cut short comes back later if it had shown less than half its time.
- Knocked off a flying Pokémon over deep water, you land in the water and swim. You had been moved to the nearest shore, or to a random spot on the island when no shore was near. A Rookie, who never swims, is still put ashore, and over a roof or a wall you are still moved off it.
- A starter whose later form carries you another way says so on its card: Dratini reads "→ Dragonite at 35 · surfs now · flies at 35". A line too long for the card goes onto two lines.

## 1.64.0: A playtest of the Royale's items, catching, evolution and the Pokémon screen

- A downed raid boss is caught as often as its chance says. The ball tiles showed 80% to 99%, but the roll left out your share of the damage, so a Poké Ball caught it about 3% of the time.
- A ball tapped in your item bar goes at the wild Pokémon you have been weakening, even with a healthy one a little nearer. A gold ring round its catch chance shows which one the ball will go at. (Until 1.94.0 the ring showed only where that Pokémon's label did, and with two side by side the label often went to the other one.)
- Learning a move on a computer:
  - The move card's slots read [T, 1] to [T, 4] and [T, N] until you press T, because a bare 1 to 4 uses a move. They had read [1] to [4].
  - A bare N opens the map, as it does with no card up. It had thrown the move away.
  - A move card you leave alone for 15 s is kept instead of lost. The news line says so, and the card comes back the next time you open your Pokémon (from the map's POKÉMON tab too, since 1.94.0), where the match waits while you choose. Most cards turn up in the middle of a fight.
- HEAL (R) no longer spends a Potion on a Pokémon missing a hit point or two while you, the trainer, are hurt.
- USE (X) no longer uses an evolution stone. It had used one on Eevee before a Rare Candy. You choose who gets a stone in your bag.
- With one free slot left in your pen, a second ball waits until the first catch is done. Both had been caught, and the second let go.
- The item bar puts balls first, then medicine, drinks, X items, and the rest. What doesn't fit goes into the bag's +N. Potions had been the ones pushed off by the slots for TMs, held items and vitamins.
- The Pokémon screen asks twice before a fainted Pokémon from your pen takes a healthy one's place in your party, and tells you to revive it first. (Until 1.94.0, chosen the other way round, it named the wrong one to choose again.) After a release it says to bring one in from your pen only if one there can fight.
- On a phone:
  - The party bar is taller held upright, with each name on its own line in larger letters, cut short with a dot as the games do. The names had been 6 to 7 px, cut to three letters.
  - The item bar's tiles are 40 px instead of 36.
  - A wild Pokémon's catch chance is 2 px bigger.
  - On the Pokémon and bag screens, Lv, FAINTED, FREE, status, pocket names and NEW are a point bigger, and the tabs are easier to hit.

## 1.63.0: A playtest of the Royale's bots, storm endgame and spectating on a phone, against a stand-in player with human reaction times

- Rival trainers react as a person does. A rival that sees you takes 0.25 to 0.5 s to notice you (a Rookie the longest, a Leader the least), and its first move at someone new is a wider snap shot. They had started a move at you within about 0.1 to 0.25 s of you coming near, faster than anyone could. Against the stand-in player, the median time to a rival's first move went from 233, 117, 117 and 83 ms (Rookie, Ace, Veteran, Leader) to 450, 367, 283 and 267 ms. Rookies, Aces and Veterans also aim less far ahead of a moving target, and Rookies aim wider. A match still lasts about 15 minutes, and rivals knock each other out at the same pace as before.
- For your first half minute on the ground, no rival picks a fight with you unless you hit it first. With nothing locked on, your moves now aim at a wild Pokémon before a rival in that time. Before, a move meant for a wild Pokémon could hit a rival standing nearer, and that ended your cover.
- The storm chip counts down: CLOSING 0:42 while a circle closes, OVERTIME 1:10, and SUDDEN DEATH 0:22 when nobody has a Pokémon left to fight. Once the circle is gone it says NO SAFE ZONE. In the storm, the banner then says NO SAFE ZONE: LAST ONE STANDING WINS, with no arrow to a circle that isn't there. The tip about your first wild Pokémon no longer comes up in overtime.
- From the third storm on, the minimap zooms in on the circle, so on a phone's small map the last circles aren't a dot.
- When a rival wins while you are out, the result card fades in instead of flashing on.
- Spectating: the trainer's name has a line of its own. It had shared a line with their Pokémon's name and been cut short. A ring round their portrait shows the trainer's HP, and a bar under the name their Pokémon's.
- On a phone:
  - The bag sits a thumb's width (24 px) above the stick, and moves up when the HUD size setting or the home bar's safe area raises the stick. It had been 10 px above, and could overlap the stick.
  - A move's cooldown seconds show under its name, where the move's kind goes, instead of over the name.
  - The pause button is 36 px above the moves instead of 18, and the line of news beside it keeps clear of it.
  - The smallest words on your card (TRAINER, HP, EXP, types and status) are 2 px bigger (the types and status only 1 px, until 1.94.0).
- Settings hides TILT unless the 3D view is on, and LEFT-HANDED on a computer with a mouse. HUD on the pause card lights up like VIEW and CAMERA.
- A browser that blocks storage (some private windows) now says so once: your teams, settings and records last only until the page closes. Long messages in the small notice at the bottom wrap and stay up longer.

## 1.62.0: A playtest of the Royale's stacked and 3D views, Settings and saving, and the online lobby when the network fails

- With the stacked view's camera turned, damage numbers and call-outs such as HEALED! float over whoever they are about. They had been pinned to a point on the ground a little away from whoever they were about, so with the camera turned they slid to one side or sat on top of a nameplate.
- Doors with the camera turned: a building can stand in front of its own door, so each door near you gets a gold ring with an arrow that points the way in. Walking into a building with the camera at 180 degrees, holding the key turned you straight round and back out of the door (indoors is always north up, so the same key meant the other way): now you keep walking the same way until you let go of the key or the stick. (Until 1.94.0 a camera turn in a slow frame could be taken for that jump too.) The tip says "Walk into a door" instead of "Walk up".
- A controller turns the camera: hold View and press LB or RB (View on its own still opens your Pokémon, as you let go). The labels by the turn buttons are bigger and outlined, and name the controller's buttons once one is used.
- VIEW and CAMERA are on the Royale's pause card, as Settings cannot be opened mid-match, though two tips sent you there. Settings' CAMERA button now shows the distance you last zoomed to in a match.
- A 3D view too slow for the device now gives up and goes back to 2D: frames slower than a quarter second had been left out of its measure, so the slowest devices never did. Settings and the pause card then say VIEW: 3D (TOO SLOW: OFF). (Since 1.94.0 a press of VIEW then tries 3D again; it had gone on to FLAT.)
- Effects and sounds near you play with the camera turned too: what counted as on screen ignored the turn, so at 90 degrees on a wide screen, things at the screen's sides went quiet.
- The airship is no longer drawn for half a minute after you land, far off the screen.
- Online: opening a room gives up after 20 s with a message if the matchmaking server does not answer (it had waited for good). Pasting an invite link into the code box takes the code out of it (it had become HTTPS). A code with 0, 1, I, L or O in it gets a message, as codes never use them. A match whose connection drops says "Connection lost", not "Your rival left", the clock reads "connection trouble…" after 2.5 s with nothing heard, and closing the tab mid-match tells the rival at once.
- Saving: a save with no teams in it lost every other setting and record too; now only the teams are left out. Records read from a damaged save can no longer show as negative or wrap round past two billion.
- A small nudge of the mouse while you play with the keyboard or a controller no longer switches aim to the mouse: it takes a real move (or a click).

## 1.61.0: A playtest of Battle (1v1) on a computer and a phone, with a keyboard, a mouse, a controller and touch, against a stand-in player with human reaction times and aim

- The result card waits for you. With a controller, B (the ultimate) or A (the dodge) pressed as the last Pokémon fell used to skip the result and go to TEAMS or start a rematch before the card showed. Now nothing counts until the card is up, and for 0.4 s after. Then the D-pad moves between its buttons, A presses the one with the ring (it starts on NEXT after a ladder win, as Enter does, else REMATCH, after a draft too since 1.104.0), and B is TEAMS. A key line on the card says so.
- From the keyboard, Enter presses the button that has focus: on TEAMS it had started a rematch. Tab and the arrow keys stay on the card instead of wandering into the buttons hidden behind it, and Esc is TEAMS.
- The CPU's Protect waits until your move has been in sight as long as a person needs to react, as its dodges already did. It had fired within about 0.1 s of your move starting, faster than anyone could, and blocked about four hits a fight on every difficulty. Blocked hits fell by 80–90%.
- Hard is beatable. A casual player won about 1 in 10 on Hard against the stated aim of about a third. Hard now attacks in twos with a longer rest instead of threes, and sees a threat after 16 frames (267 ms, the fastest a person reacts) instead of 13. Against the stand-in player that is 32% with mouse aim and 44% with auto-aim; Normal is 79% and Easy 98%.
- The CPU brings held items only as you do: on Easy and Normal it holds as many as you gave your team (so a new player with none faces none); on Hard every CPU Pokémon holds one. Every CPU Pokémon used to hold one (half of them +12% damage) while a new player had none. Each side's held item now shows beside its name on the health bar (point at it for what it does), dimmed once a Potion is used.
- With a controller, the How to fight card names the controller's buttons, A, B or Menu starts the fight, and View no longer quits from it.
- In the draft, picking a Pokémon keeps your place: the keyboard's focus (and the controller's ring) stays on the card, or moves to the card just taken, instead of falling to the page or jumping to the close button.
- Easier to read: type labels in Battle, on a Pokémon's page and in the draft are dark on light types and white on dark ones (white on Electric had been 1.9:1). YOU and FOE sit on a dark chip (2.9:1 over the Ice and Seaside arenas). The key hints on the move buttons are brighter. The PSN and TOX chips are lighter so their dark letters read. Upright on a phone, the type dots on the health bars are short names (ELE, FIR) rather than colour alone. In the draft a taken Pokémon's picture fades but its name and tag stay readable, and in the ladder a locked trainer's picture fades, not its words.
- The next trainer's Battle button in the ladder showed white on white since 1.56.0; it is red again.
- On a device set to reduce motion, Battle holds still too: the ultimate's banner fades in and out where it stands instead of sliding across, no confetti falls and no cameras flash in the stands, an arena hazard's ring and the supply box's last seconds no longer flash, the VS banner fades without sliding, and a move coming off cooldown no longer pulses.
- Upright on a phone, the camera frames the space under the health bars as it really is. It measured them before their names and types were filled in, 15 to 18 px short, so a fighter near the top could sit under them.
- Also in 1.61.0, in the Royale and the menu:
  - Wild Pokémon standing close together no longer pile their labels on each other: only the one that matters most (the one you are locked on to, then, since 1.94.0, the one a ball from your bag would go at, then one fighting you, about to attack, or hurt, then the nearest) shows its level, health and catch chance; the others show theirs when they move apart or you come closer. The red ! and the Zzz still show for all of them.
  - While a new move's card is up, the key line at the bottom steps aside, as it ran under the card's edge.
  - The mouse's starter card has a white outline: the yellow one was an Electric card's own edge.
  - How to play: the arrow keys move between Pokémon on the menu (and the first Tab can skip to Battle and Royale), holding a move key keeps using it, the temper marks are named (▲ attacks on sight, » runs off), and a light push of the stick sneaks with a controller.

## 1.60.0: A playtest on a computer, with a keyboard, a mouse and a controller, and for accessibility

- Bots dodge fairly. A bot saw each shot the moment it was fired and rolled clear of 38% (Rookie) to 97% (Leader) of them. Now it notices a shot only after a reaction time (6 to 12 frames, by tier; now 9 to 15) and gets one try per shot at its tier's dodge rate: from 200 px about 5, 10, 18 and 30% of shots, and none from close range.
- The mouse in a fight: the right and middle buttons always use your move or throw a ball, even over the HUD, and a left click on a HUD panel that is not a button attacks. Right-clicking the minimap or POKÉMON used to open a screen mid-fight.
- Holding a move key or a mouse button keeps using the move, as holding a controller trigger already did.
- Each Poké Ball on the item bar shows its own catch chance for the wild Pokémon it would be thrown at. (Until 1.95.0 it also showed one for a raid boss not yet down, which a ball is not thrown at.)
- The pause card works from the keyboard: it opens on RESUME, Tab or the arrow keys move between its buttons, Enter presses one, Esc or P resumes, and a line on the card says so. SHAKE can be switched there too. With a controller the D-pad moves between them, A presses, B or Menu resumes and View quits, and the line says that instead.
- Tips and labels name the controller's buttons when you play with one: up on the D-pad throws a ball, View opens your Pokémon, left on the D-pad rides, RB in the Pokémon screen opens the bag, and the Pokémon and Bag screens say how to work them. A light push of the stick sneaks with a controller, as on a phone. (Until 1.95.0 a few messages still said Tab, Q/E, 1-3 or click.)
- Text that was hard to read: the white TRAINER and HP numbers on the green bars now have a dark outline, and type labels are dark on light types (Electric, Ice, Ground and others) and white on dark ones. White on Electric had been 1.9:1.
- A wild Pokémon shows its temper with a mark as well as a colour: ▲ before the level of one that attacks on sight, » before one that runs off (a shiny one's too, after its ★, since 1.95.0). On the minimap and the big map an angry wild Pokémon is a triangle, and a rival trainer is a red diamond with a dark edge; rivals had been red dots, nearly the colour of an angry wild one.
- After you are knocked out, Esc and Enter wait until the result card shows: a key pressed as you went down used to leave the match. Esc while watching another trainer takes you back to the result card, and Esc there leaves. With a controller Menu does the same as Esc (the chip said Menu leaves, until 1.95.0).
- On a device set to reduce motion, the warnings that throb hold still: the low-HP glow, a wild Pokémon's red !, the heal nudge, the arrow back to the safe zone, NEW on the bag and the legendary on the minimap (and, since 1.95.0, on the big map, with your waypoint's ring).
- Over the Royale's buttons the cursor is a pointing hand; over the field it stays the crosshair.
- Upright on a phone, while a new move's card is up the camera lifts the field a little, so your trainer is not under the card.
- On the big map, place names keep clear of the Pokémon Center pins and of your arrow.

## 1.59.0: A mid-game playtest on a phone

- On a narrow phone the top-left HUD is shorter: the ALIVE and storm chips sit side by side under the minimap's left edge instead of one under the other, so your card, party and RIDE row end about 30 px higher and the field shows more round you.
- A finger that just misses a small button presses it: on a phone every Royale button takes taps over at least 44 × 44 px where nothing else is (the map's GO buttons, CLEAR, CLOSE, the party chips), and a near miss inside a screen no longer lands on its backdrop instead. A mouse still has to hit the button itself.
- On a narrow phone the town or raid card waits while a catch, a knockout or other news that matters has the low feed line, and the feed line waits while the card shows; they no longer overlap.
- Upright on a phone, YOU'RE IN THE STORM shows just under your card and party instead of across them.
- The tip about riding goes once you have ridden, and the tip about doors once you have gone through one, instead of showing anyway. "Holding on" on a phone says to tap a Poké Ball in your bag (there is no BALL button).
- On the minimap and the big map you are a white arrow pointing the way you face, with a ring that grows from it; you had been a yellow dot, the same yellow as the item balls round you.
- The smallest text in the Pokémon, Bag and Map screens is a size larger (7–8 px labels, type and status chips, key hints and map grid letters are now 8–9 px), since held sideways those screens are drawn at 87%.
- A Pokémon in your pen with a full party shows one wide SWAP IN button; SWAP IN and SWAP beside it did the same thing.
- A stone that evolves a Pokémon at once (in the pen, or mid-fight) says "Growlithe evolved into Arcanine!", not "Arcanine is evolving!".

## 1.58.0: A first-time player's playtest

- Tips come in a better order: one about what is on screen (a wild Pokémon, a sleeping one, a door, shallow water, a red or blue level) goes ahead of the general landing tips, and "holding on: throw a ball now" cuts in at once. A tip about a screen you have already opened (the bag, the big map, your Pokémon) is dropped, and one about something on screen is dropped if it waited more than 15 to 20 seconds for its turn.
- Tips run on game time: they wait while the game is paused or a menu is open, and last as long at any frame rate (before, a fast screen hurried them and a pause could hide the next one).
- On a narrow phone the one-line feed shows the most important news of the last few seconds (a catch, a knockout, a raid, the storm, an evolution), not just the newest line: "Gotcha!" is no longer replaced by "Go!" in the same moment. Where there is no room for the feed above a tip, that news takes the tip's place for a moment and the tip waits (before, the feed was hidden whenever a tip showed).
- Your first half minute on the ground: no rival picks a fight with you, even one that landed right beside you, unless you hit it first. In a test, a rival that landed next to you used to attack within half a second; now it waits the 30 seconds.
- Choosing your partner on a phone held upright shows the six cards two across at full size (three across had shrunk them, and their text, by a third).
- A fainted Pokémon's move buttons no longer show frozen cooldown numbers (on a computer's move bar too, since 1.95.0). With no Revive and no Pokémon able to fight, HEAL says to bring one in from the pen, or to catch one or find a Pokémon Center, instead of saying to switch.
- The bag says HEAL (or the controller's B) picks the right medicine, not R, on a phone.

## 1.57.0: Fixes from an endgame playtest

- Spectating: when the trainer you watch is knocked out by the storm or a wild Pokémon, the camera moves on to the next trainer still in (before, the chip and the camera stopped on nobody). (Until 1.95.0 it went back to the first one still in, not the next.)
- The winner's SURVIVED time stops when they win, instead of counting on under the result card.
- The big map places each name where no other name is: under its place, else above, right or left of it; towns go first, and a landmark name with no room left is not drawn (the place still takes a tap for a waypoint).

## 1.55.0: Fixes from a second playtest

- Phones held upright: the kill feed no longer runs across you. While you are on foot it shows only the newest line, low down over the item bar (above a tip or UNDER ATTACK when one is up, and not while a move card is up). A tap on the feed now goes through to the field. The move card is shorter (no portrait) and sits clear of you, the drop banner fits the screen above the stick (TAP WHERE TO LAND · STICK STEERS), and the camera on the way down keeps you clear of the card at the top.
- Out inside a building: the camera now pulls back over the island from its door, not over an empty black space, and the town or HOUSE banner goes away.
- UNDER ATTACK says what to do when you have no Pokémon out: NEXT POKÉMON COMING, SEND A POKÉMON OUT, USE A REVIVE or NO POKÉMON CAN FIGHT.
- Tall trees and houses go see-through over rivals and Pokémon near the middle of the screen, not only over you, so nothing fights you unseen. (In VIEW: 3D only since 1.96.0, where what stands in front dithers away round them.)
- With a full party and a full pen, the catch chance under a wild Pokémon reads FULL.
- The paired trainer classes have different names: Swimmer ♂ and ♀, Expert ♂ and ♀, Pokéfan ♂ and ♀.
- A long Pokémon name fits its box on the result card (smaller, then cut with …).
- Sprites that ship with the game (trainers and crossover fighters) load even while the Sprite Collab host is slow or offline: they no longer wait out its retry pause, and they have their own download slots.
- The HUD SIZE button on the pause screen is no longer drawn like RESUME.
