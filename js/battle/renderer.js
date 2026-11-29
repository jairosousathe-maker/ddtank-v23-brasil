// ============================================================================
// Renderizador Canvas 60 FPS (1000x600) + Minimapa + Bússola Clássica v2.3
// ============================================================================
import { PHYS } from '../core/physics.js';

export class BattleRenderer {
  constructor(canvas, minimapCanvas, compassCanvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.miniCanvas = minimapCanvas;
    this.miniCtx = minimapCanvas.getContext('2d');
    this.compCanvas = compassCanvas;
    this.compCtx = compassCanvas.getContext('2d');
    this.miniTerrainBuf = document.createElement('canvas');
    this.miniTerrainBuf.width = minimapCanvas.width;
    this.miniTerrainBuf.height = minimapCanvas.height;
    this.t = 0;
  }

  render(battle, dt) {
    this.t += dt;
    const ctx = this.ctx;
    const W = this.canvas.width;   // 1000
    const H = this.canvas.height;  // 600
    const cam = battle.camera;

    // Tremor de câmera (Screen Shake)
    const shakeX = battle.shake > 0.2 ? (Math.random() * 2 - 1) * battle.shake : 0;
    const shakeY = battle.shake > 0.2 ? (Math.random() * 2 - 1) * battle.shake : 0;
    const cx = Math.round(cam.x + shakeX);
    const cy = Math.round(cam.y + shakeY);

    ctx.clearRect(0, 0, W, H);

    // 1. Fundo do Mapa (map_XXXX.jpg) com paralaxe suave
    const bg = battle.images.bg;
    if (bg && bg.naturalWidth > 0) {
      const parallaxX = battle.terrain.width > W
        ? -(cx / Math.max(1, battle.terrain.width - W)) * 80
        : 0;
      ctx.drawImage(bg, parallaxX, 0, W + 80, H);
    } else {
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#1e3a5f');
      sky.addColorStop(1, '#7dd3fc');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);
    }

    ctx.save();
    ctx.translate(-cx, -cy);

    // 2. Terreno Destrutível Oficial (fore)
    if (battle.terrain.deadCanvas) ctx.drawImage(battle.terrain.deadCanvas, 0, 0);
    ctx.drawImage(battle.terrain.canvas, 0, 0);

    // 3. Régua Visual de Distâncias no Modo Laboratório (100px = 1 distância; 1000px = 1 tela)
    if (battle.mode === 'lab' && battle.actors.length >= 1) {
      this.drawLabRuler(ctx, battle.actors[0], battle.terrain.height);
    }

    // 4. Personagens & Bosses
    for (const actor of battle.actors) {
      this.drawActor(ctx, actor, battle);
    }

    // 5. Projéteis & Rastros
    for (const p of battle.projectiles) {
      this.drawProjectile(ctx, p, battle);
    }

    // 6. Explosões (Spritesheets 6-frames oficiais)
    for (const ex of battle.explosions) {
      this.drawExplosion(ctx, ex, battle);
    }

