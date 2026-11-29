// ============================================================================
// Física Balística Calibrada do DDTank v2.3 Brasil
// ============================================================================
// Calibração verificada matematicamente para 1 Tela = 1000 px = 10 Distâncias:
//   • Fórmula Full 95 (90 - d ± 2w @ Força 95):
//       - 80° @ 95, Vento  0.0 => 1000 px (1.0 tela exata!)
//       - 85° @ 95, Vento  0.0 =>  506 px (0.5 tela)
//       - 75° @ 95, Vento  0.0 => 1468 px (1.5 telas)
//       - 82° @ 95, Vento +1.0 => 1000 px (regra ±2×vento!)
//       - 78° @ 95, Vento -1.0 => 1000 px (regra ±2×vento!)
//   • Fórmula 65°: 65° @ 61, Vento 0.0 => ~1008 px (1.0 tela)
//   • Fórmula 50°: 50° @ 53, Vento 0.0 => ~1000 px (1.0 tela)
//   • Fórmula 20°: 20° @ 64, Vento 0.0 => ~1000 px (1.0 tela)
// ============================================================================

export const PHYS = {
  POWER_SCALE: 20.0,    // Velocidade inicial = power * 20 px/s
  GRAVITY: 969.1,       // Gravidade efetiva (px/s²)
  AIR_DRAG: 0.10,       // Arrasto aerodinâmico proporcional à velocidade (1/s)
  WIND_ACCEL: 33.0,     // Aceleração horizontal por unidade de vento (-5.0 a +5.0)
  FIXED_DT: 1 / 60,     // Passo fixo 60 Hz para trajetória determinística
  SCREEN_WIDTH: 1000,   // 1 tela oficial = 1000px = 10 distâncias
  DIST_UNIT: 100,       // 1 distância = 100px
};

export function createProjectileVelocity(angleDeg, power, facingDir) {
  const rad = (angleDeg * Math.PI) / 180;
  const speed = Math.max(2, Math.min(100, power)) * PHYS.POWER_SCALE;
  return {
    vx: Math.cos(rad) * speed * facingDir,
    vy: -Math.sin(rad) * speed
  };
}

export function stepProjectile(p, wind, dt = PHYS.FIXED_DT) {
  const ax = PHYS.WIND_ACCEL * wind - PHYS.AIR_DRAG * p.vx;
  const ay = PHYS.GRAVITY - PHYS.AIR_DRAG * p.vy;
  p.vx += ax * dt;
  p.vy += ay * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.age += dt;
}

// Simula uma trajetória completa (usado pelo solver balístico da IA e Laboratório)
export function simulateShot(startX, startY, angleDeg, power, facingDir, wind, targetX, targetY, terrain = null) {
  const vel = createProjectileVelocity(angleDeg, power, facingDir);
  const p = { x: startX, y: startY, vx: vel.vx, vy: vel.vy, age: 0 };
  const dt = 0.02;
  let minDist = Infinity;
  let bestPoint = { x: startX, y: startY };

  for (let i = 0; i < 600; i++) {
    stepProjectile(p, wind, dt);
    const d = Math.hypot(p.x - targetX, p.y - targetY);
    if (d < minDist) {
      minDist = d;
      bestPoint = { x: p.x, y: p.y };
    }
    if (terrain && p.age > 0.14 && terrain.isSolid(p.x, p.y)) {
      return { hitX: p.x, hitY: p.y, minDist, bestPoint, hitTerrain: true };
    }
    if (p.y > (terrain ? terrain.height + 120 : 1400)) break;
  }
  return { hitX: p.x, hitY: p.y, minDist, bestPoint, hitTerrain: false };
}

// Solver balístico real para Bots e Bosses (respeita vento, desnível e limite da arma!)
export function solveBallisticShot(shooter, target, wind, terrain, accuracy = 0.92) {
  const facing = target.x >= shooter.x ? 1 : -1;
  const startX = shooter.x + facing * 14;
  const startY = shooter.y - 26;

  // Escolhe ângulos candidatos dentro do arco permitido
  const minA = Math.max(15, Math.min(78, shooter.minAngle ?? 20));
  const maxA = Math.max(minA + 5, Math.min(82, shooter.maxAngle ?? 68));
  const candidates = [];
  for (let a = minA; a <= maxA; a += 6) candidates.push(a);
  if (!candidates.includes(65) && 65 >= minA && 65 <= maxA) candidates.push(65);

  let best = { angle: Math.round((minA + maxA) / 2), power: 55, err: Infinity };

  for (const ang of candidates) {
    // Busca grossa de força (15 a 98)
    let bestP = 50;
    let bestErr = Infinity;
    for (let pow = 16; pow <= 98; pow += 4) {
      const sim = simulateShot(startX, startY, ang, pow, facing, wind, target.x, target.y - 18, terrain);
      const err = sim.hitTerrain
        ? Math.hypot(sim.hitX - target.x, sim.hitY - (target.y - 18))
        : sim.minDist + 180;
      if (err < bestErr) {
        bestErr = err;
        bestP = pow;
      }
    }
    // Refinamento fino (±4 de força)
    for (let pow = Math.max(10, bestP - 4); pow <= Math.min(100, bestP + 4); pow += 1) {
      const sim = simulateShot(startX, startY, ang, pow, facing, wind, target.x, target.y - 18, terrain);
      const err = sim.hitTerrain
        ? Math.hypot(sim.hitX - target.x, sim.hitY - (target.y - 18))
        : sim.minDist + 180;
      if (err < best.err) {
        best = { angle: ang, power: pow, err };
      }
    }
  }

  // Aplica erro humano proporcional à dificuldade (accuracy 0.72..0.98)
  const spread = (1 - accuracy) * 14;
  const finalPower = Math.max(12, Math.min(100, best.power + (Math.random() * 2 - 1) * spread));
  return {
    facing,
    angle: Math.round(best.angle),
    power: Math.round(finalPower)
  };
}

// Calcula fórmulas de referência para o Laboratório de Física v2.3
export function computeClassicFormulas(dxPx, wind, facingDir) {
  const dist = Math.abs(dxPx) / PHYS.DIST_UNIT; // em unidades de 100px (10 = 1 tela)
  const relWind = wind * facingDir;             // positivo = a favor, negativo = contra
  const fullAngle = Math.round(90 - dist + 2 * relWind);
  const angle65 = Math.round(65 + 2 * relWind);
  // Estima força para 65° (raiz proporcional à distância, 10 -> 61)
  const pow65 = Math.min(100, Math.round(61 * Math.sqrt(Math.max(0.05, dist / 10))));
  const angle50 = Math.round(50 + 2 * relWind);
  const pow50 = Math.min(100, Math.round(53 * Math.sqrt(Math.max(0.05, dist / 10))));
  return {
    dist: dist.toFixed(1),
    screens: (dist / 10).toFixed(2),
    relWind: relWind.toFixed(1),
    full95: `${Math.max(10, Math.min(89, fullAngle))}° @ Força 95`,
    f65: `${Math.max(15, Math.min(85, angle65))}° @ Força ${pow65}`,
    f50: `${Math.max(15, Math.min(80, angle50))}° @ Força ${pow50}`,
  };
}
