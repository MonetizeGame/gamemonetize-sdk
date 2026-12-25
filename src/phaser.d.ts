import type { GameMonetizeEvent, GameMonetizeEventName, RewardedResult } from "./index";

export interface GameMonetizePluginData {
  gameId: string;
  autoAd?: boolean;
}

/** Phaser 3 global plugin. Register with `plugins.global` and `start: true`. */
export default class GameMonetizePlugin extends Phaser.Plugins.BasePlugin {
  /** true while an ad plays (game loop asleep, sound muted) */
  adPlaying: boolean;
  /** resolves when the SDK is loaded (false if it could not load) */
  ready: Promise<boolean>;
  showAd(): Promise<void>;
  rewardedReady(): boolean;
  showRewarded(): Promise<RewardedResult>;
  on(name: GameMonetizeEventName, fn: (event: GameMonetizeEvent) => void): () => void;
}
export { GameMonetizePlugin };
