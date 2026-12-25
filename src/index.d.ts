export type GameMonetizeEventName =
  | "SDK_READY" | "SDK_ERROR" | "SDK_GAME_PAUSE" | "SDK_GAME_START"
  | "SDK_REWARDED_GRANTED" | "SDK_REWARDED_SKIPPED"
  | "STARTED" | "COMPLETE" | "SKIPPED" | "CLICK" | "AD_ERROR" | "AD_CANCELED"
  | "*" | (string & {});

export interface GameMonetizeEvent {
  name: string;
  message?: unknown;
  status?: "success" | "warning" | "error" | string;
  /** set on SDK_REWARDED_* events */
  reason?: RewardedReason;
}

export type RewardedReason =
  | "completed" | "skipped" | "no_ad" | "timeout" | "no_click"
  | "limit" | "busy" | "bot" | "not_ready" | "disabled";

export interface RewardedResult {
  /** true only when the player watched the whole ad: give the reward */
  rewarded: boolean;
  reason: RewardedReason;
}

export interface InitOptions {
  /** your game ID from your GameMonetize.com account */
  gameId: string;
  /** an ad starts: mute and pause the game */
  onPause?: (event: GameMonetizeEvent) => void;
  /** the ad is over: continue the game */
  onResume?: (event: GameMonetizeEvent) => void;
  /** every SDK event */
  onEvent?: (event: GameMonetizeEvent) => void;
  /** false: no automatic ad after the first tap when the game never asks for one */
  autoAd?: boolean;
}

/** Load the SDK. Resolves true when ready, false when it could not load (start the game either way). */
export function init(options: InitOptions): Promise<boolean>;
/** Normal video ad (game start, between levels). Resolves when the game can continue. Never rejects. */
export function showAd(): Promise<void>;
/** true when a rewarded ad can be offered now */
export function rewardedReady(): boolean;
/** Rewarded ad: call from the player's click. Give the reward only when `rewarded` is true. Never rejects. */
export function showRewarded(): Promise<RewardedResult>;
export function on(name: GameMonetizeEventName, fn: (event: GameMonetizeEvent) => void): () => void;
export function off(name: GameMonetizeEventName, fn: (event: GameMonetizeEvent) => void): void;

declare const GameMonetize: {
  init: typeof init; showAd: typeof showAd; showRewarded: typeof showRewarded;
  rewardedReady: typeof rewardedReady; on: typeof on; off: typeof off;
};
export default GameMonetize;
