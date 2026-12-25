# gamemonetize-sdk

Earn money from your HTML5 game with [GameMonetize.com](https://gamemonetize.com) video ads and rewarded ads.

- **Promise API:** `await showAd()`, `await showRewarded()`.
- **Phaser 3 plugin:** pauses the game loop and mutes the sound during ads.
- **TypeScript types** included.
- **Tiny** (about 2 KB). The ad code itself always loads from `api.gamemonetize.com/sdk.js`, so your game gets ad updates without a new build.

You need a free GameMonetize.com developer account and your game's **Game ID** (Account → Games → your game).

## Install

```bash
npm install gamemonetize-sdk
```

Or without a build step:

```html
<script src="https://cdn.jsdelivr.net/npm/gamemonetize-sdk/dist/gamemonetize.min.js"></script>
<!-- gives window.GameMonetize -->
```

## Use

```js
import GameMonetize from "gamemonetize-sdk";

GameMonetize.init({
  gameId: "YOUR_GAME_ID",
  onPause: () => { /* an ad starts: pause the game and mute the sound */ },
  onResume: () => { /* the ad is over: continue */ },
});

// Normal video ad: at game start, between levels, after "game over".
// The SDK keeps a minimum time between ads, so call it at every natural break.
await GameMonetize.showAd();

// Rewarded ad: show your "Watch an ad for a reward" button only when one can be offered.
rewardButton.hidden = !GameMonetize.rewardedReady();

rewardButton.onclick = async () => {        // must be called from the player's click or tap
  const result = await GameMonetize.showRewarded();
  if (result.rewarded) giveCoins(100);       // the player watched the whole ad
  else console.log("no reward:", result.reason);
};
```

## Phaser 3

```js
import Phaser from "phaser";
import GameMonetizePlugin from "gamemonetize-sdk/phaser";

new Phaser.Game({
  // ...your config
  plugins: {
    global: [{
      key: "GameMonetize", plugin: GameMonetizePlugin, start: true,
      mapping: "gamemonetize", data: { gameId: "YOUR_GAME_ID" },
    }],
  },
});

// in any scene
await this.gamemonetize.showAd();
const r = await this.gamemonetize.showRewarded();
if (r.rewarded) this.giveCoins(100);
```

While an ad plays, the plugin puts the game loop to sleep, mutes the sound and sets `this.gamemonetize.adPlaying`. When the ad ends, it restores both. It also fires `gamemonetize-ad-start` and `gamemonetize-ad-end` on `game.events`.

Without a build step, load Phaser first, then:
```html
<script src="https://cdn.jsdelivr.net/npm/gamemonetize-sdk/dist/gamemonetize-phaser.min.js"></script>
<!-- gives window.GameMonetizePlugin -->
```

## API

| | |
|---|---|
| `init({ gameId, onPause?, onResume?, onEvent?, autoAd? })` | Loads the SDK. Resolves `true` when it's ready, or `false` if it couldn't load (for example because of an ad blocker). **Start your game either way.** |
| `showAd()` | Normal video ad. Resolves when the game can continue. Never rejects. |
| `rewardedReady()` | `true` when a rewarded ad can be offered now. |
| `showRewarded()` | Rewarded ad. Resolves to `{ rewarded, reason }`. Never rejects. |
| `on(name, fn)` / `off(name, fn)` | SDK events: `SDK_GAME_PAUSE`, `SDK_GAME_START`, `SDK_REWARDED_GRANTED`, `SDK_REWARDED_SKIPPED`, `*` for all. `on` returns an unsubscribe function. |

`reason` values:
- `completed`: rewarded.
- `skipped`: the player skipped or closed the ad.
- `no_ad`: no ad is available right now.
- `timeout`: no ad started in time.
- `no_click`: not called from a player action.
- `limit`: the hourly limit has been reached.
- `busy`: another ad is running.
- `bot`: an automated browser.
- `not_ready`: the SDK hasn't loaded or is blocked.
- `disabled`: rewarded ads are off on this site.

## Rules

- **Rewarded ads only start from a player action.** Call `showRewarded()` in a click, tap or key handler.
- **Give the reward only when `rewarded` is `true`.**
- **Don't call ads during gameplay.** Use natural breaks: start, level end, game over.
- **Don't change the ad code or hide ads.** Follow the [GameMonetize terms](https://gamemonetize.com/terms).

`autoAd: false` turns off the single automatic ad that the SDK shows after the player's first tap when a game never asks for an ad.

## License

MIT © GameMonetize.com
