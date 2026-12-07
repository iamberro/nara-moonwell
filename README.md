# Nara and the Moonwell

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/iamberro/nara-moonwell/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/iamberro/nara-moonwell/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete point and click adventure in one painted scene. Nara, keeper of the old well, has one night to relight the Moonwell lantern before the crater lake's tide floods the courtyard.

**The game:** 1 moonlit courtyard, 1 heroine who walks where you click, 5 hotspots (old well, tide chest, lantern post, moonflower vine, Nara herself), 4 puzzle steps solved from the story (brass key → tide chest → lantern wick; bucket → well → water; wick → lantern; water → vine → moonlight focuses onto the lantern), an inventory strip with 2 objects, a dialogue line from an NPC who remembers what you did, a 6-minute tide clock (win by lighting the lantern, lose by flooding), and an end summary with a rank (S/A/B/C). Fully procedural — every pixel and sound is drawn or synthesized in code, no network, no external assets.

**Play:** `node serve.ts`, then open http://localhost:8080. Click to walk, click a hotspot to examine it, pick an object from the inventory strip (keys 1/2) and click a hotspot to use it. `Esc` deselects, `P` pauses, `M` mutes, `R` restarts.

**Hand in:** `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` writes the dossier; `node cli/makefun.mjs check` in the kit verifies it.

Made for the [best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) bounty on make.fun.
