/* ==========================================================================
   DDTank v2.3 Brasil — SALAO DE JOGOS CLASSICO (LISTA DE SALAS -> SALA #104)
   Replica a tela exata do print 1000653738.jpg:
   - Megafone global no topo
   - Lista de Salas (ID | Nome | Modo | Dificuldade | Jogadores)
   - Painel do Jogador com avatar oficial + aura + Lista de Jogadores Online
   - Botoes: Entrar Rapido | Criar Sala | Todas as Salas
   ========================================================================== */
(function initClassicLobbyV23() {
  const SAMPLE_ROOMS = [
    { id: 4, name: 'X1 Raiz — Sem Choro (65°)', mode: 'Combate', diff: 'Normal', players: '1/2', map: 'arena' },
    { id: 43, name: 'DDTank v2.3 — Só Bumerangue!', mode: 'Combate', diff: 'Difícil', players: '1/2', map: '1082' },
    { id: 48, name: 'Treino de Ângulo 1v1', mode: 'Combate', diff: 'Fácil', players: '1/2', map: 'classic' },
    { id: 54, name: 'Navio Pirata — Vale Tudo!', mode: 'Combate', diff: 'Normal', players: '1/2', map: '1114' },
    { id: 62, name: 'Desafio Heroico 1v2 (Drop Raro)', mode: 'Desafio', diff: 'Heroico', players: '1/2', map: '1088' },
    { id: 69, name: 'Ponte Arco-Íris X1 Clássico', mode: 'Combate', diff: 'Normal', players: '1/2', map: '1087' },
    { id: 85, name: 'Fundo do Mar — Sem Voo!', mode: 'Combate', diff: 'Difícil', players: '1/2', map: '1092' }
  ];
  const ONLINE_PLAYERS = [
    { lv: 50, name: '★ReiDo65★', fc: '14.200' },
    { lv: 48, name: 'SniperBR', fc: '12.850' },
    { lv: 46, name: 'DomCorleone', fc: '11.400' },
    { lv: 45, name: 'MestreBumerangue', fc: '10.900' },
    { lv: 43, name: 'LançaSuprema', fc: '9.650' },
    { lv: 40, name: '★Star•Brasil', fc: '8.900' }
  ];

  // Intercept clicks on the "Salão de Jogos" building to open the Classic Room List first!
  const attach = setInterval(() => {
    const arenaBtn = document.querySelector('[data-open="arena"]');
    if (!arenaBtn || !window.DDT_GAME) return;
    clearInterval(attach);

    arenaBtn.addEventListener('click', (e) => {
      if (window._bypassClassicLobby) { window._bypassClassicLobby = false; return; }
      e.stopImmediatePropagation();
      e.preventDefault();
      openClassicRoomList();
    }, true);
  }, 200);

  function openClassicRoomList() {
    const { ASSETS, SFX } = window.DDT_GAME;
    if (SFX) SFX.click();
    const backdrop = document.getElementById('modal-backdrop');
    const title = document.getElementById('modal-title');
    const tabs = document.getElementById('modal-tabs');
    const body = document.getElementById('modal-body');
    if (!backdrop || !body) return;

    title.textContent = '⚔️ Salão de Jogos — Lista de Salas (DDTank v2.3)';
    tabs.innerHTML = '';
    backdrop.classList.add('open');

    const nick = document.getElementById('ui-nick')?.textContent || 'AtiradorBR';
    const lvl = document.getElementById('ui-lvl')?.textContent || 'Nv. 5';
    const fc = document.getElementById('ui-fc')?.textContent || 'FC 6.526';
    const avSrc = ASSETS['avatar_3'] || '';

    body.innerHTML = `
      <div class="ddt-lobby-wrap">
        <div class="ddt-megaphone">
          <span>📢</span>
          <span>Parabéns! [MestreBumerangue] fortaleceu &lt;Verdadeiro Bumerangue do Amor&gt; para +10 (Evolução Dourada)!</span>
        </div>
        <div>
          <table class="ddt-room-table">
            <thead>
              <tr><th>ID</th><th>Nome da Sala</th><th>Modo</th><th>Dificuldade</th><th>Jogadores</th></tr>
            </thead>
            <tbody>
              ${SAMPLE_ROOMS.map(r => `
                <tr data-enter-room="${r.id}">
                  <td><b>${r.id}</b></td>
                  <td>${r.name}</td>
                  <td>⚔️ ${r.mode}</td>
                  <td>${r.diff}</td>
                  <td>${r.players}</td>
                </tr>`).join('')}
            </tbody>
          </table>
          <div class="ddt-lobby-actions">
            <button class="ddt-lobby-btn" id="cl-quick">⚡ Entrada Rápida</button>
            <button class="ddt-lobby-btn" id="cl-create">🛠️ Criar Sala (#104)</button>
            <button class="ddt-lobby-btn" id="cl-pve">⚓ Ir p/ Expedição</button>
          </div>
        </div>
        <div class="ddt-lobby-right">
          <div class="ddt-player-stage">
            <div style="font-size:12px;font-weight:900;color:#7c2d12;">${nick} • ${lvl}</div>
            <div style="font-size:11px;font-weight:800;color:#b45309;margin-bottom:4px;">${fc}</div>
            <div style="width:96px;height:106px;margin:0 auto;overflow:hidden;border-radius:10px;border:2px solid #d97706;background:radial-gradient(circle,#fff7d6,#f5d08a);">
              <img src="${avSrc}" style="height:106px;width:auto;display:block;" alt="Avatar">
            </div>
          </div>
          <div style="font-size:11px;font-weight:900;color:#7c2d12;">👥 Jogadores no Salão (Online)</div>
          <div class="ddt-online-list">
            <div class="ddt-online-row" style="background:#fde68a;"><b>${lvl} ${nick} (Você)</b><span>${fc}</span></div>
            ${ONLINE_PLAYERS.map(p => `<div class="ddt-online-row"><span>Nv.${p.lv} ${p.name}</span><span>FC ${p.fc}</span></div>`).join('')}
          </div>
        </div>
      </div>`;

    const enterRoom104 = () => {
      window._bypassClassicLobby = true;
      document.querySelector('[data-open="arena"]')?.click();
    };
    body.querySelectorAll('[data-enter-room]').forEach(tr => tr.addEventListener('click', enterRoom104));
    document.getElementById('cl-quick')?.addEventListener('click', enterRoom104);
    document.getElementById('cl-create')?.addEventListener('click', enterRoom104);
    document.getElementById('cl-pve')?.addEventListener('click', () => {
      document.querySelector('[data-open="expedition"]')?.click();
    });
  }
})();
