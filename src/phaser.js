/*!
 * gamemonetize-sdk/phaser: Phaser 3 plugin for GameMonetize.com ads.
 * Pauses the game loop and mutes the sound while an ad plays, and continues afterwards.
 * MIT License, GameMonetize.com
 *
 *   import GameMonetizePlugin from "gamemonetize-sdk/phaser";
 *   new Phaser.Game({
 *     ...,
 *     plugins: { global: [{ key: "GameMonetize", plugin: GameMonetizePlugin, start: true,
 *                           mapping: "gamemonetize", data: { gameId: "YOUR_GAME_ID" } }] }
 *   });
 *   // in any scene:
 *   await this.gamemonetize.showAd();
 *   const r = await this.gamemonetize.showRewarded(); if (r.rewarded) giveCoins();
 */
import Phaser from "phaser";
import * as core from "./index.js";

export default class GameMonetizePlugin extends Phaser.Plugins.BasePlugin {
  constructor(pluginManager) {
    super(pluginManager);
    this.adPlaying = false;
    this._wasMuted = false;
    this._offs = [];
  }

  /** data from the game config: { gameId, autoAd } */
  init(data) {
    this.options = data || {};
  }

  start() {
    if (this._started) return;
    this._started = true;
    this._offs.push(core.on("SDK_GAME_PAUSE", () => this._pause()));
    this._offs.push(core.on("SDK_GAME_START", () => this._resume()));
    if (this.options && this.options.gameId) {
      this.ready = core.init({ gameId: this.options.gameId, autoAd: this.options.autoAd });
    } else {
      console.warn("GameMonetizePlugin: no gameId in the plugin data, ads are off");
      this.ready = Promise.resolve(false);
    }
  }

  _pause() {
    if (this.adPlaying) return;
    this.adPlaying = true;
    const g = this.game;
    try { this._wasMuted = !!g.sound.mute; g.sound.mute = true; } catch (e) {}
    try { g.loop.sleep(); } catch (e) {}
    g.events.emit("gamemonetize-ad-start");
  }

  _resume() {
    if (!this.adPlaying) return;
    this.adPlaying = false;
    const g = this.game;
    try { g.loop.wake(); } catch (e) {}
    try { g.sound.mute = this._wasMuted; } catch (e) {}
    g.events.emit("gamemonetize-ad-end");
  }

  /** Normal video ad, e.g. between levels. Resolves when the game can continue. */
  showAd() { return core.showAd(); }

  /** true when a rewarded ad can be offered now */
  rewardedReady() { return core.rewardedReady(); }

  /** Rewarded ad, called from the player's click. Resolves to { rewarded, reason }. */
  showRewarded() { return core.showRewarded(); }

  /** Listen to any SDK event, e.g. "SDK_REWARDED_GRANTED". Returns an unsubscribe function. */
  on(name, fn) { return core.on(name, fn); }

  destroy() {
    this._offs.forEach((u) => u());
    this._offs = [];
    super.destroy();
  }
}

export { GameMonetizePlugin };