    // 7. Partículas de terra/faíscas
    for (const pt of battle.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 8. Textos Flutuantes (Dano, CRÍTICO, Cura, Gelo)
    for (const ft of battle.floatingTexts) {
      const alpha = Math.min(1, ft.life / 0.45);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.font = `900 ${ft.size}px "Trebuchet MS", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#000';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore();

    // 9. Minimapa + Bússola
    this.drawMinimap(battle);
    this.drawCompass(battle);
  }

  drawLabRuler(ctx, player, mapH) {
    ctx.save();
    ctx.lineWidth = 1;
    for (let d = -20; d <= 20; d++) {
      if (d === 0) continue;
      const x = player.x + d * PHYS.DIST_UNIT;
      if (x < 0 || x > 3000) continue;
      const isScreen = Math.abs(d) % 10 === 0;
      const isHalf = Math.abs(d) % 5 === 0;
      ctx.strokeStyle = isScreen
        ? 'rgba(74, 222, 128, 0.72)'
        : (isHalf ? 'rgba(250, 204, 21, 0.45)' : 'rgba(255, 255, 255, 0.16)');
      ctx.setLineDash(isScreen ? [] : [4, 4]);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, mapH);
      ctx.stroke();

      if (isHalf) {
        ctx.setLineDash([]);
        ctx.fillStyle = isScreen ? '#4ade80' : '#fde047';
        ctx.font = '900 12px "Trebuchet MS", sans-serif';
        ctx.textAlign = 'center';
        const label = isScreen ? `${Math.abs(d) / 10} TELA (${Math.abs(d)})` : `Dist ${Math.abs(d)}`;
        ctx.fillText(label, x, Math.max(85, player.y - 120));
      }
    }
    ctx.restore();
  }

  drawActor(ctx, a, battle) {
    const isActive = battle.getActiveActor() === a;

    // Morto => Lápide oficial (ic_tomb)
    if (!a.alive) {
      const tomb = battle.images.tomb;
      if (tomb && tomb.naturalWidth > 0 && a.y < battle.terrain.height + 20) {
        ctx.drawImage(tomb, a.x - 20, a.y - 40, 40, 40);
      }
      return;
    }

    // Invisibilidade
    if (a.invisTurns > 0 && a.team !== 'blue' && !battle.debugReveal) {
      return;
    }

    ctx.save();
    ctx.translate(a.x, a.y);
    if (a.invisTurns > 0) ctx.globalAlpha = 0.42;

    // Indicador de Turno Ativo (seta dourada flutuante acima)
    if (isActive) {
      const bob = Math.sin(this.t * 6) * 5;
      ctx.save();
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -a.height - 26 + bob);
      ctx.lineTo(-9, -a.height - 40 + bob);
      ctx.lineTo(9, -a.height - 40 + bob);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Arco de mira no terreno quando é a vez do jogador humano
    if (isActive && a.isHuman && battle.phase === 'aim') {
      this.drawAimGuide(ctx, a);
    }

    // Inclinação pelo terreno
    const slopeRad = (-a.slope * a.facing * Math.PI) / 180;
    ctx.save();
    ctx.rotate(slopeRad * 0.55);

    // Aura +10 / +12 oficial
    if (a.auraKey && battle.images[a.auraKey]) {
      const auraImg = battle.images[a.auraKey];
      ctx.save();
      ctx.translate(0, -a.height * 0.5);
      ctx.rotate(this.t * 1.1);
      ctx.globalAlpha = 0.78;
      ctx.drawImage(auraImg, -46, -46, 92, 92);
      ctx.restore();
    }

    // Sprite do Boss (animado 4 frames) ou Personagem (avatar_1..8)
    const img = battle.images[a.spriteKey];
    ctx.save();
    ctx.scale(a.facing, 1);

    if (img && img.naturalWidth > 0) {
      if (a.isBoss && a.frames > 1) {
        const fw = Math.floor(img.naturalWidth / a.frames);
        const fh = img.naturalHeight;
        const frameIdx = Math.floor(this.t * 5.5) % a.frames;
        const drawH = a.height;
        const drawW = Math.round((fw / Math.max(1, fh)) * drawH);
        ctx.drawImage(img, frameIdx * fw, 0, fw, fh, -drawW / 2, -drawH, drawW, drawH);
      } else {
        const drawH = a.height;
        const drawW = Math.round((img.naturalWidth / Math.max(1, img.naturalHeight)) * drawH);
        ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
      }
    } else {
      // Fallback vetorial limpo
      ctx.fillStyle = a.team === 'blue' ? '#2563eb' : '#dc2626';
      ctx.beginPath();
      ctx.arc(0, -24, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Arma equipada na mão (rotacionada conforme o ângulo atual)
    if (!a.isBoss && a.weaponSpriteKey && battle.images[a.weaponSpriteKey]) {
      const wImg = battle.images[a.weaponSpriteKey];
      ctx.save();
      ctx.translate(8, -24);
      const aimRad = -(a.angle * Math.PI) / 180;
      ctx.rotate(aimRad * 0.45);
      ctx.drawImage(wImg, -8, -18, 36, 36);
      ctx.restore();
    }

    ctx.restore(); // scale facing
    ctx.restore(); // slope rotate

    // Bloco de Gelo (quando congelado)
    if (a.frozenTurns > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(125, 211, 252, 0.46)';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-28, -a.height - 4, 56, a.height + 8, 8);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Barra de HP + Nome (estilo clássico abaixo dos pés)
    const hpW = a.isBoss ? 78 : 54;
    const hpPct = Math.max(0, Math.min(1, a.hp / a.maxHp));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.fillRect(-hpW / 2 - 1, 5, hpW + 2, 8);
    ctx.fillStyle = a.team === 'blue' ? '#22c55e' : '#ef4444';
    ctx.fillRect(-hpW / 2, 6, Math.round(hpW * hpPct), 6);

    ctx.font = '900 11px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#000';
    ctx.strokeText(a.name, 0, 24);
    ctx.fillStyle = a.team === 'blue' ? '#93c5fd' : '#fca5a5';
    ctx.fillText(a.name, 0, 24);

    // Emote GIF flutuando em balão
    if (a.emoteImg && a.emoteTimer > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-24, -a.height - 62, 48, 46, 10);
      ctx.fill();
      ctx.stroke();
      ctx.drawImage(a.emoteImg, -18, -a.height - 57, 36, 36);
      ctx.restore();
    }

    ctx.restore();
  }

  drawAimGuide(ctx, a) {
    const effMin = a.getEffectiveMinAngle();
    const effMax = a.getEffectiveMaxAngle();
    const r = 46;
    ctx.save();
    ctx.translate(0, -24);

    // Setor verde dos limites reais da arma inclinados pelo solo
    const a1 = a.facing === 1 ? -effMax * Math.PI / 180 : Math.PI + effMin * Math.PI / 180;
    const a2 = a.facing === 1 ? -effMin * Math.PI / 180 : Math.PI + effMax * Math.PI / 180;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, r, a1, a2, false);
    ctx.closePath();
    ctx.fillStyle = 'rgba(74, 222, 128, 0.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Linha curta da mira atual
    const rad = (a.angle * Math.PI) / 180;
    const lx = Math.cos(rad) * 66 * a.facing;
    const ly = -Math.sin(rad) * 66;
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(lx, ly);
    ctx.stroke();

    // Leitura rápida do ângulo junto à mira
    ctx.setLineDash([]);
    ctx.font = '900 12px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 3;
    ctx.textAlign = 'center';
    ctx.strokeText(`${a.angle}°`, lx * 1.15, ly * 1.15);
    ctx.fillText(`${a.angle}°`, lx * 1.15, ly * 1.15);
    ctx.restore();
  }

  drawProjectile(ctx, p, battle) {
    // Rastro
    if (p.trail.length > 1) {
      ctx.save();
      for (let i = 1; i < p.trail.length; i++) {
        const alpha = i / p.trail.length;
        ctx.strokeStyle = p.isPow ? '#fde047' : (p.isIce ? '#7dd3fc' : (p.isFly ? '#ffffff' : p.trailColor));
        ctx.globalAlpha = alpha * 0.72;
        ctx.lineWidth = (p.isPow ? 6 : 3.5) * alpha;
        ctx.beginPath();
        ctx.moveTo(p.trail[i - 1].x, p.trail[i - 1].y);
        ctx.lineTo(p.trail[i].x, p.trail[i].y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Corpo do projétil
    ctx.save();
    ctx.translate(p.x, p.y);
    const rot = p.spin ? this.t * 18 : Math.atan2(p.vy, p.vx);
    ctx.rotate(rot);

    if (p.isFly) {
      // Avião de papel clássico
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(-10, -8);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-10, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.isIce) {
      ctx.fillStyle = '#bae6fd';
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      const sprite = p.isPow ? battle.images.proj_pow : battle.images.proj_normal;
      if (sprite && sprite.naturalWidth > 0) {
        const sz = p.isPow ? 38 : 24;
        ctx.drawImage(sprite, -sz / 2, -sz / 2, sz, sz);
      } else {
        ctx.fillStyle = p.isPow ? '#fde047' : p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.isPow ? 11 : 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawExplosion(ctx, ex, battle) {
    const img = battle.images[ex.fxKey] || battle.images.fx_exp_normal;
    const progress = 1 - ex.life / ex.maxLife;
    const sz = ex.radius * 3.1;

    if (img && img.naturalWidth > 0) {
      // Detecta automaticamente spritesheet horizontal (ex: 6 quadros)
      const frames = img.naturalWidth > img.naturalHeight * 2 ? 6 : 1;
      const fw = Math.floor(img.naturalWidth / frames);
      const fh = img.naturalHeight;
      const idx = Math.min(frames - 1, Math.floor(progress * frames));
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - progress * 0.45);
      ctx.drawImage(img, idx * fw, 0, fw, fh, ex.x - sz / 2, ex.y - sz / 2, sz, sz);
      ctx.restore();
    } else {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - progress);
      ctx.fillStyle = ex.isIce ? '#7dd3fc' : '#f97316';
      ctx.beginPath();
      ctx.arc(ex.x, ex.y, ex.radius * (0.6 + progress * 0.8), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawMinimap(battle) {
    const mctx = this.miniCtx;
    const mw = this.miniCanvas.width;
    const mh = this.miniCanvas.height;
    const tw = battle.terrain.width;
    const th = battle.terrain.height;

    if (battle.terrain.dirtyMinimap) {
      const bctx = this.miniTerrainBuf.getContext('2d');
      bctx.clearRect(0, 0, mw, mh);
      if (battle.images.bg && battle.images.bg.naturalWidth > 0) {
        bctx.globalAlpha = 0.45;
        bctx.drawImage(battle.images.bg, 0, 0, mw, mh);
        bctx.globalAlpha = 1;
      } else {
        bctx.fillStyle = '#0f172a';
        bctx.fillRect(0, 0, mw, mh);
      }
      if (battle.terrain.deadCanvas) bctx.drawImage(battle.terrain.deadCanvas, 0, 0, mw, mh);
      bctx.drawImage(battle.terrain.canvas, 0, 0, mw, mh);
      battle.terrain.dirtyMinimap = false;
    }

    mctx.clearRect(0, 0, mw, mh);
    mctx.drawImage(this.miniTerrainBuf, 0, 0);

    const sx = mw / tw;
    const sy = mh / th;

    // Jogadores no minimapa
    for (const a of battle.actors) {
      if (!a.alive) continue;
      if (a.invisTurns > 0 && a.team !== 'blue') continue;
      mctx.fillStyle = a.team === 'blue' ? '#38bdf8' : '#f87171';
      mctx.strokeStyle = '#000';
      mctx.lineWidth = 1.5;
      mctx.beginPath();
      mctx.arc(a.x * sx, (a.y - 14) * sy, a === battle.getActiveActor() ? 4.5 : 3.2, 0, Math.PI * 2);
      mctx.fill();
      mctx.stroke();
    }

    // Projéteis no minimapa
    for (const p of battle.projectiles) {
      mctx.fillStyle = '#fde047';
      mctx.fillRect(p.x * sx - 1.5, p.y * sy - 1.5, 3, 3);
    }

    // Retângulo branco = EXATAMENTE 1 TELA (1000x600 = 10 distâncias!)
    const vx = battle.camera.x * sx;
    const vy = battle.camera.y * sy;
    const vw = 1000 * sx;
    const vh = 600 * sy;
    mctx.strokeStyle = '#ffffff';
    mctx.lineWidth = 1.5;
    mctx.strokeRect(vx, vy, Math.min(mw - vx, vw), Math.min(mh - vy, vh));
  }

  drawCompass(battle) {
    const ctx = this.compCtx;
    const w = this.compCanvas.width;
    const h = this.compCanvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const r = 32;

    ctx.clearRect(0, 0, w, h);

    // Aro metálico clássico
    ctx.beginPath();
    ctx.arc(cx, cy, r + 2, 0, Math.PI * 2);
    ctx.fillStyle = '#180c04';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#c58a24';
    ctx.stroke();

    // Cruz de referência
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r);
    ctx.stroke();

    const p = battle.getHumanActor() || battle.getActiveActor();
    if (!p) return;

    const effMin = p.getEffectiveMinAngle();
    const effMax = p.getEffectiveMaxAngle();
    const facing = p.facing;

    // Setor verde da arma
    const startRad = facing === 1 ? -effMax * Math.PI / 180 : Math.PI + effMin * Math.PI / 180;
    const endRad = facing === 1 ? -effMin * Math.PI / 180 : Math.PI + effMax * Math.PI / 180;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r - 2, startRad, endRad, false);
    ctx.closePath();
    ctx.fillStyle = 'rgba(34, 197, 94, 0.36)';
    ctx.fill();

    // Ponteiro do último ângulo (cinza)
    if (p.lastAngle !== null) {
      const lr = (p.lastAngle * Math.PI) / 180;
      ctx.strokeStyle = 'rgba(251, 113, 133, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(lr) * (r - 5) * facing, cy - Math.sin(lr) * (r - 5));
      ctx.stroke();
    }

    // Ponteiro do ângulo atual (amarelo vivo)
    const ar = (p.angle * Math.PI) / 180;
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(ar) * (r - 3) * facing, cy - Math.sin(ar) * (r - 3));
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}
