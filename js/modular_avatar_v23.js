/* ==========================================================================
   DDTANK v2.3 BRASIL — ENGINE DE AVATAR MODULAR POR CAMADAS (equip/m & equip/f)
   Usa 100% os arquivos originais ja hospedados no repositorio em assets/full_pack/
   - 541 pecas verificadas (cloth, face, hair 1/A & 1/B, head, glass, eff)
   - Composicao em 3 frames (idle, piscar, impacto/carga) em Z-order oficial
   - Vestiario completo dentro da Mochila + Salao de Casamento (church/)
   ========================================================================== */
(function initModularAvatarV23() {
  const EQUIP_CATALOG = {"m": {"cloth": ["cloth1", "cloth2", "cloth3", "cloth4", "cloth5", "cloth6", "cloth7", "cloth8", "cloth9", "cloth10", "cloth11", "cloth12", "cloth13", "cloth14", "cloth15", "cloth16", "cloth17", "cloth18", "cloth19", "cloth20", "cloth21", "cloth22", "cloth23", "cloth24", "cloth25", "cloth26", "cloth27", "cloth28", "cloth29", "cloth30", "cloth31", "cloth32", "cloth33", "cloth34", "cloth35", "cloth36", "cloth37", "cloth38", "cloth39", "cloth40", "cloth41", "cloth42", "cloth43", "cloth44", "cloth45", "cloth46", "cloth47", "cloth48", "cloth49", "cloth50", "cloth51", "cloth52", "cloth53", "cloth54", "cloth55", "default"], "face": ["default", "face1", "face2", "face3", "face4", "face5", "face6", "face7", "face8", "face9", "face10", "face11", "face12", "face13", "face14", "face15", "face16", "face17", "face18", "face19", "face20", "face21", "face22", "face23", "face24", "face25", "face26"], "head": ["default", "head1", "head2", "head3", "head4", "head5", "head6", "head7", "head8", "head9", "head10", "head11", "head12", "head13", "head14", "head15", "head16", "head17", "head18", "head19", "head20", "head21", "head22", "head23", "head24", "head25", "head26", "head27", "head28", "head29", "head30", "head31", "head32", "head33", "head34", "head35", "head36", "head37", "head38", "head40", "head41", "head42", "head43", "head48", "head49", "head50", "head51", "head52", "head53", "head54", "head57", "head58", "head59", "head60", "head61", "head62", "head63", "head64", "head65", "head66", "head67", "head68", "head69", "head70", "head71", "head73", "head74", "head75"], "glass": ["default", "glass1", "glass2", "glass3", "glass4", "glass5", "glass6", "glass7", "glass8", "glass9", "glass10", "glass11", "glass12", "glass13", "glass14", "glass15", "glass16", "glass17", "glass18", "glass19", "glass20", "glass21", "glass22", "glass23", "glass24", "glass25", "glass26", "glass27", "glass28", "glass29"], "eff": ["default", "eff1", "eff2", "eff3", "eff4", "eff5", "eff6", "eff7", "eff8", "eff9", "eff10", "eff11", "eff12", "eff13", "eff14", "eff15", "eff16", "eff17", "eff18", "eff19", "eff20", "eff21", "eff22", "eff23", "eff24", "eff25", "eff26", "eff27", "eff28", "eff29", "eff30", "eff31"], "hair": ["default", "hair1", "hair2", "hair3", "hair4", "hair5", "hair6", "hair7", "hair8", "hair9", "hair10", "hair11", "hair12", "hair13", "hair14", "hair15", "hair16", "hair17", "hair18", "hair19", "hair20", "hair21", "hair22", "hair23", "hair24", "hair25", "hair26", "hair27", "hair28", "hair29", "hair30", "hair31", "hair32", "hair33", "hair34", "hair35", "hair36", "hair37", "hair38", "hair39", "hair40", "hair41", "hair42", "hair43", "hair44", "hair45", "hair46", "hair47", "hair48", "hair49", "hair50", "hair51", "hair52", "hair53", "hair54", "hair55"]}, "f": {"cloth": ["cloth1", "cloth2", "cloth3", "cloth4", "cloth5", "cloth6", "cloth7", "cloth8", "cloth9", "cloth10", "cloth11", "cloth12", "cloth13", "cloth14", "cloth15", "cloth16", "cloth17", "cloth18", "cloth19", "cloth20", "cloth21", "cloth22", "cloth23", "cloth24", "cloth25", "cloth26", "cloth27", "cloth28", "cloth29", "cloth30", "cloth31", "cloth32", "cloth33", "cloth34", "cloth35", "cloth36", "cloth37", "cloth38", "cloth39", "cloth40", "cloth41", "cloth42", "cloth43", "cloth44", "cloth45", "cloth46", "cloth47", "cloth48", "cloth49", "cloth50", "cloth51", "cloth52", "cloth53", "cloth54", "default"], "face": ["default", "face1", "face2", "face3", "face4", "face5", "face6", "face7", "face8", "face9", "face10", "face11", "face12", "face13", "face14", "face15", "face16", "face17", "face18", "face19", "face20", "face21", "face22", "face23", "face24", "face25", "face26"], "head": ["default", "head1", "head2", "head3", "head4", "head5", "head6", "head7", "head8", "head9", "head10", "head11", "head12", "head13", "head14", "head15", "head16", "head17", "head18", "head19", "head20", "head21", "head22", "head23", "head24", "head25", "head26", "head27", "head28", "head29", "head30", "head31", "head32", "head33", "head34", "head35", "head36", "head37", "head38", "head39", "head40", "head41", "head42", "head43", "head44", "head45", "head46", "head47", "head48", "head49", "head50", "head51", "head52", "head53", "head54", "head55", "head56", "head58", "head59", "head60", "head61", "head62", "head63", "head64", "head65", "head66", "head67", "head68", "head69", "head70", "head71", "head72", "head73", "head74", "head75"], "glass": ["default", "glass1", "glass2", "glass3", "glass4", "glass5", "glass6", "glass7", "glass8", "glass9", "glass10", "glass11", "glass12", "glass13", "glass14", "glass15", "glass16", "glass17", "glass18", "glass19", "glass20", "glass21", "glass22", "glass23", "glass24", "glass25", "glass26", "glass27", "glass28", "glass29"], "eff": ["default", "eff1", "eff2", "eff3", "eff4", "eff5", "eff6", "eff7", "eff8", "eff9", "eff10", "eff11", "eff12", "eff13", "eff14", "eff15", "eff16", "eff17", "eff18", "eff19", "eff20", "eff21", "eff22", "eff23", "eff24", "eff25", "eff26", "eff27", "eff28", "eff29", "eff30", "eff31"], "hair": ["default", "hair1", "hair7", "hair8", "hair9", "hair10", "hair11", "hair12", "hair13", "hair14", "hair15", "hair16", "hair17", "hair18", "hair19", "hair20", "hair21", "hair22", "hair23", "hair24", "hair25", "hair26", "hair27", "hair28", "hair29", "hair30", "hair31", "hair32", "hair33", "hair34", "hair35", "hair36", "hair37", "hair38", "hair39", "hair40", "hair41", "hair42", "hair43", "hair44", "hair45", "hair46", "hair47", "hair48", "hair49", "hair50", "hair51", "hair52", "hair53", "hair54", "hair55", "hair56", "hair57"]}};

  const CAT_LABELS = {
    head: '🎩 Chapéu',
    hair: '💇 Cabelo',
    face: '😊 Rosto',
    cloth: '👕 Roupa',
    glass: '🕶 Óculos',
    eff: '✨ Efeito'
  };
  const OPTIONAL_CATS = new Set(['head', 'glass', 'eff']);

  const imgCache = new Map();
  function getLayerImg(url, onReady) {
    if (!url) return null;
    let rec = imgCache.get(url);
    if (rec) {
      if (rec.loaded && onReady) onReady(rec.img);
      else if (!rec.failed && onReady) rec.cbs.push(onReady);
      return rec.loaded ? rec.img : null;
    }
    const img = new Image();
    rec = { img, loaded: false, failed: false, cbs: onReady ? [onReady] : [] };
    imgCache.set(url, rec);
    img.onload = () => {
      rec.loaded = true;
      const list = rec.cbs.splice(0);
      list.forEach(fn => { try { fn(img); } catch(_) {} });
    };
    img.onerror = () => { rec.failed = true; rec.cbs.length = 0; };
    img.src = url;
    return null;
  }

  function defaultLook(gender) {
    const g = gender === 'f' ? 'f' : 'm';
    const c = EQUIP_CATALOG[g];
    return {
      gender: g,
      cloth: c.cloth.includes('cloth5') ? 'cloth5' : (c.cloth[0] || 'default'),
      face: c.face.includes('face2') ? 'face2' : (c.face[0] || 'default'),
      hair: c.hair.includes('hair1') ? 'hair1' : (c.hair[0] || 'default'),
      head: c.head.includes('head1') ? 'head1' : 'none',
      glass: 'none',
      eff: 'none'
    };
  }

  function ensureModularLook(state) {
    if (!state.look) state.look = { avatarId: 'avatar_3' };
    if (!state.look.modular) {
      state.look.modular = defaultLook(state.look.gender || 'm');
    }
    return state.look.modular;
  }

  function getLayerUrl(look, cat, variant) {
    if (!look) return null;
    const g = look.gender === 'f' ? 'f' : 'm';
    const id = look[cat];
    if (!id || id === 'none') return null;
    if (cat === 'hair') {
      const hasHat = look.head && look.head !== 'none' && look.head !== 'default';
      const sub = variant || (hasHat ? 'B' : 'A');
      return `assets/full_pack/equip/${g}/hair/${id}/1/${sub}/show.png`;
    }
    return `assets/full_pack/equip/${g}/${cat}/${id}/1/show.png`;
  }

  function getIconUrl(g, cat, id) {
    if (!id || id === 'none') return null;
    const gen = g === 'f' ? 'f' : 'm';
    return `assets/full_pack/equip/${gen}/${cat}/${id}/icon_1.png`;
  }

  // Draws authentic DDTank v2.3 multi-layer 3-frame character
  // Returns true if at least cloth or face was drawn from modular layers
  function drawModular(ctx, look, dx, dy, dw, dh, frameIdx, facing, fallbackImg, onLoadCb) {
    const fr = Math.max(0, Math.min(2, frameIdx || 0));
    const order = ['cloth', 'face', 'eff', 'hair', 'head', 'glass'];
    const imgs = [];
    let anyLoaded = false;
    for (const cat of order) {
      const url = getLayerUrl(look, cat);
      if (!url) continue;
      const im = getLayerImg(url, onLoadCb);
      if (im && im.naturalWidth > 0) {
        imgs.push(im);
        anyLoaded = true;
      }
    }

    ctx.save();
    if (facing && facing < 0) {
      ctx.translate(dx + dw / 2, dy + dh / 2);
      ctx.scale(-1, 1);
      ctx.translate(-(dx + dw / 2), -(dy + dh / 2));
    }

    if (anyLoaded) {
      for (const im of imgs) {
        const fw = im.naturalWidth / 3;
        const fh = im.naturalHeight;
        if (fw > 0 && fh > 0) {
          ctx.drawImage(im, fr * fw, 0, fw, fh, dx, dy, dw, dh);
        }
      }
      ctx.restore();
      return true;
    }

    // Graceful fallback while PNG layers are still streaming over network
    if (fallbackImg && fallbackImg.complete && fallbackImg.naturalWidth > 0) {
      const fw = fallbackImg.naturalWidth / 3;
      const fh = fallbackImg.naturalHeight;
      ctx.drawImage(fallbackImg, fr * fw, 0, fw, fh, dx, dy, dw, dh);
    }
    ctx.restore();
    return false;
  }

  // Preset bots with distinct real modular outfits
  const BOT_LOOKS = [
    { gender: 'm', cloth: 'cloth12', face: 'face5', hair: 'hair4', head: 'head6', glass: 'glass3', eff: 'none' },
    { gender: 'f', cloth: 'cloth14', face: 'face7', hair: 'hair8', head: 'head10', glass: 'none', eff: 'eff4' },
    { gender: 'm', cloth: 'cloth20', face: 'face10', hair: 'hair12', head: 'head15', glass: 'glass8', eff: 'none' }
  ];
  function getBotLook(idx) {
    return BOT_LOOKS[Math.abs(idx || 0) % BOT_LOOKS.length];
  }

  // Render Wardrobe Tab inside Mochila
  function renderWardrobeHtml(look, activeCat) {
    const g = look.gender === 'f' ? 'f' : 'm';
    const cat = activeCat || 'head';
    const items = (EQUIP_CATALOG[g] && EQUIP_CATALOG[g][cat]) ? EQUIP_CATALOG[g][cat] : [];
    const curVal = look[cat] || 'none';

    const catBtns = Object.entries(CAT_LABELS).map(([k, lbl]) => `
      <button class="${cat === k ? 'btn-primary' : 'ddt-sm-btn'}" data-wcat="${k}" style="font-size:11px;padding:4px 7px;">${lbl}</button>
    `).join('');

    const noneCell = OPTIONAL_CATS.has(cat) ? `
      <div class="wardrobe-cell ${curVal === 'none' ? 'sel' : ''}" data-witem="none" title="Remover ${CAT_LABELS[cat]}">
        <span style="font-size:16px;">🚫</span>
        <span class="w-lbl">Nenhum</span>
      </div>` : '';

    const itemCells = items.map((id, i) => `
      <div class="wardrobe-cell ${curVal === id ? 'sel' : ''}" data-witem="${id}" title="${id}">
        <img src="${getIconUrl(g, cat, id)}" alt="${id}" loading="lazy" onerror="this.style.opacity=0.25">
        <span class="w-lbl">#${i + 1}</span>
      </div>
    `).join('');

    return `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:6px;">
        <div style="display:flex;gap:4px;">
          <button class="${g === 'm' ? 'btn-primary' : 'ddt-sm-btn'}" data-wgender="m" style="font-size:11.5px;padding:4px 9px;">♂ Masculino</button>
          <button class="${g === 'f' ? 'btn-primary' : 'ddt-sm-btn'}" data-wgender="f" style="font-size:11.5px;padding:4px 9px;">♀ Feminino</button>
        </div>
        <button class="ddt-sm-btn" id="btn-wardrobe-random" style="font-size:11px;padding:4px 8px;">🎲 Aleatório</button>
      </div>
      <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:7px;">${catBtns}</div>
      <div class="wardrobe-grid">${noneCell}${itemCells}</div>
      <div style="font-size:10.5px;color:#fde68a;margin-top:5px;">✨ Camadas originais de <b>assets/full_pack/equip/${g}/${cat}/</b> (${items.length} opções reais).</div>
    `;
  }

  // Wedding Hall Renderer (uses real assets/full_pack/church/ wedding outfits!)
  const petals = Array.from({ length: 28 }, () => ({
    x: Math.random() * 520, y: Math.random() * 220,
    vx: (Math.random() - 0.5) * 0.6, vy: 0.6 + Math.random() * 0.9,
    r: 3 + Math.random() * 4, rot: Math.random() * 6.28
  }));
  const fireworks = [];
  function spawnChurchFirework() {
    const cx = 80 + Math.random() * 360, cy = 35 + Math.random() * 85;
    const colors = ['#fde047', '#f472b6', '#38bdf8', '#4ade80', '#fb923c', '#ffffff'];
    const col = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 24; i++) {
      const a = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.15;
      const spd = 1.4 + Math.random() * 2.4;
      fireworks.push({ x: cx, y: cy, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 42 + Math.random() * 18, max: 60, col });
    }
  }

  function startChurchCanvas(canvas, look, nick) {
    if (!canvas) return () => {};
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const groomImg = getLayerImg('assets/full_pack/church/M/cloth/cloth1/wedding_1.png');
    const brideImg = getLayerImg('assets/full_pack/church/F/cloth/cloth1/wedding_1.png');
    let rafId = 0, t = 0, alive = true;

    const tick = () => {
      if (!alive || !document.body.contains(canvas)) return;
      t += 0.03;
      // Warm romantic cathedral backdrop
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#3b0764');
      grad.addColorStop(0.55, '#7e22ce');
      grad.addColorStop(1, '#4c1d95');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Cathedral stained-glass arch
      ctx.save();
      ctx.strokeStyle = 'rgba(253,224,71,0.45)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(W / 2, 128, 92, Math.PI, 0);
      ctx.lineTo(W / 2 + 92, H - 30);
      ctx.lineTo(W / 2 - 92, H - 30);
      ctx.closePath();
      ctx.fillStyle = 'rgba(253,224,71,0.10)';
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Red carpet aisle
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.moveTo(W / 2 - 68, H - 34);
      ctx.lineTo(W / 2 + 68, H - 34);
      ctx.lineTo(W / 2 + 120, H);
      ctx.lineTo(W / 2 - 120, H);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Glowing heart behind couple
      ctx.save();
      ctx.translate(W / 2, 74 + Math.sin(t * 2) * 3);
      ctx.fillStyle = 'rgba(244,114,182,0.35)';
      ctx.beginPath();
      ctx.arc(-14, -6, 18, 0, Math.PI * 2);
      ctx.arc(14, -6, 18, 0, Math.PI * 2);
      ctx.moveTo(-31, 0); ctx.lineTo(0, 32); ctx.lineTo(31, 0);
      ctx.fill();
      ctx.restore();

      // Draw Groom (player modular face/hair + real church wedding outfit) & Bride
      const bob = Math.sin(t * 2.5) * 2;
      const gIm = getLayerImg('assets/full_pack/church/M/cloth/cloth1/wedding_1.png');
      const bIm = getLayerImg('assets/full_pack/church/F/cloth/cloth1/wedding_1.png');

      // Player modular avatar on left + partner on right
      drawModular(ctx, look, W / 2 - 96, 66 + bob, 86, 108, Math.floor(t) % 6 === 0 ? 1 : 0, 1);
      if (gIm && gIm.naturalWidth > 0) {
        const fw = gIm.naturalWidth / 3, fh = gIm.naturalHeight;
        ctx.drawImage(gIm, 0, 0, fw, fh, W / 2 - 96, 66 + bob, 86, 108);
      }
      const partnerLook = look.gender === 'f' ? BOT_LOOKS[0] : BOT_LOOKS[1];
      drawModular(ctx, partnerLook, W / 2 + 10, 66 - bob, 86, 108, Math.floor(t + 2) % 6 === 0 ? 1 : 0, -1);
      if (bIm && bIm.naturalWidth > 0) {
        const fw = bIm.naturalWidth / 3, fh = bIm.naturalHeight;
        ctx.save();
        ctx.translate(W / 2 + 53, 120 - bob);
        ctx.scale(-1, 1);
        ctx.drawImage(bIm, 0, 0, fw, fh, -43, -54, 86, 108);
        ctx.restore();
      }

      // Labels
      ctx.fillStyle = '#fff8dc';
      ctx.font = 'bold 12px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(nick || 'AtiradorBR', W / 2 - 53, H - 12);
      ctx.fillText('💍 Par Oficial', W / 2 + 53, H - 12);

      // Rose petals
      petals.forEach(p => {
        p.x += p.vx + Math.sin(t + p.rot) * 0.4;
        p.y += p.vy;
        if (p.y > H) { p.y = -8; p.x = Math.random() * W; }
        ctx.fillStyle = 'rgba(244,114,182,0.82)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.r, p.r * 0.55, p.rot + t, 0, Math.PI * 2);
        ctx.fill();
      });

      // Fireworks
      for (let i = fireworks.length - 1; i >= 0; i--) {
        const f = fireworks[i];
        f.x += f.vx; f.y += f.vy; f.vy += 0.04; f.life--;
        if (f.life <= 0) { fireworks.splice(i, 1); continue; }
        ctx.globalAlpha = f.life / f.max;
        ctx.fillStyle = f.col;
        ctx.beginPath(); ctx.arc(f.x, f.y, 2.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      rafId = requestAnimationFrame(tick);
    };
    tick();
    return () => { alive = false; cancelAnimationFrame(rafId); };
  }

  window.DDT_AVATAR = {
    EQUIP_CATALOG,
    CAT_LABELS,
    defaultLook,
    ensureModularLook,
    getLayerUrl,
    getIconUrl,
    drawModular,
    getBotLook,
    renderWardrobeHtml,
    startChurchCanvas,
    spawnChurchFirework
  };
})();
