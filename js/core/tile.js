// ============================================================================
// Tile — formato binário original do DDTank v2.3 (fore.map, dead.map, *.bomb)
// int32 LE largura, int32 LE altura, depois (largura>>3)+1 bytes por linha.
// Pixel (x,y) = bit (7 - (x & 7)) do byte (y*bw + (x>>3)); 1 = sólido.
// Módulo puro (sem DOM): usado pelo jogo e pelos testes em Node.
// ============================================================================

export class Tile {
  constructor(width, height, data) {
    this.width = width;
    this.height = height;
    this.bw = (width >> 3) + 1;
    this.data = data; // Uint8Array(bw * height)
  }

  static parse(buffer) {
    const dv = new DataView(buffer);
    const w = dv.getInt32(0, true);
    const h = dv.getInt32(4, true);
    const bw = (w >> 3) + 1;
    if (w <= 0 || h <= 0 || buffer.byteLength !== 8 + bw * h) {
      throw new Error('Tile inválido: ' + w + 'x' + h + ' / ' + buffer.byteLength + ' bytes');
    }
    return new Tile(w, h, new Uint8Array(buffer, 8, bw * h));
  }

  get(x, y) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return 0;
    return (this.data[y * this.bw + (x >> 3)] >> (7 - (x & 7))) & 1;
  }

  // Máscara expandida (1 byte por pixel, 1 = sólido), tamanho width*height
  toMask(outW = this.width, outH = this.height) {
    const mask = new Uint8Array(outW * outH);
    const rows = Math.min(outH, this.height);
    const cols = Math.min(outW, this.width);
    for (let y = 0; y < rows; y++) {
      const rowBase = y * this.bw;
      const outBase = y * outW;
      for (let x = 0; x < cols; x++) {
        mask[outBase + x] = (this.data[rowBase + (x >> 3)] >> (7 - (x & 7))) & 1;
      }
    }
    return mask;
  }

  // Escava: remove deste tile os pixels sólidos de `surface` centrado em (cx, cy).
  // Origem = (cx - Width/2, cy - Height/2) com divisão inteira, como no servidor.
  dig(cx, cy, surface) {
    const x1 = Math.round(cx) - (surface.width >> 1);
    const y1 = Math.round(cy) - (surface.height >> 1);
    for (let sy = 0; sy < surface.height; sy++) {
      const ty = y1 + sy;
      if (ty < 0 || ty >= this.height) continue;
      for (let sx = 0; sx < surface.width; sx++) {
        if (!((surface.data[sy * surface.bw + (sx >> 3)] >> (7 - (sx & 7))) & 1)) continue;
        const tx = x1 + sx;
        if (tx < 0 || tx >= this.width) continue;
        this.data[ty * this.bw + (tx >> 3)] &= ~(1 << (7 - (tx & 7)));
      }
    }
    return { x: x1, y: y1 };
  }
}
