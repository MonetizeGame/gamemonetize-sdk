/*!
 * gamemonetize-sdk: small wrapper around the GameMonetize.com HTML5 SDK.
 * The ad code itself always loads from https://api.gamemonetize.com/sdk.js, so games get ad updates
 * without a new build. This file only loads it and gives it a promise-based API.
 * MIT License, GameMonetize.com
 */

const SDK_URL = "https://api.gamemonetize.com/sdk.js";
const SCRIPT_ID = "gamemonetize-sdk";

let initPromise = null;
const listeners = {};

function emit(name, event) {
  (listeners[name] || []).slice().forEach((fn) => {
    try { fn(event); } catch (e) { console.error(e); }
  });
  (listeners["*"] || []).slice().forEach((fn) => {
    try { fn(event); } catch (e) { console.error(e); }
  });
}

/** Listen to an SDK event, e.g. "SDK_GAME_PAUSE", "SDK_GAME_START", "SDK_REWARDED_GRANTED", or "*" for all. Returns an unsubscribe function. */
export function on(name, fn) {
  (listeners[name] = listeners[name] || []).push(fn);
  return () => off(name, fn);
}

export function off(name, fn) {
  const l = listeners[name];
  if (l) { const i = l.indexOf(fn); if (i > -1) l.splice(i, 1); }
}

function once(names, timeoutMs) {
  return new Promise((resolve) => {
    let done = false;
    const offs = [];
    const finish = (e) => {
      if (done) return;
      done = true;
      offs.forEach((u) => u());
      clearTimeout(timer);
      resolve(e);
    };
    names.forEach((n) => offs.push(on(n, finish)));
    const timer = setTimeout(() => finish(null), timeoutMs);
  });
}

function api() {
  return typeof window !== "undefined" ? window.sdk : undefined;
}

/**
 * Load the GameMonetize SDK. Call it once, as early as possible.
 * @param {{gameId: string, onPause?: Function, onResume?: Function, onEvent?: Function, autoAd?: boolean}} options
 *   gameId: your game ID from the GameMonetize.com account (Games → your game).
 *   onPause / onResume: mute and pause your game while an ad plays, and continue afterwards.
 *   autoAd: false turns off the automatic ad after the player's first tap (when the game never asks for one).
 * @returns {Promise<boolean>} true when the SDK is ready, false when it could not load (for example an ad blocker).
 *   The game must start either way.
 */
export function init(options) {
  if (initPromise) return initPromise;
  if (typeof window === "undefined" || typeof document === "undefined") {
    return (initPromise = Promise.resolve(false));
  }
  const o = options || {};
  if (!o.gameId) throw new Error("gamemonetize-sdk: init({ gameId }) is required");

  const sdkOptions = {
    gameId: String(o.gameId),
    onEvent(event) {
      const name = event && event.name;
      if (name === "SDK_GAME_PAUSE" && o.onPause) { try { o.onPause(event); } catch (e) { console.error(e); } }
      if (name === "SDK_GAME_START" && o.onResume) { try { o.onResume(event); } catch (e) { console.error(e); } }
      if (o.onEvent) { try { o.onEvent(event); } catch (e) { console.error(e); } }
      if (name) emit(name, event);
    }
  };
  if (o.autoAd === false) sdkOptions.autoAd = false;
  window.SDK_OPTIONS = sdkOptions;

  initPromise = new Promise((resolve) => {
    const ready = once(["SDK_READY"], 10000).then((e) => !!e || !!api());
    if (!document.getElementById(SCRIPT_ID)) {
      const s = document.createElement("script");
      s.id = SCRIPT_ID;
      s.src = SDK_URL;
      s.async = true;
      s.onerror = () => resolve(false);
      (document.head || document.documentElement).appendChild(s);
    }
    ready.then(resolve);
  });
  return initPromise;
}

/**
 * Show a normal (interstitial) video ad, e.g. at game start or between levels.
 * The SDK decides if an ad plays now (it keeps a minimum time between ads).
 * Resolves when the game can continue. Never rejects.
 * @returns {Promise<void>}
 */
export function showAd() {
  const s = api();
  if (!s || typeof s.showBanner !== "function") return Promise.resolve();
  const back = once(["SDK_GAME_START"], 120000).then(() => undefined);
  try { s.showBanner(); } catch (e) { return Promise.resolve(); }
  return back;
}

/** true when a rewarded ad can be offered now: show your "Watch an ad for a reward" button only then. */
export function rewardedReady() {
  const s = api();
  try { return !!(s && typeof s.rewardedReady === "function" && s.rewardedReady()); } catch (e) { return false; }
}

/**
 * Show a rewarded ad. Call it straight from the player's click or tap on your reward button.
 * Give the reward only when the result says rewarded: true (the player watched the whole ad).
 * Never rejects.
 * @returns {Promise<{rewarded: boolean, reason: string}>}
 *   reason: "completed", "skipped", "no_ad", "timeout", "no_click", "limit", "busy", "bot", "not_ready", "disabled"
 */
export function showRewarded() {
  const s = api();
  if (!s || typeof s.showRewarded !== "function") return Promise.resolve({ rewarded: false, reason: "not_ready" });
  try {
    return Promise.resolve(s.showRewarded()).catch(() => ({ rewarded: false, reason: "no_ad" }));
  } catch (e) {
    return Promise.resolve({ rewarded: false, reason: "no_ad" });
  }
}

const GameMonetize = { init, showAd, showRewarded, rewardedReady, on, off };
export default GameMonetize;
