// ============================================================================
// Controlador da Praça Principal (hall.swf), Barra Superior, Chat e Toasts
// ============================================================================
import { GameState, computePlayerStats, xpNeededFor } from '../data/state.js';
import { getAssetUrl } from '../core/assets.js';
import { AudioSys } from '../core/audio.js';

export function showToast(msg, type = 'info') {
  const layer = document.getElementById('toast-layer');
  if (!layer) return;
  const el = document.createElement('div');
  el.className = `toast-msg ${type}`;
  el.textContent = msg;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 2900);
}

export function addChatLine(html, cls = '') {
  const log = document.getElementById('plaza-chat-log');
  if (!log) return;
  const line = document.createElement('div');
  if (cls) line.className = cls;
  line.innerHTML = html;
  log.appendChild(line);
  log.scrollTop = log.scrollHeight;
}

export function refreshPlazaHud() {
  const stats = computePlayerStats();
  const xpNeed = xpNeededFor(GameState.level);
  const xpPct = Math.min(100, Math.round((GameState.xp / xpNeed) * 100));

  document.getElementById('top-nick').textContent = GameState.nick;
  document.getElementById('top-lvl').textContent = `${GameState.level}`;
  document.getElementById('top-fc').textContent = stats.fc.toLocaleString('pt-BR');
  document.getElementById('top-xp-fill').style.width = `${xpPct}%`;
  document.getElementById('top-xp-text').textContent = `${GameState.xp} / ${xpNeed}`;
  document.getElementById('top-gold').textContent = GameState.gold.toLocaleString('pt-BR');
  document.getElementById('top-cupons').textContent = GameState.cupons.toLocaleString('pt-BR');
  document.getElementById('top-medals').textContent = GameState.medals.toLocaleString('pt-BR');

  document.getElementById('top-av-img').src = getAssetUrl(GameState.avatarId);
  document.getElementById('pw-img').src = getAssetUrl(stats.weapon.sprite);
  document.getElementById('pw-plus').textContent = `+${stats.plus}`;
  document.getElementById('pw-name').textContent = stats.weapon.name;
  document.getElementById('pw-stats').textContent =
    `Dano ${stats.damage} • Ângulo ${stats.weapon.minAngle}°–${stats.weapon.maxAngle}°`;
}

export function initPlazaChat() {
  addChatLine('[Sistema] Bem-vindo ao <b>DDTank v2.3 Brasil — Edição Clássica Fiel</b>!', 'sys');
  addChatLine('[Dica] Física oficial calibrada: <b>Full 95 (90 - dist ± 2×vento)</b> e <b>Fórmula 65°</b> funcionam no mapa real. Teste no <b>Laboratório</b>!', 'tip');

  const form = document.getElementById('plaza-chat-form');
  const input = document.getElementById('plaza-chat-input');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const txt = input.value.trim();
    if (!txt) return;
    input.value = '';
    AudioSys.click();

    if (txt === '/clear') {
      document.getElementById('plaza-chat-log').innerHTML = '';
      return;
    }
    if (txt === '/ajuda') {
      addChatLine('[Ajuda] Atalhos de Batalha: ←/→ andar, ↑/↓ ângulo, Espaço atirar, 1-8 itens, F Voar, Z Gelo, X Anjo, B POW, P Pular.', 'tip');
      return;
    }
    if (txt === '/formulas') {
      addChatLine('[Fórmulas v2.3] 1 Tela = 10 distâncias (caixa branca do minimapa). Full 95: 90 - dist ± 2×vento. 65° (1 tela): Força 61.', 'sys');
      return;
    }
    const safe = txt.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    addChatLine(`<b>${GameState.nick}:</b> ${safe}`, 'user-msg');
  });
}
