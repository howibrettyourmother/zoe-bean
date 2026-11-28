# Zoe Bean: Candy Adventure 🍬💖

A one-tap jelly-bean platformer for Zoe (iPad landscape first). A Games by Dad game.

**Play:** https://howibrettyourmother.github.io/zoe-bean/?kid=zoe

## How it plays
- Zoe Bean (a glossy pink jelly bean with her big bow) runs by herself. **Tap to jump, tap again in the air to double-jump.**
- **3 candy worlds:** Gumdrop Meadow, Chocolate River and the Candy Castle. Each has 3 levels and a boss.
- **Every level has a goal:** reach the candy castle at the end. On the way, grab wrapped candies, rescue 3 baby jelly beans from bubbles (they follow her in a little line) and dodge sour gummy blobs, sticky taffy, rolling gobstoppers and falling sour drops.
- **Stars (1 to 3):** 1 for reaching the castle, 1 for collecting most of the candy, 1 for rescuing all 3 babies. The sparkle score goes up for candy, babies and bouncing on baddies.
- **Gentle:** 5 hearts. A sour hit costs a heart and bumps her back. A fall into the river puts her back right before the gap, and after two falls Doodle Bean builds a marshmallow bridge. If the hearts run out they refill at the last lollipop checkpoint. There is no game over.
- **Doodle Bean** (an orange jelly-bean boy cat with ears, whiskers and a tail, no bow) is the power-up. Pop his bubble and he rides along for a while, pulls candy in and toots away one hit. Once 8 stars are earned he becomes playable (pick him in the Wardrobe), and Zoe Bean becomes the helper.
- **Bosses:** Grumpy Gumball, Bubblegum Blob and the Sour Gummy King. Jump over what they roll at you, then grab the cupcake so Doodle Bean blasts them with a rainbow toot. Three tickles and they turn sweet.
- **Dance party:** beating a boss opens a dance party set to the Zoe Bean song. Tap to make everyone twirl. After that it stays on the map.
- **Wardrobe:** stars unlock outfits: Rainbow Bow, Flower Crown, Bunny Ears, Princess Tiara, Unicorn Horn, Heart Glasses, Fairy Wings and Queen Crown.

Big **◀ 🏠 Back** pill top-left: in a level it pauses ("Keep playing / Map / Go home"); elsewhere it goes back to the map or Zoe's hub.

Progress saves per kid in `localStorage` (`zb_<kid>_save`). `?kid=zoe|alex` picks the save and the hub to return to.

## Tech
Plain canvas + WebAudio, no build step. `src/art.js` draws the characters and props from AI-generated sprites in `g/` (with the original canvas-path drawings as fallback), and `src/game.js` layers them with photo parallax backdrops. `src/game.js` is the game, `src/audio.js` the sound. The service worker precaches everything and is network-first for HTML/JS. Play time goes to the private kids-play-log as `zoe-bean`.

Test hooks only with `?test` (`window.__ZB`, with an autopilot used to confirm every level can be finished).
