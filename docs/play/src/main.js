// Bootstrap: wires heartbeat, audio unlock, DOM screens, and GameApp.
import { Game } from './game.js';
import { sound } from './audio.js';
import { levels } from './levels/registry.js';
import { installCoopSupport } from './net/coop.js';
import { Screens } from './ui/Screens.js';
import { installJourneyControls } from './systems/JourneyControls.js';
import { NextHint } from './systems/NextHint.js';
import { PalaceFocus } from './systems/PalaceFocus.js';
import { installDesktopUI } from './ui/DesktopUI.js';

import { installJournal } from './ui/Journal.js';
let game = null;

function bootstrap() {
  if (game) return;
  sound.setupUnlockListeners();
  const desktop = !!window.starboundDesktop || new URLSearchParams(location.search).get('desktop') === '1';
  if (desktop) document.documentElement.classList.add('desktop-mode');

  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const preview = local && new URLSearchParams(location.search).has('preview');
  const screens = new Screens({ levels, sound });
  game = new Game({
    container: document.getElementById('canvas-container'),
    screens,
    freeSelect: local && !new URLSearchParams(location.search).has('journey'),
    storage: preview ? null : undefined,
    startOnTitle: true
  });
  screens.attach(game);
  const coop = installCoopSupport(game);
  window.gameInstance = game;
  window.__coop = coop;
  game.controls=installJourneyControls(game);
  game.nextHint=new NextHint(game);
  game.palaceFocus=new PalaceFocus(game);
  installDesktopUI(game, levels, desktop);installJournal(game);
  if(window.starboundDesktop)window.setTimeout(()=>sound.init(),350);
  if (preview) document.getElementById('btn-title-chapters')?.click();
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}

