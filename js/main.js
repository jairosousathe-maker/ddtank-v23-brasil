// ============================================================================
// Bootstrap Principal — DDTank v2.3 Brasil (Modular, Limpo, 1000x600 Fiel)
// ============================================================================
import { AVATARS } from './data/catalog.js';
import { GameState, saveState } from './data/state.js';
import { getAssetUrl } from './core/assets.js';
import { AudioSys } from './core/audio.js';
import { BattleEngine } from './battle/engine.js';
import { BattleHudController } from './ui/battle_hud.js';
import { refreshPlazaHud, initPlazaChat, showToast } from './ui/plaza.js';
import { ModalManager } from './ui/modals.js';

function fitStageToViewport() {
  const stage = document.getElementById('ddt-stage');
  if (!stage) return;
  const scale = Math.min(window.innerWidth / 1000, window.innerHeight / 600);
  stage.style.transform = `scale(${Math.max(0.32, scale)})`;
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const target = document.getElementById(id);
  if (target) target.classList.add('active');
}

function boot() {
  fitStageToViewport();
  window.addEventListener('resize', fitStageToViewport);

  // Controladores principais
  const battleHud = new BattleHudController();
  const battleEngine = new BattleEngine(battleHud, () => {
    // Callback ao sair da batalha -> volta para a Praça
    showScreen('screen-plaza');
    AudioSys.playBgm('bgm_plaza');
    refreshPlazaHud();
  });
  battleHud.attachEngine(battleEngine);

  const modals = new ModalManager((battleCfg) => {
    showScreen('screen-battle');
    battleEngine.start(battleCfg);
  });

  // ==========================================================================
  // Tela de Entrada (Splash)
  // ==========================================================================
  let avIdx = Math.max(0, AVATARS.findIndex(a => a.id === GameState.avatarId));
  const splashImg = document.getElementById('splash-av-img');
  const splashNick = document.getElementById('splash-nick');
  splashNick.value = GameState.nick;

  const updateSplashAv = () => {
    const av = AVATARS[avIdx % AVATARS.length];
    splashImg.src = getAssetUrl(av.id);
  };
  updateSplashAv();

  document.getElementById('splash-prev-av').onclick = () => {
    AudioSys.click();
    avIdx = (avIdx - 1 + AVATARS.length) % AVATARS.length;
    updateSplashAv();
  };
  document.getElementById('splash-next-av').onclick = () => {
    AudioSys.click();
    avIdx = (avIdx + 1) % AVATARS.length;
    updateSplashAv();
  };

  document.getElementById('btn-enter-plaza').onclick = () => {
    AudioSys.unlock();
    AudioSys.click();
    const chosenNick = splashNick.value.trim();
    if (chosenNick) GameState.nick = chosenNick;
    const chosenAv = AVATARS[avIdx % AVATARS.length].id;
    if (!GameState.ownedAvatars.includes(chosenAv)) GameState.ownedAvatars.push(chosenAv);
    GameState.avatarId = chosenAv;
    saveState();

    showScreen('screen-plaza');
    AudioSys.playBgm('bgm_plaza');
    refreshPlazaHud();
    showToast(`Bem-vindo de volta, ${GameState.nick}!`, 'ok');
  };

  // ==========================================================================
  // Navegação da Praça Principal
  // ==========================================================================
  initPlazaChat();
  refreshPlazaHud();

  document.querySelectorAll('[data-modal]').forEach(btn => {
    btn.addEventListener('click', () => modals.open(btn.dataset.modal));
  });
  document.getElementById('btn-top-profile').onclick = () => modals.open('bag');
  document.getElementById('plaza-weapon-card').onclick = () => modals.open('bag');
  document.getElementById('btn-open-guide').onclick = () => modals.open('guide');

  const soundBtn = document.getElementById('btn-toggle-sound');
  soundBtn.onclick = () => {
    const muted = AudioSys.toggleMute();
    soundBtn.textContent = muted ? 'Som: OFF' : 'Som: ON';
  };

  document.getElementById('btn-fullscreen').onclick = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };
}

document.addEventListener('DOMContentLoaded', boot);
