// Opens the calculator tab (or brings an open one to the front) from the toolbar button or the game page.
'use strict';
const api = globalThis.browser ?? globalThis.chrome;

async function openCalc() {
  try {
    // an open calculator tab answers true and focuses itself
    if ((await api.runtime.sendMessage({ type: 'focus-calc' })) === true) return;
  } catch { /* no calculator tab open */ }
  await api.tabs.create({ url: api.runtime.getURL('calc.html') });
}

api.runtime.onMessage.addListener((msg) => {
  if (msg && msg.type === 'open-calc') openCalc();
});
api.action.onClicked.addListener(() => openCalc());
