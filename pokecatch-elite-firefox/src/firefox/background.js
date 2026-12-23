// Opens the calculator tab (or brings an open one to the front) from the toolbar button or the game page,
// and passes the teams to put in the game from the calculator tab to the game's tab.
'use strict';
const api = globalThis.browser ?? globalThis.chrome;

async function openCalc() {
  try {
    // an open calculator tab answers true and focuses itself
    if ((await api.runtime.sendMessage({ type: 'focus-calc' })) === true) return;
  } catch { /* no calculator tab open */ }
  await api.tabs.create({ url: api.runtime.getURL('calc.html') });
}

// the game's tab, to send it the teams to put in the game (the most recent one the game page reported).
// Kept in storage.session, because this script is unloaded when idle.
let memTab = null;
const rememberTab = (id) => (api.storage.session ? api.storage.session.set({ gameTab: id }) : Promise.resolve((memTab = id)));
const gameTab = async () => (api.storage.session ? (await api.storage.session.get('gameTab')).gameTab ?? null : memTab);

api.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg) return undefined;
  if (msg.type === 'open-calc' || msg.type === 'game-here') {
    if (sender.tab) rememberTab(sender.tab.id);
    if (msg.type === 'open-calc') openCalc();
    return undefined;
  }
  if (msg.type === 'apply-team') {
    (async () => {
      const tab = await gameTab();
      if (tab == null) return { ok: false };
      try {
        const r = await api.tabs.sendMessage(tab, { type: 'apply-team', job: msg.job });
        if (!r || !r.ok) return { ok: false };
        const t = await api.tabs.update(tab, { active: true });
        if (t && api.windows) await api.windows.update(t.windowId, { focused: true });
        return { ok: true };
      } catch {
        return { ok: false }; // the tab was closed, or reloaded before the add-on was installed
      }
    })().then(sendResponse);
    return true; // answered later
  }
  return undefined;
});
api.action.onClicked.addListener(() => openCalc());
