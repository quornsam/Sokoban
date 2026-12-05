/* BOXXY v564 — Lantana: account award events include permanent Daily Fewest Moves diamonds. */
/* BOXXY v562: Home Screen PWA silently keeps the current core game and all level definitions available offline. */
/* BOXXY v484: cloud pack catalogue starts from the shared published-content catalogue. */
/* BOXXY v476: wait for initial account identity before presenting monthly medal notices. */
/* BOXXY v463: keep Secret Workshop drafts and editor preferences local to the browser. */
/* BOXXY v555: serialize account progress uploads; Daily completion expedites the normal sync lane without overlapping stale snapshots. */
/* BOXXY v461: release metadata/cache correction; v460 cloud-sync diagnostics retained. */
/* BOXXY v460: report account cloud-sync failures instead of silently swallowing them. */
/* BOXXY v428: account responses broadcast the player's permanent Daily gold-medal total. */
/* BOXXY v404: profile-modal bio edits stay in sync with the account view. */
/* BOXXY v403: public player bio editing and profile-safe account data. */
/* BOXXY v388: account merges retain assistance metadata from the same independent Daily move-best run. */
/* BOXXY v383: account merges retain the run-matched time and device for the independent Daily move best. */
/* BOXXY v381: Play History opens from an account-scoped local cache while D1 refreshes independently. */
/* BOXXY v365: receive server-authorised account feature flags for private Instant Move access. */
/* BOXXY v364: preserve timezone metadata from the actual fastest Daily run for recovered activity days. */
/* BOXXY v363: independent Daily personal bests retained; player sessions now renew server-side through normal account checks/cloud saves. */
/* BOXXY v360: Daily cloud merging preserves the fastest public score metadata, including its recorded device class. */
/* BOXXY v358 — exposes a read-only local player-time summary for the rotating BOXXY fact line. */
/* BOXXY v355 — iOS Sign in with Google uses Google's required redirect UX while preserving the existing BOXXY account flow. */
/* BOXXY v346 — Click-Push reporting uses merge-safe per-device state so one device cannot overwrite another. */
/* BOXXY v345 — Click-Push beta access and on/off state join account cloud sync for Basement reporting. */
/* BOXXY v331 — adds safe Google disconnect for password accounts and stabilises Google button rendering in the account sheet. */
/* BOXXY v329 — optional Google sign-in links to the existing BOXXY user/session/save architecture. */
/* BOXXY v327 — signed-in Daily completions request an immediate cloud sync so leaderboard results can refresh without waiting for the periodic sync. */
/* BOXXY v323 — standard box and target style preference joins account cloud sync. */
/* BOXXY v291 — redirect-safe offline cache generation for reliable iOS PWA relaunches. */
/* BOXXY v290 — Android native install handoff added without changing the iPhone or desktop offline flows. */
/* BOXXY v289 — signed-in offline download, iPhone Home Screen handoff and offline account continuity. */
/* BOXXY v281 — account medals added alongside cloud sync, gameplay statistics and level-attempt history. */
(() => {
  "use strict";

  const API = "/api/account";
  const GOOGLE_CLIENT_ID = "369102198200-ntq5mn9pb2s2ftf5h0uo6akm8ms6m25t.apps.googleusercontent.com";
  const GOOGLE_REDIRECT_RESULT_KEY = "boxxy-google-redirect-result-v1";
  const SYNC_INTERVAL_MS = 30000;
  const ACTIVITY_SYNC_SECONDS = 300;
  const ACCOUNT_MARKER_KEY = "boxxy-account-known-v1";
  const ALL_TIME_STEPS_KEY = "boxxy-all-time-steps-v1";
  const ALL_TIME_PUSHES_KEY = "boxxy-all-time-pushes-v1";
  const LEVEL_ATTEMPTS_KEY = "boxxy-level-attempts-v1";
  const PACK_CATALOG_KEY = "boxxy-pack-catalog-v1";
  const OFFLINE_ACCOUNT_SNAPSHOT_KEY = "boxxy-offline-account-snapshot-v1";
  const OFFLINE_REQUEST_COOKIE = "boxxy_offline_requested";
  const OFFLINE_CACHE_NAME = "boxxy-offline-v2";
  const PWA_CORE_CACHE_NAME = "boxxy-pwa-core-v1";
  const OFFLINE_META_URL = "/__boxxy_offline_meta__";
  const PWA_CORE_META_URL = "/__boxxy_pwa_core_meta__";
  const EXACT_SYNC_KEYS = new Set([
    "boxxy-active-pack-v2",
    "boxxy-additional-packs-unlocked-v1",
    "boxxy-daily-completions-v1",
    "boxxy-daily-month-medal-notices-v1",
    "boxxy-special-medal-notices-v1",
    "boxxy-daily-streak-v1",
    "boxxy-sound-v1",
    "boxxy-music-track-v1",
    "boxxy-speed-v1",
    "boxxy-legacy-zen-arrows-v1",
    "boxxy-mouse-support-v1",
    "boxxy-daily-leaderboard-sort-v1",
    "boxxy-touch-click-push-access-v1",
    "boxxy-touch-click-push-devices-v1",
    "boxxy-theme",
    "boxxy-night-mode-v1",
    "boxxy-board-style-v1",
    "push-bauhaus-music",
    "push-bauhaus-character-style-v51",
    "push-bauhaus-v29-level",
    "push-bauhaus-v33-level",
    "boxxy-completed-levels-v1",
    "boxxy-level-progress-v1",
    ALL_TIME_STEPS_KEY,
    ALL_TIME_PUSHES_KEY,
    LEVEL_ATTEMPTS_KEY,
    PACK_CATALOG_KEY
  ]);

  const entryBtn = document.getElementById("accountEntryBtn");
  const entryLabel = document.getElementById("accountEntryLabel");
  const mainView = document.getElementById("settingsMainView");
  const keyboardView = document.getElementById("settingsKeyboardView");
  const accountView = document.getElementById("settingsAccountView");
  const backBtn = document.getElementById("accountBackBtn");
  const createModeBtn = document.getElementById("accountCreateModeBtn");
  const loginModeBtn = document.getElementById("accountLoginModeBtn");
  const modeSwitch = document.getElementById("accountModeSwitch");
  const createForm = document.getElementById("accountCreateForm");
  const loginForm = document.getElementById("accountLoginForm");
  const googleGuest = document.getElementById("accountGoogleGuest");
  const googleSignInBtn = document.getElementById("accountGoogleSignInBtn");
  const googleRegistration = document.getElementById("accountGoogleRegistration");
  const googleRegistrationEmail = document.getElementById("accountGoogleRegistrationEmail");
  const googleCreateForm = document.getElementById("accountGoogleCreateForm");
  const googleCreateSubmit = document.getElementById("accountGoogleCreateSubmit");
  const googleCreateCancel = document.getElementById("accountGoogleCreateCancel");
  const details = document.getElementById("accountDetails");
  const status = document.getElementById("accountStatus");
  const createSubmit = document.getElementById("accountCreateSubmit");
  const loginSubmit = document.getElementById("accountLoginSubmit");
  const logoutBtn = document.getElementById("accountLogoutBtn");
  const deleteForm = document.getElementById("accountDeleteForm");
  const deleteToggle = document.getElementById("accountDeleteToggle");
  const deleteCancel = document.getElementById("accountDeleteCancel");
  const deleteText = document.getElementById("accountDeleteText");
  const deletePasswordLabel = document.getElementById("accountDeletePasswordLabel");
  const deletePasswordConfirm = document.getElementById("accountDeletePasswordConfirm");
  const googleDeleteBtn = document.getElementById("accountGoogleDeleteBtn");
  const usernameValue = document.getElementById("accountUsernameValue");
  const emailValue = document.getElementById("accountEmailValue");
  const joinedValue = document.getElementById("accountJoinedValue");
  const activeValue = document.getElementById("accountActiveValue");
  const syncValue = document.getElementById("accountSyncValue");
  const levelsValue = document.getElementById("accountLevelsValue");
  const packsValue = document.getElementById("accountPacksValue");
  const stepsValue = document.getElementById("accountStepsValue");
  const pushesValue = document.getElementById("accountPushesValue");
  const avatarCanvas = document.getElementById("accountAvatarCanvas");
  const medals = document.getElementById("accountMedals");
  const medalsEmpty = document.getElementById("accountMedalsEmpty");
  const bioForm = document.getElementById("accountBioForm");
  const bioInput = document.getElementById("accountBioInput");
  const bioCount = document.getElementById("accountBioCount");
  const bioSubmit = document.getElementById("accountBioSubmit");
  let bioDirty = false;
  const accountPlayHistory = document.getElementById('accountPlayHistory');
  const accountPlayHistoryContent = document.getElementById('accountPlayHistoryContent');
  let historyLoadedFor = '';
  let historyOpeningToken = 0;
  let historyBrowser = null;
  accountPlayHistory?.addEventListener('toggle', () => {
    const opening = ++historyOpeningToken;
    historyBrowser?.dispose?.();
    historyBrowser = null;
    if (!accountPlayHistory.open || !account || !window.BOXXYHistoryUI) return;
    const userId = account.id;
    historyLoadedFor = userId;
    const isCurrent = () => opening === historyOpeningToken && accountPlayHistory.open && account?.id === userId;
    historyBrowser = window.BOXXYHistoryUI.mount(accountPlayHistoryContent, query => {
      const params = new URLSearchParams(query);
      return '/api/attempts' + (params.size ? '?' + params : '');
    },window.BOXXYAttemptHistory?.localOverview?.(userId),{
      isCurrent, refreshOverview:true,
      onOverview:data=>window.BOXXYAttemptHistory?.rememberOverview?.(data,userId),
      readLocalOverview:()=>window.BOXXYAttemptHistory?.localOverview?.(userId),
      onPlay:level=>Boolean(window.BoxxyGameAPI?.playHistoryLevel?.(level.packId,level.levelToken))
    });
    // Never hold up rendering while the existing upload queue is sent to D1.
    window.BOXXYAttemptHistory?.flush?.();
  });
  window.addEventListener("boxxymonthmedalsupdated", () => renderMedals());
  window.addEventListener("boxxyspecialmedalsupdated", () => renderMedals());
  window.addEventListener("boxxymonthmedalcollected", () => { if (account) syncNow(true); });
  window.addEventListener("boxxyspecialmedalcollected", () => { if (account) syncNow(true); });
  window.addEventListener('boxxyhistorysynced',event=>{
    if (accountPlayHistory?.open && account?.id === event.detail?.userId) historyBrowser?.refresh?.();
  });
  const accountGuest = document.getElementById("accountGuest");
  const googleLinked = document.getElementById("accountGoogleLinked");
  const googleLinkedEmail = document.getElementById("accountGoogleLinkedEmail");
  const googleDisconnectBtn = document.getElementById("accountGoogleDisconnectBtn");
  const googleLink = document.getElementById("accountGoogleLink");
  const googleLinkBtn = document.getElementById("accountGoogleLinkBtn");
  const offlineBtn = document.getElementById("accountOfflineBtn");
  const offlineHelp = document.getElementById("accountOfflineHelp");
  const offlineGuide = document.getElementById("accountOfflineGuide");
  const hideScoresInput = document.getElementById("accountHideScores");
  const completeAccountPrompt = document.getElementById("completeAccountPrompt");
  const completeCloseBtn = document.getElementById("completeCloseBtn");
  const settingsBtn = document.getElementById("settingsBtn");

  if (!entryBtn || !accountView) return;

  let account = null;
  let initialAccountReady = false;
  // Read-only identity for first-completion records. Authentication remains
  // server-side; this is never used to authorise a request.
  window.BOXXYAccountIdentity = { get id() { return account?.id || ""; }, get username() { return account?.username || ""; }, get ready() { return initialAccountReady; } };
  // Read-only display statistics for BOXXY's rotating footer facts. This exposes
  // no account credentials or identifiers and always reflects the live session.
  window.BOXXYPlayerStats = Object.freeze({
    get signedIn() { return Boolean(account); },
    get activeSeconds() { return account ? Math.max(0, Number(account.totalActiveSeconds) || 0) + activeSecondsDelta : 0; }
  });
  let mode = "create";
  let busy = false;
  let lastSyncedFingerprint = "";
  let activeSecondsDelta = 0;
  let lastActivityTick = Date.now();
  let offlineBusy = false;
  let deferredAndroidInstallPrompt = null;
  let androidOfflineReady = false;
  let googleReady = false;
  let pendingGoogleCredential = "";
  let googleRenderTimer = 0;

  function broadcastAccountFeatures() {
    const features = account?.features && typeof account.features === "object" ? account.features : {};
    window.dispatchEvent(new CustomEvent("boxxyaccountfeatures", {
      detail: {
        loggedIn: Boolean(account),
        instantMoveAllowed: Boolean(account && features.instantMove),
        instantMoveUpdatedAt: Math.max(0, Number(features.instantMoveUpdatedAt) || 0)
      }
    }));
    window.dispatchEvent(new CustomEvent("boxxyaccountawards", {
      detail: {
        loggedIn: Boolean(account),
        userId: account ? String(account.id || "") : "",
        dailyGoldMedals: account ? Math.max(0, Math.trunc(Number(account.dailyGoldMedals) || 0)) : 0,
        dailyDiamonds: account ? Math.max(0, Math.trunc(Number(account.dailyDiamonds) || 0)) : 0,
        specialMedals: account && Array.isArray(account.specialMedals) ? account.specialMedals : [],
        adminMedals: account && Array.isArray(account.adminMedals) ? account.adminMedals : []
      }
    }));
  }

  function setStatus(message = "", kind = "") {
    if (!status) return;
    status.textContent = message;
    status.dataset.kind = kind;
  }

  function setBusy(next) {
    busy = Boolean(next);
    [createSubmit, loginSubmit, googleCreateSubmit, googleDisconnectBtn, logoutBtn, deletePasswordConfirm, bioSubmit, hideScoresInput].forEach(button => {
      if (button) button.disabled = busy;
    });
  }

  function isStandaloneDisplay() {
    return Boolean(window.navigator.standalone) || window.matchMedia?.("(display-mode: standalone)")?.matches === true;
  }

  function isAppleMobile() {
    const ua = navigator.userAgent || "";
    const platform = navigator.platform || "";
    return /iPhone|iPad|iPod/i.test(ua) || (platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function isAndroidMobile() {
    return /Android/i.test(navigator.userAgent || "");
  }

  function prepareAndroidInstallPrompt() {
    if (!isAndroidMobile() || isStandaloneDisplay()) return;

    window.addEventListener("beforeinstallprompt", event => {
      event.preventDefault();
      deferredAndroidInstallPrompt = event;
      if (account) refreshOfflineButton();
    });

    window.addEventListener("appinstalled", () => {
      deferredAndroidInstallPrompt = null;
      if (offlineHelp && account) offlineHelp.textContent = "The playable game is stored on this device and BOXXY is installed.";
      setStatus("BOXXY INSTALLED · OFFLINE PLAY READY", "success");
      refreshOfflineButton();
    });

    // Android needs an installed service worker before some browsers will
    // advertise the native PWA install prompt. Registration alone does not
    // download BOXXY's opt-in offline pack.
    registerOfflineWorker().catch(() => {});
  }

  function promptAndroidInstallNow() {
    if (!isAndroidMobile() || isStandaloneDisplay() || !deferredAndroidInstallPrompt) return null;

    const installPrompt = deferredAndroidInstallPrompt;
    deferredAndroidInstallPrompt = null;
    try {
      // Must be invoked directly from the player's button press so Android's
      // browser is allowed to show its native install sheet.
      const shown = installPrompt.prompt();
      return Promise.resolve(shown)
        .then(() => installPrompt.userChoice)
        .then(choice => {
          if (choice?.outcome === "accepted") {
            if (offlineHelp) offlineHelp.textContent = "BOXXY is being added to your device. The offline game will be ready when the download finishes.";
          } else if (offlineHelp) {
            offlineHelp.textContent = "Offline play is still available here. You can install BOXXY later from your browser menu.";
          }
          return choice;
        })
        .catch(() => null);
    } catch (_) {
      return null;
    }
  }

  function saveOfflineAccountSnapshot() {
    if (!account) return;
    try {
      localStorage.setItem(OFFLINE_ACCOUNT_SNAPSHOT_KEY, JSON.stringify({
        username: account.username || "",
        email: account.email || "",
        googleLinked: Boolean(account.googleLinked),
        googleEmail: account.googleEmail || "",
        passwordEnabled: account.passwordEnabled !== false,
        createdAt: Number(account.createdAt) || 0,
        totalActiveSeconds: Number(account.totalActiveSeconds) || 0,
        progressUpdatedAt: Number(account.progressUpdatedAt) || 0
      }));
    } catch (_) {}
  }

  function loadOfflineAccountSnapshot() {
    try {
      const value = JSON.parse(localStorage.getItem(OFFLINE_ACCOUNT_SNAPSHOT_KEY) || "null");
      return value && typeof value === "object" && value.username ? value : null;
    } catch (_) {
      return null;
    }
  }

  function clearOfflineAccountSnapshot() {
    try { localStorage.removeItem(OFFLINE_ACCOUNT_SNAPSHOT_KEY); } catch (_) {}
  }

  function offlineRequestCookieValue() {
    const prefix = `${OFFLINE_REQUEST_COOKIE}=`;
    return document.cookie.split(";").map(value => value.trim()).find(value => value.startsWith(prefix))?.slice(prefix.length) || "";
  }

  function setOfflineRequestCookie(enabled = true) {
    const secure = location.protocol === "https:" ? "; Secure" : "";
    if (enabled) {
      const version = encodeURIComponent(String(window.BOXXY_RELEASE?.version || "291"));
      document.cookie = `${OFFLINE_REQUEST_COOKIE}=${version}; Max-Age=86400; Path=/; SameSite=Lax${secure}`;
    } else {
      document.cookie = `${OFFLINE_REQUEST_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax${secure}`;
    }
  }

  function makeOfflineToast(message, done = false) {
    let toast = document.getElementById("boxxyOfflineToast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "boxxyOfflineToast";
      toast.className = "boxxy-offline-toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.hidden = false;
    toast.classList.toggle("done", Boolean(done));
    if (done) setTimeout(() => { toast.hidden = true; }, 3200);
  }

  async function readOfflineMeta() {
    if (!("caches" in window)) return null;
    try {
      const cache = await caches.open(OFFLINE_CACHE_NAME);
      const response = await cache.match(OFFLINE_META_URL);
      return response ? await response.json() : null;
    } catch (_) {
      return null;
    }
  }

  async function readPwaCoreMeta() {
    if (!("caches" in window)) return null;
    try {
      const cache = await caches.open(PWA_CORE_CACHE_NAME);
      const response = await cache.match(PWA_CORE_META_URL);
      return response ? await response.json() : null;
    } catch (_) {
      return null;
    }
  }

  async function refreshOfflineButton() {
    if (!offlineBtn || !account || offlineBusy) return;
    const meta = await readOfflineMeta();
    const current = String(window.BOXXY_RELEASE?.version || "291");
    if (meta?.version === current) {
      androidOfflineReady = true;
      if (isAndroidMobile() && !isStandaloneDisplay() && deferredAndroidInstallPrompt) {
        offlineBtn.textContent = "INSTALL BOXXY";
        offlineBtn.classList.add("ready");
        if (offlineHelp) offlineHelp.textContent = "Offline play is ready. Tap once more to add BOXXY to your Android Home Screen.";
      } else {
        offlineBtn.textContent = "OFFLINE PLAY READY ✓";
        offlineBtn.classList.add("ready");
        if (offlineHelp) offlineHelp.textContent = "The playable game is stored on this device and can open without internet.";
      }
    } else if (meta?.version) {
      offlineBtn.textContent = "UPDATE OFFLINE COPY";
      offlineBtn.classList.remove("ready");
    } else {
      offlineBtn.textContent = "DOWNLOAD FOR OFFLINE PLAY";
      offlineBtn.classList.remove("ready");
    }
  }

  async function registerOfflineWorker() {
    if (!("serviceWorker" in navigator)) throw new Error("Offline play is not supported by this browser.");

    const version = String(window.BOXXY_RELEASE?.version || "291");
    const scriptPath = `/service-worker.js?v=${encodeURIComponent(version)}`;
    const registration = await navigator.serviceWorker.register(scriptPath, { scope: "/", updateViaCache: "none" });

    // An older BOXXY worker may already be active. Wait specifically for the
    // worker belonging to this release before asking it to rebuild the cache.
    const isCurrentWorker = worker => {
      if (!worker?.scriptURL) return false;
      try {
        return new URL(worker.scriptURL).searchParams.get("v") === version;
      } catch (_) {
        return false;
      }
    };

    const deadline = Date.now() + 10000;
    while (Date.now() < deadline) {
      if (registration.active?.state === "activated" && isCurrentWorker(registration.active)) {
        return registration;
      }

      const candidate = [registration.installing, registration.waiting].find(isCurrentWorker);
      if (candidate && candidate.state !== "redundant") {
        await new Promise(resolve => {
          const timer = setTimeout(resolve, 250);
          const onStateChange = () => {
            if (candidate.state === "activated" || candidate.state === "redundant") {
              clearTimeout(timer);
              candidate.removeEventListener("statechange", onStateChange);
              resolve();
            }
          };
          candidate.addEventListener("statechange", onStateChange);
          onStateChange();
        });
      } else {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    throw new Error("Offline update did not finish installing. Please try again.");
  }

  async function cacheBoxxyForOffline({ automatic = false } = {}) {
    if (offlineBusy || !account) return false;
    if (pwaCoreRefreshPromise) await pwaCoreRefreshPromise;
    offlineBusy = true;
    if (offlineBtn) {
      offlineBtn.disabled = true;
      offlineBtn.classList.remove("ready");
      offlineBtn.textContent = "PREPARING OFFLINE PLAY…";
    }
    if (offlineGuide) offlineGuide.hidden = true;
    if (offlineHelp) offlineHelp.textContent = "Downloading the complete playable game to this device…";
    if (automatic) makeOfflineToast("BOXXY OFFLINE DOWNLOAD · STARTING…");

    let onMessage = null;
    try {
      const registration = await registerOfflineWorker();
      const worker = registration.active || registration.waiting || registration.installing;
      if (!worker) throw new Error("Offline worker did not start.");

      const result = await new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          if (onMessage) navigator.serviceWorker.removeEventListener("message", onMessage);
          reject(new Error("Offline download timed out."));
        }, 180000);
        onMessage = event => {
          const data = event.data || {};
          if (data.type === "BOXXY_OFFLINE_PROGRESS") {
            const total = Math.max(1, Number(data.total) || 1);
            const done = Math.max(0, Number(data.done) || 0);
            const percent = Math.min(100, Math.round((done / total) * 100));
            if (offlineBtn) offlineBtn.textContent = `DOWNLOADING ${percent}%…`;
            if (automatic) makeOfflineToast(`BOXXY OFFLINE DOWNLOAD · ${percent}%`);
          } else if (data.type === "BOXXY_OFFLINE_COMPLETE") {
            clearTimeout(timeout);
            navigator.serviceWorker.removeEventListener("message", onMessage);
            onMessage = null;
            resolve(data);
          } else if (data.type === "BOXXY_OFFLINE_ERROR") {
            clearTimeout(timeout);
            navigator.serviceWorker.removeEventListener("message", onMessage);
            onMessage = null;
            reject(new Error(data.message || "Offline download failed."));
          }
        };
        navigator.serviceWorker.addEventListener("message", onMessage);
        worker.postMessage({ type: "CACHE_ALL_BOXXY", version: String(window.BOXXY_RELEASE?.version || "291") });
      });

      setOfflineRequestCookie(false);
      if (offlineBtn) {
        offlineBtn.textContent = "OFFLINE PLAY READY ✓";
        offlineBtn.classList.add("ready");
      }
      if (offlineHelp) offlineHelp.textContent = "The playable game is stored on this device and can open without internet.";
      setStatus("OFFLINE PLAY READY", "success");
      if (automatic) makeOfflineToast("BOXXY IS READY FOR OFFLINE PLAY ✓", true);
      return Boolean(result);
    } catch (error) {
      if (onMessage) navigator.serviceWorker.removeEventListener("message", onMessage);
      if (offlineBtn) offlineBtn.textContent = "TRY OFFLINE DOWNLOAD AGAIN";
      if (offlineHelp) offlineHelp.textContent = error?.message || "Offline download could not be completed.";
      setStatus(error?.message || "Offline download could not be completed.", "error");
      if (automatic) makeOfflineToast("OFFLINE DOWNLOAD NEEDS INTERNET", true);
      return false;
    } finally {
      offlineBusy = false;
      if (offlineBtn) offlineBtn.disabled = false;
    }
  }

  async function beginOfflineSetup() {
    if (!account || offlineBusy) return;
    if (isAppleMobile() && !isStandaloneDisplay()) {
      // iOS/iPadOS creates a separate storage container for a Home Screen web app.
      // A short-lived cookie is intentionally used because login cookies are copied at install time.
      setOfflineRequestCookie(true);
      if (offlineGuide) offlineGuide.hidden = false;
      if (offlineHelp) offlineHelp.textContent = "Apple requires one Home Screen step before the offline files can be stored in the app.";
      if (offlineBtn) {
        offlineBtn.textContent = "READY. ADD TO HOME SCREEN";
        offlineBtn.classList.remove("ready");
      }
      setStatus("FOLLOW THE HOME SCREEN STEPS BELOW", "success");
      return;
    }

    if (isAndroidMobile() && !isStandaloneDisplay()) {
      // If the offline files are already present, a later Android install event
      // can use this same account button solely as the native install button.
      if (androidOfflineReady && deferredAndroidInstallPrompt) {
        promptAndroidInstallNow();
        return;
      }

      // Start the offline cache, then invoke Android's native prompt immediately
      // from this same tap. Keeping prompt() inside the original user gesture is
      // required by Chromium. The cache continues while the user answers it.
      const cachePromise = cacheBoxxyForOffline();
      const installChoicePromise = promptAndroidInstallNow();
      const cached = await cachePromise;
      if (cached) androidOfflineReady = true;
      if (installChoicePromise) await installChoicePromise;
      await refreshOfflineButton();
      if (cached && !installChoicePromise && offlineHelp && !deferredAndroidInstallPrompt) {
        offlineHelp.textContent = "The playable game is stored on this device. If Android does not offer installation automatically, use your browser's Install app / Add to Home screen option.";
      }
      return;
    }

    await cacheBoxxyForOffline();
  }

  async function maybeResumeOfflineSetup() {
    if (!account || !isStandaloneDisplay() || !offlineRequestCookieValue()) return;
    const meta = await readOfflineMeta();
    const current = String(window.BOXXY_RELEASE?.version || "291");
    if (meta?.version === current) {
      setOfflineRequestCookie(false);
      refreshOfflineButton();
      return;
    }
    await cacheBoxxyForOffline({ automatic: true });
  }

  let pwaCoreRefreshPromise = null;

  async function ensureStandalonePwaCore() {
    if (!isStandaloneDisplay() || !navigator.onLine || !("serviceWorker" in navigator)) return false;
    if (offlineRequestCookieValue()) return false;
    if (pwaCoreRefreshPromise) return pwaCoreRefreshPromise;

    pwaCoreRefreshPromise = (async () => {
      const current = String(window.BOXXY_RELEASE?.version || "562");
      const [coreMeta, fullMeta] = await Promise.all([readPwaCoreMeta(), readOfflineMeta()]);
      if (coreMeta?.version === current || fullMeta?.version === current) return true;

      try {
        const registration = await registerOfflineWorker();
        const worker = registration.active || registration.waiting || registration.installing;
        if (!worker) return false;

        return await new Promise(resolve => {
          const timeout = setTimeout(() => {
            navigator.serviceWorker.removeEventListener("message", onMessage);
            resolve(false);
          }, 60000);
          const onMessage = event => {
            const data = event.data || {};
            if (data.type !== "BOXXY_PWA_CORE_COMPLETE" && data.type !== "BOXXY_PWA_CORE_ERROR") return;
            clearTimeout(timeout);
            navigator.serviceWorker.removeEventListener("message", onMessage);
            resolve(data.type === "BOXXY_PWA_CORE_COMPLETE");
          };
          navigator.serviceWorker.addEventListener("message", onMessage);
          worker.postMessage({ type: "CACHE_BOXXY_PWA_CORE", version: current });
        });
      } catch (error) {
        console.warn("BOXXY PWA core offline refresh failed", error);
        return false;
      }
    })().finally(() => { pwaCoreRefreshPromise = null; });

    return pwaCoreRefreshPromise;
  }

  // Workshop creations are device-local. Ordinary pack completion, best-time and
  // progress keys still sync through the boxxy-pack- rule below.
  const WORKSHOP_LOCAL_KEYS = new Set([
    "boxxy-level-maker-saves-v1",
    "boxxy-level-maker-rainbow-mode-v1",
    "boxxy-daily-puzzle-draft-v1",
    "boxxy-daily-puzzle-months-v2"
  ]);

  function isWorkshopKey(key) {
    return key.startsWith("boxxy-pack-builder-") || WORKSHOP_LOCAL_KEYS.has(key);
  }

  function shouldSyncKey(key) {
    return !isWorkshopKey(key) && (
      EXACT_SYNC_KEYS.has(key)
      || key.startsWith("boxxy-pack-")
      || key.startsWith("push-bauhaus-v22-best-")
    );
  }

  function refreshPackCatalog() {
    try {
      const catalog = {};
      const published = Array.isArray(window.BOXXY_CONTENT_CATALOG?.packs) ? window.BOXXY_CONTENT_CATALOG.packs : [];
      published.forEach(pack => {
        if (!pack?.id) return;
        catalog[String(pack.id)] = { name:String(pack.name || pack.id), levels:Math.max(0, Number(pack.levels) || 0) };
      });
      const packs = Array.isArray(window.BOXXY_LEVEL_PACKS) ? window.BOXXY_LEVEL_PACKS : [];
      packs.forEach(pack => {
        if (!pack?.id) return;
        catalog[String(pack.id)] = {
          name: String(pack.displayName || pack.title || catalog[String(pack.id)]?.name || pack.id),
          levels: Array.isArray(pack.levels) ? pack.levels.length : Math.max(0, Number(catalog[String(pack.id)]?.levels) || 0)
        };
      });
      localStorage.setItem(PACK_CATALOG_KEY, JSON.stringify(catalog));
    } catch (_) {}
  }

  function collectCloudState() {
    refreshPackCatalog();
    const state = {};
    try {
      for (let index = 0; index < localStorage.length; index++) {
        const key = localStorage.key(index);
        if (!key || !shouldSyncKey(key)) continue;
        const value = localStorage.getItem(key);
        if (["boxxy-daily-month-medal-notices-v1", "boxxy-special-medal-notices-v1"].includes(key) &&
          (!account?.id || parseJson(value, null)?.owner !== account.id)) continue;
        if (value !== null) state[key] = value;
      }
    } catch (_) {}
    return state;
  }

  function stableStringify(value) {
    const sorted = {};
    Object.keys(value || {}).sort().forEach(key => { sorted[key] = value[key]; });
    return JSON.stringify(sorted);
  }

  function parseJson(value, fallback) {
    try {
      const parsed = JSON.parse(String(value ?? ""));
      return parsed ?? fallback;
    } catch (_) {
      return fallback;
    }
  }

  function completedIndexesForPack(pack) {
    if (!pack?.id) return [];
    const current = parseJson(localStorage.getItem(`boxxy-pack-${pack.id}-completed-v1`), []);
    if (Array.isArray(current) && current.length) return current.map(Number).filter(Number.isInteger);
    if (pack.id === "microban") {
      const legacy = parseJson(localStorage.getItem("boxxy-completed-levels-v1"), []);
      if (Array.isArray(legacy)) return legacy.map(Number).filter(Number.isInteger);
    }
    return [];
  }

  function completedGameStats() {
    const packs = Array.isArray(window.BOXXY_LEVEL_PACKS) ? window.BOXXY_LEVEL_PACKS : [];
    let levels = 0;
    let packsCompleted = 0;
    packs.forEach(pack => {
      const completed = new Set(completedIndexesForPack(pack));
      levels += completed.size;
      const levelCount = Array.isArray(pack?.levels) ? pack.levels.length : 0;
      if (levelCount > 0 && completed.size >= levelCount) packsCompleted++;
    });
    const daily = parseJson(localStorage.getItem("boxxy-daily-completions-v1"), {});
    if (daily && typeof daily === "object" && !Array.isArray(daily)) levels += Object.keys(daily).length;
    return { levels, packsCompleted };
  }

  function completionHistoryTotals() {
    const packs = Array.isArray(window.BOXXY_LEVEL_PACKS) ? window.BOXXY_LEVEL_PACKS : [];
    let steps = 0;
    let pushes = 0;
    packs.forEach(pack => {
      const data = parseJson(localStorage.getItem(`boxxy-pack-${pack.id}-completion-stats-v1`), {});
      Object.values(data?.levels || {}).forEach(attempt => {
        if (!attempt || typeof attempt !== "object") return;
        steps += Math.max(0, Math.trunc(Number(attempt.moves) || 0));
        pushes += Math.max(0, Math.trunc(Number(attempt.pushes) || 0));
      });
    });
    const daily = parseJson(localStorage.getItem("boxxy-daily-completions-v1"), {});
    Object.values(daily && typeof daily === "object" && !Array.isArray(daily) ? daily : {}).forEach(attempt => {
      if (!attempt || typeof attempt !== "object") return;
      steps += Math.max(0, Math.trunc(Number(attempt.moves) || 0));
      pushes += Math.max(0, Math.trunc(Number(attempt.pushes) || 0));
    });
    return { steps, pushes };
  }

  function seedLifetimeStats() {
    try {
      const seed = completionHistoryTotals();
      if (localStorage.getItem(ALL_TIME_STEPS_KEY) == null) localStorage.setItem(ALL_TIME_STEPS_KEY, String(seed.steps));
      if (localStorage.getItem(ALL_TIME_PUSHES_KEY) == null) localStorage.setItem(ALL_TIME_PUSHES_KEY, String(seed.pushes));
    } catch (_) {}
  }

  function lifetimeStat(key) {
    try { return Math.max(0, Math.trunc(Number(localStorage.getItem(key)) || 0)); }
    catch (_) { return 0; }
  }

  function mergeArrays(leftValue, rightValue) {
    const left = parseJson(leftValue, []);
    const right = parseJson(rightValue, []);
    if (!Array.isArray(left) && !Array.isArray(right)) return leftValue ?? rightValue;
    const values = new Set([...(Array.isArray(left) ? left : []), ...(Array.isArray(right) ? right : [])]
      .map(Number).filter(Number.isInteger));
    return JSON.stringify([...values].sort((a, b) => a - b));
  }

  function betterAttempt(left, right) {
    if (!left) return right;
    if (!right) return left;
    const leftMoves = Number(left.moves);
    const rightMoves = Number(right.moves);
    if (Number.isFinite(leftMoves) && Number.isFinite(rightMoves) && leftMoves !== rightMoves) {
      return leftMoves < rightMoves ? left : right;
    }
    const leftTime = Number(left.seconds);
    const rightTime = Number(right.seconds);
    if (Number.isFinite(leftTime) && Number.isFinite(rightTime) && leftTime !== rightTime) {
      return leftTime < rightTime ? left : right;
    }
    return Number(left.completedAt || 0) >= Number(right.completedAt || 0) ? left : right;
  }

  const DAILY_LEADERBOARD_DEVICE_CLASSES = new Set(["phone", "tablet", "computer"]);

  function cleanDailyLeaderboardDevice(value) {
    const device = String(value || "").trim().toLowerCase();
    return DAILY_LEADERBOARD_DEVICE_CLASSES.has(device) ? device : "";
  }

  function dailyLeaderboardCandidate(attempt) {
    if (!attempt || typeof attempt !== "object") return null;
    const tracked = attempt.leaderboardTracked === true;
    const seconds = Number(tracked ? attempt.leaderboardSeconds : attempt.seconds);
    if (!Number.isFinite(seconds) || seconds <= 0) return null;
    const moveValue = tracked ? attempt.leaderboardMoves : attempt.moves;
    const rawMoves = moveValue === null || moveValue === undefined || moveValue === ""
      ? null : Number(moveValue);
    return {
      seconds,
      moves: rawMoves !== null && Number.isFinite(rawMoves) && rawMoves >= 0 ? Math.trunc(rawMoves) : null,
      startedAt: tracked && Number.isFinite(Number(attempt.leaderboardStartedAt)) ? Math.max(0, Number(attempt.leaderboardStartedAt)) : null,
      completedAt: tracked && Number.isFinite(Number(attempt.leaderboardCompletedAt)) ? Math.max(0, Number(attempt.leaderboardCompletedAt)) : null,
      device: tracked ? cleanDailyLeaderboardDevice(attempt.leaderboardDevice) : "",
      timezoneOffsetMinutes: tracked && attempt.leaderboardTimezoneOffsetMinutes !== null
        && attempt.leaderboardTimezoneOffsetMinutes !== undefined
        && Number.isInteger(Number(attempt.leaderboardTimezoneOffsetMinutes))
        && Math.abs(Number(attempt.leaderboardTimezoneOffsetMinutes)) <= 840
        ? Number(attempt.leaderboardTimezoneOffsetMinutes) : null
    };
  }

  function bestDailyStat(values, { allowZero = false } = {}) {
    const valid = values.map(value => {
      if (value === null || value === undefined || value === "") return null;
      const number = Number(value);
      return Number.isFinite(number) && (allowZero ? number >= 0 : number > 0) ? number : null;
    }).filter(value => value !== null);
    return valid.length ? Math.min(...valid) : null;
  }

  function mergeDailyAttempt(leftAttempt, rightAttempt) {
    if (!leftAttempt && !rightAttempt) return null;
    const left = leftAttempt && typeof leftAttempt === "object" ? leftAttempt : {};
    const right = rightAttempt && typeof rightAttempt === "object" ? rightAttempt : {};
    const leftCompletedAt = Math.max(0, Number(left.completedAt) || 0);
    const rightCompletedAt = Math.max(0, Number(right.completedAt) || 0);
    const newer = leftCompletedAt > rightCompletedAt ? left : right;
    const older = newer === left ? right : left;
    const merged = { ...older, ...newer };

    // Merge each personal achievement independently, not by selecting whichever
    // entire record has fewer moves. The public record remains a separate run.
    const moves = bestDailyStat([left.moves, right.moves], { allowZero: true });
    const pushes = bestDailyStat([left.pushes, right.pushes], { allowZero: true });
    const seconds = bestDailyStat([
      left.seconds, right.seconds,
      left.leaderboardTracked === true ? left.leaderboardSeconds : null,
      right.leaderboardTracked === true ? right.leaderboardSeconds : null
    ]);
    if (moves !== null) merged.moves = moves;
    if (pushes !== null) merged.pushes = pushes;
    if (seconds !== null) merged.seconds = seconds;
    // Pair a personal move best with its own completed run, never the fastest run by default.
    const moveRun = [left, right].filter(record => Number(record.moves) === moves).map(record => {
      const ownTime = bestDailyStat([record.bestMovesSeconds]);
      const matchedFastest = Number(record.leaderboardMoves) === moves
        ? bestDailyStat([record.leaderboardSeconds]) : null;
      return [
        ...(ownTime !== null ? [{
          seconds: ownTime,
          device: cleanDailyLeaderboardDevice(record.bestMovesDevice),
          mouseOrClickPush: record.bestMovesMouseOrClickPush === true,
          instantMove: record.bestMovesInstantMove === true
        }] : []),
        ...(record.leaderboardTracked === true && matchedFastest !== null ? [{
          seconds: matchedFastest,
          device: cleanDailyLeaderboardDevice(record.leaderboardDevice),
          mouseOrClickPush: false,
          instantMove: false
        }] : [])
      ];
    }).flat().sort((a,b) => {
      // A legitimate tied-moves run must not be displaced by a faster assisted run.
      const eligible = run => !run.mouseOrClickPush && !run.instantMove
        && (moves <= 1 || (moves - 1) / run.seconds <= 15);
      return Number(eligible(b)) - Number(eligible(a)) || a.seconds - b.seconds;
    })[0];
    if (moveRun) {
      merged.bestMovesSeconds = moveRun.seconds;
      if (moveRun.device) merged.bestMovesDevice = moveRun.device;
      else delete merged.bestMovesDevice;
      if (moveRun.mouseOrClickPush) merged.bestMovesMouseOrClickPush = true;
      else delete merged.bestMovesMouseOrClickPush;
      if (moveRun.instantMove) merged.bestMovesInstantMove = true;
      else delete merged.bestMovesInstantMove;
    } else {
      delete merged.bestMovesSeconds;
      delete merged.bestMovesDevice;
      delete merged.bestMovesMouseOrClickPush;
      delete merged.bestMovesInstantMove;
    }
    merged.completedAt = Math.max(leftCompletedAt, rightCompletedAt);
    const firstStamps = [left.firstCompletedAt, right.firstCompletedAt, leftCompletedAt, rightCompletedAt]
      .map(Number).filter(value => Number.isSafeInteger(value) && value > 0);
    if (firstStamps.length) merged.firstCompletedAt = Math.min(...firstStamps);
    if (!Number(merged.sequence)) merged.sequence = Number(older.sequence) || 0;

    const hasTrackedLeaderboard = left.leaderboardTracked === true || right.leaderboardTracked === true;
    if (!hasTrackedLeaderboard) return merged;

    const candidates = [dailyLeaderboardCandidate(left), dailyLeaderboardCandidate(right)].filter(Boolean);
    candidates.sort((a, b) => {
      if (a.seconds !== b.seconds) return a.seconds - b.seconds;
      const leftMoves = Number.isFinite(a.moves) ? a.moves : Number.MAX_SAFE_INTEGER;
      const rightMoves = Number.isFinite(b.moves) ? b.moves : Number.MAX_SAFE_INTEGER;
      return leftMoves - rightMoves;
    });
    const leaderboard = candidates[0] || null;

    merged.leaderboardTracked = true;
    if (!leaderboard) {
      merged.leaderboardSeconds = null;
      delete merged.leaderboardMoves;
      delete merged.leaderboardStartedAt;
      delete merged.leaderboardCompletedAt;
      delete merged.leaderboardDevice;
      delete merged.leaderboardTimezoneOffsetMinutes;
      return merged;
    }

    merged.leaderboardSeconds = leaderboard.seconds;
    if (Number.isFinite(leaderboard.moves)) merged.leaderboardMoves = leaderboard.moves;
    else delete merged.leaderboardMoves;
    if (leaderboard.startedAt && leaderboard.completedAt && leaderboard.completedAt >= leaderboard.startedAt) {
      merged.leaderboardStartedAt = leaderboard.startedAt;
      merged.leaderboardCompletedAt = leaderboard.completedAt;
    } else {
      delete merged.leaderboardStartedAt;
      delete merged.leaderboardCompletedAt;
    }
    if (leaderboard.device) merged.leaderboardDevice = leaderboard.device;
    else delete merged.leaderboardDevice;
    if (leaderboard.timezoneOffsetMinutes !== null && leaderboard.startedAt && leaderboard.completedAt) {
      merged.leaderboardTimezoneOffsetMinutes = leaderboard.timezoneOffsetMinutes;
    } else delete merged.leaderboardTimezoneOffsetMinutes;
    return merged;
  }

  function mergeDailyCompletions(leftValue, rightValue) {
    const left = parseJson(leftValue, {});
    const right = parseJson(rightValue, {});
    const leftDaily = left && typeof left === "object" && !Array.isArray(left) ? left : {};
    const rightDaily = right && typeof right === "object" && !Array.isArray(right) ? right : {};
    const result = {};
    new Set([...Object.keys(leftDaily), ...Object.keys(rightDaily)]).forEach(date => {
      const merged = mergeDailyAttempt(leftDaily[date], rightDaily[date]);
      if (merged) result[date] = merged;
    });
    return JSON.stringify(result);
  }

  function mergeCompletionStats(leftValue, rightValue) {
    const left = parseJson(leftValue, {});
    const right = parseJson(rightValue, {});
    const result = { version: 1, levels: { ...(right?.levels || {}) } };
    Object.entries(left?.levels || {}).forEach(([level, attempt]) => {
      result.levels[level] = betterAttempt(attempt, result.levels[level]);
    });
    return JSON.stringify(result);
  }

  function mergePackCatalog(leftValue, rightValue) {
    const left = parseJson(leftValue, {});
    const right = parseJson(rightValue, {});
    const merged = { ...(right && typeof right === "object" ? right : {}) };
    Object.entries(left && typeof left === "object" ? left : {}).forEach(([id, data]) => {
      const previous = merged[id] && typeof merged[id] === "object" ? merged[id] : {};
      merged[id] = {
        name: String(data?.name || previous?.name || id),
        levels: Math.max(0, Number(data?.levels) || 0, Number(previous?.levels) || 0)
      };
    });
    return JSON.stringify(merged);
  }

  function mergeLevelAttempts(leftValue, rightValue) {
    const left = parseJson(leftValue, {});
    const right = parseJson(rightValue, {});
    const result = { version: 1, levels: {} };
    const sourceLevels = [right?.levels || {}, left?.levels || {}];
    sourceLevels.forEach(levels => {
      Object.entries(levels).forEach(([key, entry]) => {
        if (!entry || typeof entry !== "object") return;
        const current = result.levels[key] && typeof result.levels[key] === "object" ? result.levels[key] : {};
        const devices = { ...(current.devices || {}) };
        Object.entries(entry.devices && typeof entry.devices === "object" ? entry.devices : {}).forEach(([deviceId, deviceEntry]) => {
          const incomingCount = Math.max(0, Math.trunc(Number(deviceEntry?.count) || 0));
          const incomingLastAt = Math.max(0, Number(deviceEntry?.lastAt) || 0);
          const old = devices[deviceId] && typeof devices[deviceId] === "object" ? devices[deviceId] : {};
          const oldCount = Math.max(0, Math.trunc(Number(old.count) || 0));
          const oldLastAt = Math.max(0, Number(old.lastAt) || 0);
          devices[deviceId] = {
            count: Math.max(oldCount, incomingCount),
            lastAt: Math.max(oldLastAt, incomingLastAt)
          };
        });
        const useIncoming = Number(entry.levelNumber || 0) || !current.levelNumber;
        result.levels[key] = {
          packId: String(entry.packId || current.packId || ""),
          packName: String(entry.packName || current.packName || entry.packId || ""),
          levelToken: String(entry.levelToken || current.levelToken || ""),
          levelNumber: useIncoming ? (Number(entry.levelNumber) || 0) : (Number(current.levelNumber) || 0),
          levelName: String(entry.levelName || current.levelName || ""),
          devices
        };
      });
    });
    return JSON.stringify(result);
  }

  function newerCheckpoint(leftValue, rightValue) {
    const left = parseJson(leftValue, null);
    const right = parseJson(rightValue, null);
    if (!left) return rightValue;
    if (!right) return leftValue;
    const leftTime = Date.parse(left.savedAt || "") || 0;
    const rightTime = Date.parse(right.savedAt || "") || 0;
    return leftTime >= rightTime ? leftValue : rightValue;
  }

  function mergeStreak(leftValue, rightValue) {
    const left = parseJson(leftValue, null);
    const right = parseJson(rightValue, null);
    if (!left) return rightValue;
    if (!right) return leftValue;
    const leftDate = String(left.lastQualifiedDate || "");
    const rightDate = String(right.lastQualifiedDate || "");
    if (leftDate !== rightDate) return leftDate > rightDate ? leftValue : rightValue;
    return Number(left.count || 0) >= Number(right.count || 0) ? leftValue : rightValue;
  }

  function hasMeaningfulProgress(state) {
    return Object.entries(state || {}).some(([key, value]) => {
      if (/-(?:completed|assisted)-v1$/.test(key)) return parseJson(value, []).length > 0;
      if (/-progress-v1$/.test(key)) return Number(value) > 0;
      if (/-best-[^-]+-v1$/.test(key) || key.startsWith("push-bauhaus-v22-best-")) return Number(value) > 0;
      if (/-position-\d+-v1$/.test(key)) return Boolean(value);
      if (key === "boxxy-daily-completions-v1") return Object.keys(parseJson(value, {})).length > 0;
      return false;
    });
  }

  function mergeClickPushDevices(leftValue, rightValue) {
    const normalise = value => {
      const parsed = parseJson(value, null);
      const devices = parsed && parsed.version === 1 && parsed.devices && typeof parsed.devices === "object" && !Array.isArray(parsed.devices)
        ? parsed.devices
        : {};
      const clean = {};
      Object.entries(devices).forEach(([deviceId, entry]) => {
        if (!deviceId || !entry || typeof entry !== "object") return;
        const updatedAt = Math.max(0, Number(entry.updatedAt) || 0);
        if (!updatedAt) return;
        clean[deviceId] = {
          enabled: Boolean(entry.enabled),
          code: String(entry.code || "").trim().toUpperCase(),
          updatedAt
        };
      });
      return clean;
    };
    const merged = { ...normalise(rightValue) };
    Object.entries(normalise(leftValue)).forEach(([deviceId, entry]) => {
      const previous = merged[deviceId];
      if (!previous || Number(entry.updatedAt) >= Number(previous.updatedAt || 0)) merged[deviceId] = entry;
    });
    const devices = Object.fromEntries(Object.entries(merged)
      .sort((a, b) => Number(b[1].updatedAt) - Number(a[1].updatedAt))
      .slice(0, 24));
    return JSON.stringify({ version: 1, devices });
  }

  function mergeCloudState(localState, remoteState) {
    const local = localState || {};
    const remote = remoteState && typeof remoteState === "object" ? remoteState : {};
    const localHasProgress = hasMeaningfulProgress(local);
    const merged = { ...(localHasProgress ? remote : local), ...(localHasProgress ? local : remote) };
    const keys = new Set([...Object.keys(local), ...Object.keys(remote)]);

    keys.forEach(key => {
      const left = local[key];
      const right = remote[key];
      if (/-first-completion-v1$/.test(key)) {
        const valid = value => {
          const marker = parseJson(value, null);
          const stamp = Number(marker?.completedAt);
          return marker && marker.userId === account?.id && Number.isSafeInteger(stamp)
            && stamp >= Date.UTC(2026, 0, 1) && stamp <= Date.now() + 300000 ? marker : null;
        };
        const markers = [valid(left), valid(right)].filter(Boolean);
        if (markers.length) {
          merged[key] = JSON.stringify(markers.reduce((a,b) => a.completedAt <= b.completedAt ? a : b));
        } else delete merged[key];
        return;
      }
      if (left == null) { merged[key] = right; return; }
      if (right == null) { merged[key] = left; return; }

      if (/-completed-v1$/.test(key) || /-assisted-v1$/.test(key)) {
        merged[key] = mergeArrays(left, right);
      } else if (/-progress-v1$/.test(key) || key === "boxxy-level-progress-v1") {
        merged[key] = String(Math.max(Number(left) || 0, Number(right) || 0));
      } else if (/-best-[^-]+-v1$/.test(key) || key.startsWith("push-bauhaus-v22-best-")) {
        const leftNumber = Number(left);
        const rightNumber = Number(right);
        if (leftNumber > 0 && rightNumber > 0) merged[key] = String(Math.min(leftNumber, rightNumber));
        else merged[key] = leftNumber > 0 ? String(leftNumber) : String(rightNumber);
      } else if (/-completion-stats-v1$/.test(key)) {
        merged[key] = mergeCompletionStats(left, right);
      } else if (key === "boxxy-daily-completions-v1") {
        merged[key] = mergeDailyCompletions(left, right);
      } else if (key === "boxxy-daily-month-medal-notices-v1") {
        const valid = value => {
          const parsed = parseJson(value, null);
          return parsed?.owner === account?.id && Array.isArray(parsed.months)
            ? parsed.months.filter(month => (window.BOXXY_CONTENT_CATALOG?.monthlyMedals || []).includes(month)) : [];
        };
        merged[key] = JSON.stringify({ owner: account.id,
          months: [...new Set([...valid(left), ...valid(right)])].sort() });
      } else if (key === "boxxy-special-medal-notices-v1") {
        const valid = value => {
          const parsed = parseJson(value, null);
          return parsed?.owner === account?.id && Array.isArray(parsed.ids)
            ? parsed.ids.filter(id => (window.BOXXY_CONTENT_CATALOG?.specialMedals || []).some(medal => medal.id === id) || /^admin-[0-9a-f-]{36}$/.test(id)) : [];
        };
        merged[key] = JSON.stringify({ owner:account.id,
          ids:[...new Set([...valid(left),...valid(right)])].sort() });
      } else if (key === "boxxy-daily-streak-v1") {
        merged[key] = mergeStreak(left, right);
      } else if (/-position-\d+-v1$/.test(key)) {
        merged[key] = newerCheckpoint(left, right);
      } else if (key === "boxxy-additional-packs-unlocked-v1") {
        merged[key] = (left === "true" || right === "true") ? "true" : left;
      } else if (key === ALL_TIME_STEPS_KEY || key === ALL_TIME_PUSHES_KEY) {
        merged[key] = String(Math.max(Number(left) || 0, Number(right) || 0));
      } else if (key === LEVEL_ATTEMPTS_KEY) {
        merged[key] = mergeLevelAttempts(left, right);
      } else if (key === "boxxy-touch-click-push-devices-v1") {
        merged[key] = mergeClickPushDevices(left, right);
      } else if (key === PACK_CATALOG_KEY) {
        merged[key] = mergePackCatalog(left, right);
      } else if (!localHasProgress) {
        merged[key] = right;
      } else {
        merged[key] = left;
      }
    });

    return merged;
  }

  function applyCloudState(state) {
    let changed = false;
    let clickPushChanged = false;
    let legacyArrowsChanged = false;
    Object.entries(state || {}).forEach(([key, value]) => {
      if (!shouldSyncKey(key) || typeof value !== "string") return;
      try {
        if (localStorage.getItem(key) !== value) {
          localStorage.setItem(key, value);
          changed = true;
          if (key === "boxxy-touch-click-push-access-v1" || key === "boxxy-touch-click-push-devices-v1") clickPushChanged = true;
          if (key === "boxxy-legacy-zen-arrows-v1") legacyArrowsChanged = true;
        }
      } catch (_) {}
    });
    // Remove only foreign first-completion metadata, never gameplay progress.
    // An old browser's marker must not block this account's first record.
    try {
      const stale = [];
      for (let index = 0; index < localStorage.length; index++) {
        const key = localStorage.key(index);
        if (!key || !/-first-completion-v1$/.test(key) || Object.prototype.hasOwnProperty.call(state || {}, key)) continue;
        stale.push(key);
      }
      stale.forEach(key => { localStorage.removeItem(key); changed = true; });
    } catch (_) {}
    if (changed) {
      window.BoxxyBoardStyle?.reloadFromStorage?.();
      window.BoxxyNightMode?.reloadFromStorage?.();
    }
    if (clickPushChanged) window.dispatchEvent(new CustomEvent("boxxyclickpushcloudstate"));
    if (legacyArrowsChanged) window.dispatchEvent(new CustomEvent("boxxylegacyzenarrowscloudstate"));
    if (changed) window.dispatchEvent(new CustomEvent("boxxymonthmedalsupdated"));
    return changed;
  }

  async function requestAccount(payload = null, options = {}) {
    const requestOptions = {
      method: payload ? "POST" : "GET",
      credentials: "same-origin",
      cache: "no-store",
      headers: payload ? { "content-type": "application/json" } : undefined,
      body: payload ? JSON.stringify(payload) : undefined,
      keepalive: Boolean(options.keepalive)
    };
    const response = await fetch(API, requestOptions);
    let data = {};
    try { data = await response.json(); } catch (_) {}
    if (!response.ok && !data.error) data.error = `Request failed (${response.status}).`;
    return { response, data };
  }

  function googleButtonWidth(container) {
    const width = Math.floor(container?.getBoundingClientRect?.().width || 320);
    return Math.max(220, Math.min(400, width));
  }

  function renderGoogleButton(container, state, text = "continue_with") {
    if (!googleReady || !container || container.hidden || container.getClientRects().length === 0) return;
    const width = googleButtonWidth(container);
    const renderKey = `${state}|${text}|${width}`;
    if (container.dataset.googleRenderKey === renderKey && container.childElementCount > 0) return;
    try {
      container.replaceChildren();
      window.google.accounts.id.renderButton(container, {
        type: "standard",
        theme: "outline",
        size: "large",
        text,
        shape: "rectangular",
        logo_alignment: "left",
        width,
        state
      });
      container.dataset.googleRenderKey = renderKey;
    } catch (_) {
      delete container.dataset.googleRenderKey;
    }
  }

  function renderGoogleButtons() {
    if (!googleReady) return;
    if (!account && !pendingGoogleCredential) renderGoogleButton(googleSignInBtn, "guest", "signin_with");
    if (account && !account.googleLinked) renderGoogleButton(googleLinkBtn, "link", "continue_with");
    if (account && account.passwordEnabled === false && deleteForm && !deleteForm.hidden) {
      renderGoogleButton(googleDeleteBtn, "delete", "continue_with");
    }
  }

  function scheduleGoogleButtons() {
    if (googleRenderTimer) cancelAnimationFrame(googleRenderTimer);
    googleRenderTimer = requestAnimationFrame(() => {
      googleRenderTimer = 0;
      renderGoogleButtons();
    });
  }

  function googleRedirectRequired() {
    const agent = String(navigator.userAgent || "");
    const classicIOS = /iPad|iPhone|iPod/i.test(agent);
    const iPadDesktopMode = navigator.platform === "MacIntel" && Number(navigator.maxTouchPoints || 0) > 1;
    return classicIOS || iPadDesktopMode;
  }

  function initialiseGoogleIdentity() {
    if (googleReady || !window.google?.accounts?.id) return;
    try {
      const options = {
        client_id: GOOGLE_CLIENT_ID,
        auto_select: false
      };

      if (googleRedirectRequired()) {
        options.ux_mode = "redirect";
        options.login_uri = `${location.origin}/api/google-redirect`;
      } else {
        options.callback = handleGoogleCredential;
        options.ux_mode = "popup";
      }

      window.google.accounts.id.initialize(options);
      googleReady = true;
      renderGoogleButtons();
    } catch (_) {
      googleReady = false;
    }
  }

  function clearGoogleRegistration() {
    pendingGoogleCredential = "";
    if (googleCreateForm) googleCreateForm.reset();
    if (googleRegistrationEmail) googleRegistrationEmail.textContent = "...";
    renderMode();
  }

  function beginGoogleRegistration(credential, email) {
    pendingGoogleCredential = String(credential || "");
    if (googleRegistrationEmail) googleRegistrationEmail.textContent = String(email || "...");
    renderMode();
    requestAnimationFrame(() => googleCreateForm?.querySelector('input[name="username"]')?.focus?.({ preventScroll: true }));
  }

  function clearLocalAccountState() {
    account = null;
    activeSecondsDelta = 0;
    lastSyncedFingerprint = "";
    pendingGoogleCredential = "";
    try { localStorage.removeItem(ACCOUNT_MARKER_KEY); } catch (_) {}
    clearOfflineAccountSnapshot();
    setOfflineRequestCookie(false);
    broadcastAccountFeatures();
  }

  function disableGoogleAutoSelect() {
    try { window.google?.accounts?.id?.disableAutoSelect?.(); } catch (_) {}
  }

  async function handleGoogleCredential(result) {
    const credential = String(result?.credential || "");
    const state = String(result?.state || "guest");
    if (!credential || busy) return;

    if (state === "guest") {
      setBusy(true);
      setStatus("SIGNING IN WITH GOOGLE…");
      try {
        const { response, data } = await requestAccount({ action: "google_auth", googleCredential: credential });
        if (!response.ok) {
          setStatus(data.error || "Google sign in failed.", "error");
          return;
        }
        if (data.googleRegistrationRequired) {
          beginGoogleRegistration(credential, data.googleEmail);
          setStatus("GOOGLE VERIFIED · CHOOSE A BOXXY USERNAME", "success");
          return;
        }
        const changed = await absorbAccountResponse(data, { pushMerged: true });
        setStatus("SIGNED IN WITH GOOGLE · PROGRESS SYNCED", "success");
        if (changed) {
          sessionStorage.setItem("boxxy-account-merge-reload-v1", "1");
          setTimeout(() => location.reload(), 250);
        }
      } catch (_) {
        setStatus("Google sign in could not reach the BOXXY account service.", "error");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (state === "link") {
      if (!account) return;
      setBusy(true);
      setStatus("LINKING GOOGLE…");
      try {
        const { response, data } = await requestAccount({ action: "link_google", googleCredential: credential });
        if (!response.ok) {
          setStatus(data.error || "Google account could not be linked.", "error");
          return;
        }
        if (data.account) account = data.account;
        saveOfflineAccountSnapshot();
        render();
        setStatus("GOOGLE ACCOUNT LINKED", "success");
      } catch (_) {
        setStatus("Google linking could not reach the BOXXY account service.", "error");
      } finally {
        setBusy(false);
      }
      return;
    }

    if (state === "delete") {
      if (!account || account.passwordEnabled !== false) return;
      setBusy(true);
      setStatus("CONFIRMING WITH GOOGLE…");
      try {
        const { response, data } = await requestAccount({ action: "delete", googleCredential: credential });
        if (!response.ok) {
          setStatus(data.error || "Account could not be deleted.", "error");
          return;
        }
        clearLocalAccountState();
        disableGoogleAutoSelect();
        if (deleteForm) {
          deleteForm.reset();
          deleteForm.hidden = true;
        }
        if (deleteToggle) deleteToggle.hidden = false;
        setStatus("ACCOUNT DELETED · LOCAL GAME PROGRESS KEPT", "success");
        render();
      } catch (_) {
        setStatus("Account service could not be reached.", "error");
      } finally {
        setBusy(false);
      }
    }
  }

  function bioGraphemeLength(value) {
    const text = String(value || "");
    try {
      if (typeof Intl?.Segmenter === "function") {
        return [...new Intl.Segmenter(undefined, { granularity:"grapheme" }).segment(text)].length;
      }
    } catch (_) {}
    return Array.from(text).length;
  }

  function updateBioCounter() {
    if (!bioInput || !bioCount) return;
    const count = bioGraphemeLength(bioInput.value.trim());
    bioCount.textContent = `${count} / 50`;
    bioCount.classList.toggle("is-over", count > 50);
    if (bioSubmit) bioSubmit.disabled = busy || count > 50;
  }

  function formatDate(timestamp) {
    if (!Number(timestamp)) return "...";
    try { return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" }).format(new Date(Number(timestamp))); }
    catch (_) { return "..."; }
  }

  function formatTime(seconds) {
    const value = Math.max(0, Math.trunc(Number(seconds) || 0));
    const hours = Math.floor(value / 3600);
    const minutes = Math.floor((value % 3600) / 60);
    if (hours) return `${hours}h ${minutes}m`;
    return `${minutes}m`;
  }

  function renderMedals() {
    if (!medals || !medalsEmpty) return;
    medals.replaceChildren();
    let earned = 0;

    const streakSource = document.getElementById("dailyStreak");
    const streakNumber = Number(document.getElementById("dailyStreakNumber")?.textContent || 0);
    if (streakSource && streakNumber > 0) {
      const streak = document.createElement("span");
      streak.className = "daily-streak-badge account-medal-static";
      streak.dataset.tier = streakSource.dataset.tier || "green";
      streak.dataset.digits = streakSource.dataset.digits || String(Math.min(5, String(streakNumber).length));
      streak.setAttribute("aria-label", `Daily streak medal: ${streakNumber} ${streakNumber === 1 ? "day" : "days"}`);
      streak.innerHTML = `<span class="daily-streak-flame" aria-hidden="true"></span><span class="daily-streak-number" aria-hidden="true">${streakNumber}</span>`;
      medals.appendChild(streak);
      earned++;
    }

    const completedSources = document.querySelectorAll("#completedPackStars .completed-pack-star");
    completedSources.forEach(source => {
      const medal = document.createElement("span");
      medal.className = `${source.className} account-medal-static`;
      medal.style.cssText = source.style.cssText;
      medal.innerHTML = source.innerHTML;
      const label = source.getAttribute("aria-label") || source.title || "Completed puzzle pack medal";
      medal.setAttribute("aria-label", label.replace(/^View congratulations for /i, "Medal for "));
      medals.appendChild(medal);
      earned++;
    });

    const monthly = window.BoxxyMonthlyMedals;
    if (monthly) monthly.earned().forEach(month => {
      const icon = document.createElement("img");
      icon.src = monthly.image(month);
      icon.alt = `${month} Daily completion medal`;
      icon.className = "account-month-medal";
      medals.appendChild(icon);
      earned++;
    });

    window.BoxxySpecialMedals?.earned?.().forEach(medal => {
      const icon = document.createElement("img");
      icon.src = medal.image;
      icon.alt = `${medal.title} medal`;
      icon.className = "account-month-medal";
      medals.appendChild(icon);
      earned++;
    });

    medals.hidden = earned === 0;
    medalsEmpty.hidden = earned !== 0;
  }

  function render() {
    const loggedIn = Boolean(account);
    entryBtn.classList.toggle("account-entry-logged-in", loggedIn);
    entryBtn.setAttribute("aria-label", loggedIn ? `Logged in as ${account.username}. Open account details.` : "Make or sign in to a BOXXY account");
    if (entryLabel) entryLabel.textContent = loggedIn ? `LOGGED IN AS ${account.username}` : "MAKE AN ACCOUNT / SIGN IN";

    if (accountGuest) accountGuest.hidden = loggedIn;
    if (completeAccountPrompt) completeAccountPrompt.hidden = loggedIn;
    if (details) details.hidden = !loggedIn;
    if (!loggedIn || historyLoadedFor !== account?.id) {
      historyLoadedFor = '';
      if (accountPlayHistory) accountPlayHistory.open = false;
      if (accountPlayHistoryContent) accountPlayHistoryContent.replaceChildren();
    }
    if (loggedIn) {
      const googleOnly = account.passwordEnabled === false;
      if (googleLinked) googleLinked.hidden = !account.googleLinked;
      if (googleLink) googleLink.hidden = Boolean(account.googleLinked);
      if (googleLinkedEmail) googleLinkedEmail.textContent = account.googleEmail || account.email || "...";
      if (googleDisconnectBtn) googleDisconnectBtn.hidden = !account.googleLinked || googleOnly;
      if (deletePasswordLabel) deletePasswordLabel.hidden = googleOnly;
      if (deletePasswordConfirm) deletePasswordConfirm.hidden = googleOnly;
      if (googleDeleteBtn) googleDeleteBtn.hidden = !googleOnly;
      if (deleteText) deleteText.textContent = googleOnly
        ? "Deletes the BOXXY account and cloud copy. Confirm with the linked Google account. Progress already stored on this device remains here."
        : "Deletes the BOXXY account and cloud copy. Progress already stored on this device remains here.";
      if (usernameValue) usernameValue.textContent = account.username || "...";
      if (emailValue) emailValue.textContent = account.email || "...";
      if (joinedValue) joinedValue.textContent = formatDate(account.createdAt);
      if (activeValue) activeValue.textContent = formatTime((account.totalActiveSeconds || 0) + activeSecondsDelta);
      if (syncValue) syncValue.textContent = account.progressUpdatedAt ? formatDate(account.progressUpdatedAt) : "Waiting";
      const gameStats = completedGameStats();
      if (levelsValue) levelsValue.textContent = gameStats.levels.toLocaleString("en-GB");
      if (packsValue) packsValue.textContent = gameStats.packsCompleted.toLocaleString("en-GB");
      if (stepsValue) stepsValue.textContent = lifetimeStat(ALL_TIME_STEPS_KEY).toLocaleString("en-GB");
      if (pushesValue) pushesValue.textContent = lifetimeStat(ALL_TIME_PUSHES_KEY).toLocaleString("en-GB");
      if (bioInput && !bioDirty && document.activeElement !== bioInput) bioInput.value = String(account.bio || "");
      if (bioForm) bioForm.hidden = false;
      if (hideScoresInput) hideScoresInput.checked = account.features?.hidePublicScores === true;
      updateBioCounter();
      if (avatarCanvas) window.CharacterStyler?.draw?.(avatarCanvas, "player-front");
      renderMedals();
      saveOfflineAccountSnapshot();
      refreshOfflineButton();
    } else {
      if (bioForm) bioForm.hidden = true;
      bioDirty = false;
      if (googleLinked) googleLinked.hidden = true;
      if (googleDisconnectBtn) googleDisconnectBtn.hidden = true;
      if (googleLink) googleLink.hidden = false;
      if (offlineGuide) offlineGuide.hidden = true;
    }
    renderMode();
    renderGoogleButtons();
  }

  function renderMode() {
    const creating = mode === "create";
    const googleRegistering = Boolean(pendingGoogleCredential);
    createModeBtn?.classList.toggle("active", creating);
    loginModeBtn?.classList.toggle("active", !creating);
    createModeBtn?.setAttribute("aria-pressed", String(creating));
    loginModeBtn?.setAttribute("aria-pressed", String(!creating));
    if (modeSwitch) modeSwitch.hidden = googleRegistering;
    if (createForm) createForm.hidden = googleRegistering || !creating;
    if (loginForm) loginForm.hidden = googleRegistering || creating;
    if (googleGuest) googleGuest.hidden = googleRegistering;
    if (googleRegistration) googleRegistration.hidden = !googleRegistering;
    renderGoogleButtons();
  }

  function openAccount() {
    if (mainView) mainView.hidden = true;
    if (keyboardView) keyboardView.hidden = true;
    accountView.hidden = false;
    setStatus("");
    render();
    requestAnimationFrame(() => backBtn?.focus?.({ preventScroll: true }));
  }

  function closeAccount() {
    accountView.hidden = true;
    if (keyboardView) keyboardView.hidden = true;
    if (mainView) mainView.hidden = false;
    entryBtn.focus?.({ preventScroll: true });
  }

  async function absorbAccountResponse(data, options = {}) {
    account = data?.authenticated ? data.account : null;
    if (!account) {
      lastSyncedFingerprint = "";
      try { localStorage.removeItem(ACCOUNT_MARKER_KEY); } catch (_) {}
      clearOfflineAccountSnapshot();
      render();
      broadcastAccountFeatures();
      return false;
    }
    try { localStorage.setItem(ACCOUNT_MARKER_KEY, "1"); } catch (_) {}
    saveOfflineAccountSnapshot();

    const local = collectCloudState();
    const remote = data.progress && typeof data.progress === "object" ? data.progress : {};
    const merged = mergeCloudState(local, remote);
    const changed = applyCloudState(merged);
    lastSyncedFingerprint = stableStringify(merged);
    render();
    broadcastAccountFeatures();

    if (options.pushMerged && stableStringify(remote) !== lastSyncedFingerprint) {
      try {
        const sync = await requestAccount({ action: "sync", progress: merged, activeSecondsDelta: 0 });
        if (sync.response.ok && sync.data.account) {
          account = sync.data.account;
          render();
          broadcastAccountFeatures();
        }
      } catch (_) {}
    }
    return changed;
  }

  async function resumeGoogleRedirect() {
    let payload = null;
    try {
      const raw = sessionStorage.getItem(GOOGLE_REDIRECT_RESULT_KEY);
      if (!raw) return false;
      sessionStorage.removeItem(GOOGLE_REDIRECT_RESULT_KEY);
      payload = JSON.parse(raw);
    } catch (_) {
      try { sessionStorage.removeItem(GOOGLE_REDIRECT_RESULT_KEY); } catch (_) {}
      return false;
    }

    openAccount();

    if (payload?.error) {
      setStatus(String(payload.error), "error");
      return true;
    }

    const credential = String(payload?.credential || "");
    const state = String(payload?.state || "guest");
    const createdAt = Number(payload?.createdAt || 0);
    const fresh = createdAt > 0 && Math.abs(Date.now() - createdAt) <= 5 * 60 * 1000;
    if (!credential || !fresh) {
      setStatus("Google sign in expired. Please try again.", "error");
      return true;
    }

    await handleGoogleCredential({ credential, state });
    return true;
  }

  async function initialAccountCheck() {
    const standalone = isStandaloneDisplay();
    const markerKnown = (() => { try { return localStorage.getItem(ACCOUNT_MARKER_KEY) === "1"; } catch (_) { return false; } })();
    if (!markerKnown && !standalone) return;
    try {
      const { response, data } = await requestAccount();
      if (!response.ok && response.status !== 401) {
        setStatus(data.error || "Account service is not ready yet.", "error");
        return;
      }
      const changed = await absorbAccountResponse(data, { pushMerged: true });
      if (changed && !sessionStorage.getItem("boxxy-account-merge-reload-v1")) {
        sessionStorage.setItem("boxxy-account-merge-reload-v1", "1");
        location.reload();
        return;
      }
      sessionStorage.removeItem("boxxy-account-merge-reload-v1");
      await maybeResumeOfflineSetup();
    } catch (_) {
      // A previously verified Home Screen account remains locally identifiable while offline.
      if (standalone) {
        const snapshot = loadOfflineAccountSnapshot();
        if (snapshot) {
          account = { ...snapshot, features: { instantMove: false, instantMoveUpdatedAt: Number(snapshot?.features?.instantMoveUpdatedAt) || 0 } };
          render();
          broadcastAccountFeatures();
          setStatus("OFFLINE · PROGRESS WILL SYNC WHEN INTERNET RETURNS", "success");
        }
      }
    }
  }

  let syncLaneActive = false;
  let syncLanePending = false;
  let syncLanePendingForce = false;
  let syncLanePendingWaiters = [];

  async function performSync(force = false) {
    if (!account || busy) return false;
    const progress = collectCloudState();
    const fingerprint = stableStringify(progress);
    if (!force && fingerprint === lastSyncedFingerprint && activeSecondsDelta < ACTIVITY_SYNC_SECONDS) return false;

    const delta = Math.max(0, Math.trunc(activeSecondsDelta));
    try {
      const { response, data } = await requestAccount({
        action: "sync",
        progress,
        activeSecondsDelta: delta
      }, { keepalive: force });
      if (response.status === 401) {
        account = null;
        lastSyncedFingerprint = "";
        clearOfflineAccountSnapshot();
        render();
        broadcastAccountFeatures();
        return false;
      }
      if (!response.ok) {
        console.error("BOXXY cloud sync failed", { status: response.status, error: data?.error || "Unknown sync error" });
        if (accountView && !accountView.hidden) setStatus(data?.error || "Cloud progress could not be saved.", "error");
        return false;
      }
      activeSecondsDelta = Math.max(0, activeSecondsDelta - delta);
      lastSyncedFingerprint = fingerprint;
      if (data.account) account = data.account;
      saveOfflineAccountSnapshot();
      render();
      broadcastAccountFeatures();
      return true;
    } catch (error) {
      console.error("BOXXY cloud sync could not reach the account service", error);
      if (accountView && !accountView.hidden) setStatus("Cloud progress could not reach the BOXXY account service.", "error");
      return false;
    }
  }

  async function runSyncLane(force, waiters) {
    let nextForce = Boolean(force);
    let nextWaiters = waiters;

    while (true) {
      let synced = false;
      try {
        synced = await performSync(nextForce);
      } catch (error) {
        console.error("BOXXY cloud sync lane failed", error);
      }
      nextWaiters.forEach(resolve => resolve(synced));

      if (!syncLanePending) break;
      nextForce = syncLanePendingForce;
      nextWaiters = syncLanePendingWaiters;
      syncLanePending = false;
      syncLanePendingForce = false;
      syncLanePendingWaiters = [];
    }

    syncLaneActive = false;
  }

  function syncNow(force = false) {
    if (!account || busy) return Promise.resolve(false);

    return new Promise(resolve => {
      if (syncLaneActive) {
        syncLanePending = true;
        syncLanePendingForce = syncLanePendingForce || Boolean(force);
        syncLanePendingWaiters.push(resolve);
        return;
      }

      syncLaneActive = true;
      void runSyncLane(force, [resolve]);
    });
  }

  createModeBtn?.addEventListener("click", () => { mode = "create"; setStatus(""); renderMode(); });
  loginModeBtn?.addEventListener("click", () => { mode = "login"; setStatus(""); renderMode(); });
  completeAccountPrompt?.addEventListener("click", () => {
    mode = "create";
    setStatus("");
    completeCloseBtn?.click();
    settingsBtn?.click();
    openAccount();
    renderMode();
    requestAnimationFrame(() => createForm?.querySelector('input[name="username"]')?.focus?.({ preventScroll: true }));
  });
  entryBtn.addEventListener("click", openAccount);
  backBtn?.addEventListener("click", closeAccount);
  offlineBtn?.addEventListener("click", beginOfflineSetup);
  hideScoresInput?.addEventListener("change", async () => {
    if (!account || busy) {
      if (hideScoresInput) hideScoresInput.checked = account?.features?.hidePublicScores === true;
      return;
    }
    const requested = hideScoresInput.checked;
    setBusy(true);
    setStatus("SAVING SCORE PRIVACY…");
    try {
      const { response, data } = await requestAccount({ action:"score_visibility", hidden:requested });
      if (!response.ok) throw new Error(data.error || "Could not update score privacy.");
      account.features = { ...(account.features || {}), hidePublicScores:data.hidden === true };
      render();
      window.dispatchEvent(new CustomEvent("boxxyscorevisibilitychanged"));
      setStatus(data.hidden ? "YOUR DAILY SCORES ARE NOW PRIVATE" : "YOUR DAILY SCORES ARE NOW PUBLIC", "success");
    } catch (error) {
      if (hideScoresInput) hideScoresInput.checked = account?.features?.hidePublicScores === true;
      setStatus(error.message || "Could not save score privacy.", "error");
    } finally {
      setBusy(false);
    }
  });

  bioInput?.addEventListener("input", () => {
    bioDirty = true;
    updateBioCounter();
  });

  window.addEventListener("boxxypublicbiochanged", event => {
    if (!account) return;
    const bio = String(event?.detail?.bio || "");
    account.bio = bio;
    if (bioInput && !bioDirty) bioInput.value = bio;
    updateBioCounter();
  });

  bioForm?.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy || !account || !bioInput) return;
    if (bioGraphemeLength(bioInput.value.trim()) > 50) {
      setStatus("PUBLIC MESSAGE MUST BE 50 CHARACTERS OR FEWER", "error");
      return;
    }
    setBusy(true);
    setStatus("SAVING PUBLIC MESSAGE…");
    try {
      const { response, data } = await requestAccount({ action:"public_bio", bio:bioInput.value });
      if (!response.ok) {
        setStatus(data.error || "Public message could not be saved.", "error");
        return;
      }
      account.bio = String(data.bio || "");
      bioInput.value = account.bio;
      bioDirty = false;
      updateBioCounter();
      setStatus("PUBLIC MESSAGE SAVED", "success");
    } catch (_) {
      setStatus("Public message could not reach the BOXXY account service.", "error");
    } finally {
      setBusy(false);
      updateBioCounter();
    }
  });

  createForm?.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(createForm);
    setBusy(true);
    setStatus("CREATING ACCOUNT…");
    try {
      const { response, data } = await requestAccount({
        action: "register",
        username: form.get("username"),
        email: form.get("email"),
        password: form.get("password"),
        termsAccepted: form.get("termsAccepted") === "yes",
        progress: collectCloudState()
      });
      if (!response.ok) {
        setStatus(data.error || "Account could not be created.", "error");
        return;
      }
      await absorbAccountResponse(data);
      setStatus("ACCOUNT CREATED · PROGRESS SAVED", "success");
      createForm.reset();
    } catch (_) {
      setStatus("Account service could not be reached.", "error");
    } finally {
      setBusy(false);
    }
  });

  loginForm?.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(loginForm);
    setBusy(true);
    setStatus("SIGNING IN…");
    try {
      const { response, data } = await requestAccount({
        action: "login",
        identity: form.get("identity"),
        password: form.get("password")
      });
      if (!response.ok) {
        setStatus(data.error || "Sign in failed.", "error");
        return;
      }
      const changed = await absorbAccountResponse(data, { pushMerged: true });
      loginForm.reset();
      setStatus("SIGNED IN · PROGRESS SYNCED", "success");
      if (changed) {
        sessionStorage.setItem("boxxy-account-merge-reload-v1", "1");
        setTimeout(() => location.reload(), 250);
      }
    } catch (_) {
      setStatus("Account service could not be reached.", "error");
    } finally {
      setBusy(false);
    }
  });

  googleCreateForm?.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy || !pendingGoogleCredential) return;
    const form = new FormData(googleCreateForm);
    setBusy(true);
    setStatus("CREATING BOXXY ACCOUNT…");
    try {
      const { response, data } = await requestAccount({
        action: "google_register",
        googleCredential: pendingGoogleCredential,
        username: form.get("username"),
        termsAccepted: form.get("termsAccepted") === "yes",
        progress: collectCloudState()
      });
      if (!response.ok) {
        setStatus(data.error || "Account could not be created.", "error");
        return;
      }
      pendingGoogleCredential = "";
      await absorbAccountResponse(data);
      googleCreateForm.reset();
      setStatus("ACCOUNT CREATED WITH GOOGLE · PROGRESS SAVED", "success");
    } catch (_) {
      setStatus("Account service could not be reached.", "error");
    } finally {
      setBusy(false);
    }
  });

  googleCreateCancel?.addEventListener("click", () => {
    clearGoogleRegistration();
    setStatus("");
  });

  logoutBtn?.addEventListener("click", async () => {
    if (busy) return;
    await syncNow(true);
    setBusy(true);
    try { await requestAccount({ action: "logout" }); } catch (_) {}
    clearLocalAccountState();
    disableGoogleAutoSelect();
    setBusy(false);
    setStatus("SIGNED OUT", "success");
    render();
  });

  googleDisconnectBtn?.addEventListener("click", async () => {
    if (busy || !account || !account.googleLinked || account.passwordEnabled === false) return;
    const confirmed = window.confirm(
      "Disconnect Google from this BOXXY account? Your username/password sign-in, progress and account history will stay unchanged."
    );
    if (!confirmed) return;

    setBusy(true);
    setStatus("DISCONNECTING GOOGLE…");
    try {
      const { response, data } = await requestAccount({ action: "disconnect_google" });
      if (!response.ok) {
        setStatus(data.error || "Google account could not be disconnected.", "error");
        return;
      }
      if (data.account) account = data.account;
      saveOfflineAccountSnapshot();
      render();
      setStatus("GOOGLE DISCONNECTED · BOXXY ACCOUNT KEPT", "success");
    } catch (_) {
      setStatus("Google disconnect could not reach the BOXXY account service.", "error");
    } finally {
      setBusy(false);
    }
  });

  deleteToggle?.addEventListener("click", () => {
    if (!deleteForm) return;
    deleteForm.hidden = false;
    deleteToggle.hidden = true;
    if (account?.passwordEnabled === false) scheduleGoogleButtons();
    else deleteForm.querySelector('input[name="password"]')?.focus?.();
  });

  deleteCancel?.addEventListener("click", () => {
    if (!deleteForm) return;
    deleteForm.reset();
    deleteForm.hidden = true;
    if (deleteToggle) deleteToggle.hidden = false;
    if (googleDeleteBtn) googleDeleteBtn.replaceChildren();
  });

  deleteForm?.addEventListener("submit", async event => {
    event.preventDefault();
    if (busy || !account || account.passwordEnabled === false) return;
    const form = new FormData(deleteForm);
    setBusy(true);
    setStatus("DELETING ACCOUNT…");
    try {
      const { response, data } = await requestAccount({ action: "delete", password: form.get("password") });
      if (!response.ok) {
        setStatus(data.error || "Account could not be deleted.", "error");
        return;
      }
      clearLocalAccountState();
      disableGoogleAutoSelect();
      deleteForm.reset();
      deleteForm.hidden = true;
      if (deleteToggle) deleteToggle.hidden = false;
      setStatus("ACCOUNT DELETED · LOCAL GAME PROGRESS KEPT", "success");
      render();
    } catch (_) {
      setStatus("Account service could not be reached.", "error");
    } finally {
      setBusy(false);
    }
  });

  setInterval(() => {
    const now = Date.now();
    const seconds = Math.max(0, Math.min(15, Math.round((now - lastActivityTick) / 1000)));
    lastActivityTick = now;
    if (account && !window.BOXXY_PRACTICE_MODE && document.visibilityState === "visible" && document.hasFocus()) activeSecondsDelta += seconds;
  }, 5000);

  window.addEventListener("boxxypackcompletionrecorded", () => {
    if (account) syncNow(true);
  });

  window.addEventListener("boxxyclickpushchange", () => {
    if (account) syncNow(true);
  });

  window.addEventListener("boxxydailycompletionrecorded", async event => {
    if (!account) return;
    const dateKey = String(event?.detail?.date || "");
    const synced = await syncNow(true);
    if (synced && dateKey) {
      window.dispatchEvent(new CustomEvent("boxxyaccountdailysynced", { detail: { date: dateKey } }));
    }
  });

  setInterval(() => { syncNow(false); }, SYNC_INTERVAL_MS);
  window.addEventListener("pagehide", () => {
    if (!account) return;
    const changed = stableStringify(collectCloudState()) !== lastSyncedFingerprint;
    if (changed || activeSecondsDelta >= 10) syncNow(true);
  });

  document.addEventListener("visibilitychange", () => {
    lastActivityTick = Date.now();
    if (document.visibilityState === "hidden" && account && activeSecondsDelta >= 30) syncNow(true);
  });

  window.onGoogleLibraryLoad = initialiseGoogleIdentity;
  initialiseGoogleIdentity();
  window.addEventListener("resize", scheduleGoogleButtons);

  prepareAndroidInstallPrompt();
  void ensureStandalonePwaCore();
  window.addEventListener("online", () => { void ensureStandalonePwaCore(); });
  seedLifetimeStats();
  render();
  broadcastAccountFeatures();
  (async () => {
    try {
      await initialAccountCheck();
      await resumeGoogleRedirect();
    } finally {
      initialAccountReady = true;
      window.dispatchEvent(new Event("boxxyaccountready"));
    }
  })();
})();
