// ============================================================================
// Terreno Destrutível Pixel-a-Pixel (fore.webp / fore.png + Máscara O(1))
// ============================================================================

export class DestructibleTerrain {
  constructor() {
    this.width = 1600;
    this.height = 800;
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    this.solidMask = null; // Uint8Array (1 = sólido, 0 = vazio)
    this.dirtyMinimap = true;
  }

  initFromImage(foreImg) {
    if (foreImg && foreImg.naturalWidth > 0) {
      // Preserva proporção oficial; garante largura jogável entre 1400 e 2100 px
      let w = foreImg.naturalWidth;
      let h = foreImg.naturalHeight;
      if (w < 1350) {
        const scale = 1500 / w;
        w = Math.round(w * scale);
        h = Math.round(h * scale);
      } else if (w > 2200) {
        const scale = 2000 / w;
        w = Math.round(w * scale);
        h = Math.round(h * scale);
      }
      if (h < 680) h = 720;
      this.width = w;
      this.height = h;
      this.canvas.width = w;
      this.canvas.height = h;
      this.ctx.clearRect(0, 0, w, h);
      // Alinha o terreno na parte inferior do mapa caso a altura tenha sido expandida
      const offsetY = Math.max(0, h - Math.round((foreImg.naturalHeight / foreImg.naturalWidth) * w));
      const drawH = h - offsetY;
      this.ctx.drawImage(foreImg, 0, offsetY, w, drawH);
      this.rebuildMask();
    } else {
      this.buildFallbackTerrain();
    }
    this.dirtyMinimap = true;
  }

  buildFallbackTerrain() {
    this.width = 1600;
    this.height = 760;
    this.canvas.width = this.width;
    this.canvas.height = this.height;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Terreno clássico em ilhas caso fore falhe
    ctx.beginPath();
    ctx.moveTo(80, 760);
    for (let x = 80; x <= 1520; x += 20) {
      const y = 485 + Math.sin(x * 0.006) * 48 + Math.cos(x * 0.015) * 22;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(1520, 760);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, 420, 0, 760);
    grad.addColorStop(0, '#4d7c0f');
    grad.addColorStop(0.12, '#3f6212');
    grad.addColorStop(0.18, '#78350f');
    grad.addColorStop(1, '#291509');
    ctx.fillStyle = grad;
    ctx.fill();

    this.rebuildMask();
  }

  rebuildMask() {
    const imgData = this.ctx.getImageData(0, 0, this.width, this.height).data;
    this.solidMask = new Uint8Array(this.width * this.height);
    for (let i = 0, p = 3; i < this.solidMask.length; i++, p += 4) {
      this.solidMask[i] = imgData[p] > 42 ? 1 : 0;
    }
  }

  isSolid(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) return false;
    return this.solidMask[iy * this.width + ix] === 1;
  }

  // Encontra o chão a partir de uma coordenada Y (para spawn ou queda)
  findGroundY(x, startY = 40) {
    const ix = Math.max(0, Math.min(this.width - 1, Math.floor(x)));
    const sy = Math.max(0, Math.floor(startY));
    for (let y = sy; y < this.height; y++) {
      if (this.solidMask[y * this.width + ix] === 1) {
        return y;
      }
    }
    return null;
  }

  // Escava cratera elíptica clássica do DDTank + borda chamuscada
  carveCrater(cx, cy, radius) {
    const rx = Math.max(12, Math.round(radius));
    const ry = Math.max(10, Math.round(radius * 0.84));
    const ctx = this.ctx;

    // 1. Borda escurecida/chamuscada no terreno remanescente
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + 5, ry + 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20, 10, 4, 0.55)';
    ctx.fill();
    ctx.restore();

    // 2. Remove pixels da cratera
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3. Atualiza solidMask localmente (super rápido!)
    const x0 = Math.max(0, Math.floor(cx - rx - 1));
    const x1 = Math.min(this.width - 1, Math.ceil(cx + rx + 1));
    const y0 = Math.max(0, Math.floor(cy - ry - 1));
    const y1 = Math.min(this.height - 1, Math.ceil(cy + ry + 1));
    const invRx2 = 1 / (rx * rx);
    const invRy2 = 1 / (ry * ry);

    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const dyTerm = dy * dy * invRy2;
      const row = y * this.width;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx * invRx2 + dyTerm <= 1.0) {
          this.solidMask[row + x] = 0;
        }
      }
    }
    this.dirtyMinimap = true;
  }

  // Calcula inclinação real do terreno em graus sob os pés do personagem
  // Positivo = terreno subindo na direção em que o personagem olha
  getSlopeDeg(x, footY, facing) {
    const sampleDx = 12;
    const findNear = (sx) => {
      const ix = Math.max(0, Math.min(this.width - 1, Math.floor(sx)));
      const top = Math.max(0, Math.floor(footY - 22));
      const bot = Math.min(this.height - 1, Math.floor(footY + 22));
      for (let y = top; y <= bot; y++) {
        if (this.solidMask[y * this.width + ix] === 1) return y;
      }
      return footY;
    };
    const yBack = findNear(x - facing * sampleDx);
    const yFront = findNear(x + facing * sampleDx);
    // No canvas Y cresce para baixo; se yFront < yBack, o terreno está subindo!
    const rad = Math.atan2(yBack - yFront, sampleDx * 2);
    const deg = (rad * 180) / Math.PI;
    return Math.max(-32, Math.min(32, Math.round(deg)));
  }

  // Encontra pontos seguros de spawn separados para Time Azul (esq) e Time Vermelho (dir)
  findSpawnX(minRatio, maxRatio) {
    const startX = Math.floor(this.width * minRatio);
    const endX = Math.floor(this.width * maxRatio);
    for (let tries = 0; tries < 60; tries++) {
      const x = startX + Math.floor(Math.random() * Math.max(10, endX - startX));
      const y = this.findGroundY(x, 40);
      if (y !== null && y > 90 && y < this.height - 55) {
        // Verifica se há chão firme 16px para esquerda e direita (não nascer na beirada)
        const yl = this.findGroundY(x - 16, Math.max(0, y - 40));
        const yr = this.findGroundY(x + 16, Math.max(0, y - 40));
        if (yl !== null && yr !== null && Math.abs(yl - y) < 35 && Math.abs(yr - y) < 35) {
          return { x, y };
        }
      }
    }
    // Varredura determinística de fallback
    for (let x = startX; x <= endX; x += 12) {
      const y = this.findGroundY(x, 20);
      if (y !== null && y < this.height - 30) return { x, y };
    }
    return { x: Math.floor((startX + endX) / 2), y: Math.floor(this.height * 0.45) };
  }
}
