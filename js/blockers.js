// 毛絨消消樂 — 盤面機關的圖（鐵籠子、多層糖霜、巧克力、甘草漩渦糖、鬧鐘、硬殼、巧克力壺、保鮮膜、龍龍出口箭頭、傳送門顏色、輸送帶小圖；
// 第131關起：車票、票閘、熱氣球、蜂蜜罐、驚喜蛋、燈籠、烤箱）
// 全部用 canvas 畫（不用額外的圖檔）。每個 paint 函式畫在 S×S 的畫布上（S = 一格的裝置像素），
// renderer.js 畫一次就快取起來；main.js 也拿它們畫目標圖示 / 新機關教學小卡。

const rr = (g, x, y, w, h, r) => {
  r = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
};

// ---------------- 鐵籠子：銀色的框 + 三根直的鐵條 + 底下一個金色小鎖頭（蓋在玩偶上面，玩偶看得到）----------------
export function paintCage(g, S) {
  const m = S * 0.075, w = S - 2 * m, r = S * 0.2;
  const xs = [0.32, 0.5, 0.68].map(k => k * S);
  const y0 = m + S * 0.02, y1 = S - m - S * 0.02;
  g.lineCap = 'round'; g.lineJoin = 'round';
  // 深色的底邊（在深色盤面、淺色玩偶上都看得清楚）
  g.strokeStyle = 'rgba(14,18,40,0.6)';
  g.lineWidth = S * 0.115; rr(g, m, m, w, w, r); g.stroke();
  g.lineWidth = S * 0.085;
  for (const x of xs) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); }
  // 金屬：左上亮、右下暗
  const met = g.createLinearGradient(0, 0, S, S);
  met.addColorStop(0, '#ffffff'); met.addColorStop(0.3, '#dfe6ef'); met.addColorStop(0.62, '#9aa6b8'); met.addColorStop(1, '#5f6a7c');
  g.strokeStyle = met;
  g.lineWidth = S * 0.072; rr(g, m, m, w, w, r); g.stroke();
  g.lineWidth = S * 0.05;
  for (const x of xs) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y1); g.stroke(); }
  // 鐵條上的亮線
  g.strokeStyle = 'rgba(255,255,255,0.85)';
  g.lineWidth = S * 0.016;
  for (const x of xs) { g.beginPath(); g.moveTo(x - S * 0.012, y0 + S * 0.05); g.lineTo(x - S * 0.012, y1 - S * 0.12); g.stroke(); }
  g.beginPath(); g.arc(m + r, m + r, r - S * 0.012, Math.PI * 1.08, Math.PI * 1.45); g.stroke();
  // 鉚釘
  for (const x of xs) for (const y of [m, S - m]) {
    const rv = S * 0.04, rg = g.createRadialGradient(x - rv * 0.3, y - rv * 0.3, rv * 0.1, x, y, rv);
    rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.5, '#c6cfdb'); rg.addColorStop(1, '#58637a');
    g.fillStyle = rg; g.beginPath(); g.arc(x, y, rv, 0, Math.PI * 2); g.fill();
  }
  // 小鎖頭（下緣正中間）
  const lw = S * 0.25, lh = S * 0.19, lx = S / 2 - lw / 2, ly = S - m - lh * 0.55;
  g.lineWidth = S * 0.045; g.strokeStyle = 'rgba(14,18,40,0.6)';
  g.beginPath(); g.arc(S / 2, ly, lw * 0.3, Math.PI, 0); g.stroke();
  g.lineWidth = S * 0.03; g.strokeStyle = '#d9e0ea';
  g.beginPath(); g.arc(S / 2, ly, lw * 0.3, Math.PI, 0); g.stroke();
  const gold = g.createLinearGradient(0, ly, 0, ly + lh);
  gold.addColorStop(0, '#fff1a6'); gold.addColorStop(0.45, '#ffc83a'); gold.addColorStop(1, '#c98410');
  rr(g, lx, ly, lw, lh, S * 0.05);
  g.fillStyle = gold; g.fill();
  g.lineWidth = S * 0.018; g.strokeStyle = '#7a4a06'; g.stroke();
  g.fillStyle = '#5a3405';
  g.beginPath(); g.arc(S / 2, ly + lh * 0.42, S * 0.025, 0, Math.PI * 2); g.fill();
  g.fillRect(S / 2 - S * 0.011, ly + lh * 0.42, S * 0.022, lh * 0.33);
}

// ---------------- 多層糖霜：一層一層疊起來的小蛋糕（1 層香草、2 層 + 草莓、3 層 + 芋頭），上面一層白色奶油和彩色糖珠 ----------------
export const FROST_LAYERS = ['#ffd49a', '#ff9ec6', '#b99cff'];
const FROST_DARK = ['#d79a4c', '#e2659a', '#8565e0'];
export function paintFrost(g, S, hp) {
  hp = Math.max(1, Math.min(3, hp | 0));
  const m = S * 0.05, w = S - 2 * m, top = m + S * 0.16, H = S - m - top;
  // 投影
  g.fillStyle = 'rgba(10,8,30,0.35)';
  rr(g, m + S * 0.015, m + S * 0.04, w, w, S * 0.2); g.fill();
  // 每一層蛋糕
  g.save();
  rr(g, m, m, w, w, S * 0.2); g.clip();
  const sh = H / hp;
  for (let i = 0; i < hp; i++) {
    const y = S - m - (i + 1) * sh;
    const gr = g.createLinearGradient(0, y, 0, y + sh);
    gr.addColorStop(0, FROST_LAYERS[i]); gr.addColorStop(1, FROST_DARK[i]);
    g.fillStyle = gr; g.fillRect(m, y - 1, w, sh + 2);
    // 夾心的奶油線（波浪）
    if (i > 0 || hp === 1) {
      g.fillStyle = '#fffaf2';
      g.beginPath();
      const yy = y + sh - S * 0.035;
      g.moveTo(m, yy);
      for (let k = 0; k <= 8; k++) g.quadraticCurveTo(m + (k + 0.5) * w / 8, yy + (k % 2 ? -1 : 1) * S * 0.022, m + (k + 1) * w / 8, yy);
      g.lineTo(m + w, yy + S * 0.03); g.lineTo(m, yy + S * 0.03); g.closePath(); g.fill();
    }
  }
  // 最上面的白奶油（往下滴）
  g.fillStyle = '#fffdf8';
  g.beginPath();
  g.moveTo(m, m);
  g.lineTo(m + w, m);
  const base = top + S * 0.03;
  g.lineTo(m + w, base);
  const drips = [[0.86, 0.1], [0.68, 0.17], [0.5, 0.06], [0.32, 0.2], [0.14, 0.09]];
  let px = m + w;
  for (const [k, d] of drips) {
    const x = m + k * w, r = S * 0.055;
    g.quadraticCurveTo((px + x) / 2, base + S * 0.02, x + r, base);
    g.lineTo(x + r, base + d * S); g.arc(x, base + d * S, r, 0, Math.PI); g.lineTo(x - r, base);
    px = x - r;
  }
  g.quadraticCurveTo((px + m) / 2, base + S * 0.02, m, base);
  g.closePath(); g.fill();
  g.restore();
  // 外框 + 左上的亮光
  rr(g, m, m, w, w, S * 0.2);
  g.lineWidth = S * 0.03; g.strokeStyle = 'rgba(70,30,60,0.55)'; g.stroke();
  g.lineWidth = S * 0.018; g.strokeStyle = 'rgba(255,255,255,0.7)';
  g.beginPath(); g.arc(m + S * 0.2, m + S * 0.2, S * 0.14, Math.PI * 1.05, Math.PI * 1.48); g.stroke();
  // 糖珠
  const sp = ['#ff5a7a', '#3fc4ff', '#ffd23a', '#6be07a', '#b07aff'];
  const dots = [[0.24, 0.1], [0.42, 0.075], [0.6, 0.11], [0.78, 0.08], [0.33, 0.15], [0.7, 0.16]];
  dots.forEach(([kx, ky], i) => {
    g.save(); g.translate(m + kx * w, m + ky * S + S * 0.02); g.rotate(i * 1.1);
    g.fillStyle = sp[i % sp.length]; rr(g, -S * 0.03, -S * 0.012, S * 0.06, S * 0.024, S * 0.012); g.fill();
    g.restore();
  });
  // 層數的小圓點（左下角，2 層以上才有）：一眼看出還要敲幾下
  if (hp >= 2) {
    for (let i = 0; i < hp; i++) {
      const x = m + S * 0.13 + i * S * 0.1, y = S - m - S * 0.1;
      g.beginPath(); g.arc(x, y, S * 0.04, 0, Math.PI * 2);
      g.fillStyle = '#ffffff'; g.fill();
      g.lineWidth = S * 0.014; g.strokeStyle = 'rgba(70,30,60,0.6)'; g.stroke();
    }
  }
}

// ---------------- 巧克力：一塊 2×2 的巧克力磚，有凸起的格子、光澤和一滴往下流的巧克力 ----------------
export function paintChoco(g, S) {
  const m = S * 0.05, w = S - 2 * m, r = S * 0.16;
  g.fillStyle = 'rgba(10,8,30,0.35)';
  rr(g, m + S * 0.015, m + S * 0.04, w, w, r); g.fill();
  const body = g.createLinearGradient(0, m, 0, S - m);
  body.addColorStop(0, '#8a4f2b'); body.addColorStop(1, '#4a240f');
  rr(g, m, m, w, w, r); g.fillStyle = body; g.fill();
  // 四塊凸起的格子
  const gap = S * 0.05, cw = (w - gap * 3) / 2;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const x = m + gap + j * (cw + gap), y = m + gap + i * (cw + gap);
    rr(g, x, y, cw, cw, S * 0.06);
    const gr = g.createLinearGradient(x, y, x + cw, y + cw);
    gr.addColorStop(0, '#a5653c'); gr.addColorStop(0.5, '#7a4322'); gr.addColorStop(1, '#552a11');
    g.fillStyle = gr; g.fill();
    g.lineWidth = S * 0.014; g.strokeStyle = 'rgba(255,214,170,0.35)';
    g.beginPath(); g.moveTo(x + S * 0.03, y + cw - S * 0.04); g.lineTo(x + S * 0.03, y + S * 0.03); g.lineTo(x + cw - S * 0.04, y + S * 0.03); g.stroke();
  }
  // 光澤
  g.save();
  rr(g, m, m, w, w, r); g.clip();
  const gl = g.createLinearGradient(m, m, m + w * 0.6, m + w * 0.6);
  gl.addColorStop(0, 'rgba(255,240,220,0.42)'); gl.addColorStop(0.5, 'rgba(255,240,220,0.06)'); gl.addColorStop(1, 'rgba(255,240,220,0)');
  g.fillStyle = gl; g.fillRect(m, m, w, w * 0.6);
  g.restore();
  // 往下滴的一滴
  g.fillStyle = '#5a2c12';
  g.beginPath(); g.moveTo(S * 0.58, S - m - S * 0.02); g.quadraticCurveTo(S * 0.62, S - m + S * 0.06, S * 0.66, S - m - S * 0.02); g.fill();
  g.beginPath(); g.arc(S * 0.62, S - m + S * 0.04, S * 0.03, 0, Math.PI * 2); g.fill();
  rr(g, m, m, w, w, r);
  g.lineWidth = S * 0.026; g.strokeStyle = 'rgba(40,14,4,0.8)'; g.stroke();
}

// ---------------- 甘草漩渦糖：黑色圓糖 + 紫紅色的漩渦紋 + 亮亮的反光 ----------------
export function paintSwirl(g, S) {
  const cx = S / 2, cy = S / 2, R = S * 0.39;
  g.fillStyle = 'rgba(10,8,30,0.4)';
  g.beginPath(); g.ellipse(cx + S * 0.015, cy + S * 0.05, R, R * 0.96, 0, 0, Math.PI * 2); g.fill();
  const body = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
  body.addColorStop(0, '#5a4566'); body.addColorStop(0.55, '#2a1f33'); body.addColorStop(1, '#100a16');
  g.fillStyle = body; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
  // 漩渦
  g.lineCap = 'round';
  const spiral = (col, lw, off) => {
    g.strokeStyle = col; g.lineWidth = lw;
    g.beginPath();
    for (let a = 0; a <= Math.PI * 5.2; a += 0.08) {
      const rad = (a / (Math.PI * 5.2)) * R * 0.86, x = cx + Math.cos(a + off) * rad, y = cy + Math.sin(a + off) * rad;
      if (a === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  };
  spiral('#0a0610', S * 0.075, 0);
  spiral('#c0479a', S * 0.04, 0);
  spiral('rgba(255,170,230,0.55)', S * 0.014, -0.06);
  g.lineWidth = S * 0.022; g.strokeStyle = 'rgba(0,0,0,0.7)';
  g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = S * 0.03;
  g.beginPath(); g.arc(cx, cy, R * 0.78, Math.PI * 1.1, Math.PI * 1.42); g.stroke();
}

// ---------------- 鬧鐘：紅色圓鐘 + 頭上兩個金色鈴鐺，錶面上是還剩幾步（hp）；剩 3 步以下數字變紅 ----------------
const NUM_FONT = '"PlushNum", "GenSenRounded", "Baloo 2", "PingFang TC", system-ui, sans-serif';
export function paintAlarm(g, S, hp = 9) {
  const cx = S / 2, cy = S * 0.54, R = S * 0.33, hot = hp <= 3;
  g.fillStyle = 'rgba(10,8,30,0.35)';
  g.beginPath(); g.ellipse(cx + S * 0.01, cy + R + S * 0.05, R * 0.95, S * 0.06, 0, 0, Math.PI * 2); g.fill();
  // 小腳
  g.fillStyle = '#6a1f35';
  for (const sx of [-1, 1]) {
    g.beginPath(); g.ellipse(cx + sx * R * 0.62, cy + R * 0.98, S * 0.06, S * 0.035, sx * 0.5, 0, Math.PI * 2); g.fill();
  }
  // 鈴鐺和中間的小槌子
  g.lineWidth = S * 0.035; g.strokeStyle = '#6a1f35'; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx, cy - R * 1.02); g.lineTo(cx, cy - R * 1.22); g.stroke();
  for (const sx of [-1, 1]) {
    const bx = cx + sx * R * 0.68, by = cy - R * 0.86;
    g.save(); g.translate(bx, by); g.rotate(sx * 0.55);
    const bg = g.createRadialGradient(-S * 0.03, -S * 0.04, S * 0.01, 0, 0, S * 0.13);
    bg.addColorStop(0, '#fff3b0'); bg.addColorStop(0.5, '#ffc93a'); bg.addColorStop(1, '#d98a00');
    g.fillStyle = bg;
    g.beginPath(); g.arc(0, 0, S * 0.12, Math.PI, 0); g.lineTo(S * 0.12, S * 0.02); g.lineTo(-S * 0.12, S * 0.02); g.closePath(); g.fill();
    g.lineWidth = S * 0.022; g.strokeStyle = '#7a4a00'; g.stroke();
    g.restore();
  }
  // 鐘身
  const body = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R * 1.05);
  body.addColorStop(0, '#ff9ab0'); body.addColorStop(0.55, '#ff4f78'); body.addColorStop(1, '#c4224d');
  g.fillStyle = body; g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fill();
  g.lineWidth = S * 0.03; g.strokeStyle = '#6a1f35'; g.stroke();
  // 錶面和刻度
  const F = R * 0.76;
  const face = g.createRadialGradient(cx - F * 0.3, cy - F * 0.3, F * 0.1, cx, cy, F);
  face.addColorStop(0, '#ffffff'); face.addColorStop(1, hot ? '#ffd6df' : '#fff1e6');
  g.fillStyle = face; g.beginPath(); g.arc(cx, cy, F, 0, Math.PI * 2); g.fill();
  g.lineWidth = S * 0.016; g.strokeStyle = 'rgba(106,31,53,0.45)'; g.stroke();
  g.fillStyle = 'rgba(106,31,53,0.5)';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath(); g.arc(cx + Math.cos(a) * F * 0.84, cy + Math.sin(a) * F * 0.84, S * (i % 3 ? 0.01 : 0.016), 0, Math.PI * 2); g.fill();
  }
  // 還剩幾步
  const txt = String(Math.max(0, hp | 0));
  g.font = `900 ${Math.round(S * (txt.length > 1 ? 0.3 : 0.36))}px ${NUM_FONT}`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = S * 0.04; g.strokeStyle = '#ffffff';
  g.strokeText(txt, cx, cy + S * 0.012);
  g.fillStyle = hot ? '#e8173f' : '#5a2440';
  g.fillText(txt, cx, cy + S * 0.012);
  // 左上的亮光
  g.lineWidth = S * 0.025; g.strokeStyle = 'rgba(255,255,255,0.8)';
  g.beginPath(); g.arc(cx, cy, R * 0.9, Math.PI * 1.08, Math.PI * 1.38); g.stroke();
}

// ---------------- 硬殼：一顆灰紫色的大石頭，2 層比較深、左下兩個圓點；剩 1 層有裂縫，裂縫裡透出粉紅寶石 ----------------
export function paintShell(g, S, hp) {
  hp = Math.max(1, Math.min(2, hp | 0));
  const m = S * 0.06;
  // 不規則的多邊形石頭（固定的點，看起來像切面）
  const pts = [[0.2, 0.1], [0.62, 0.06], [0.88, 0.22], [0.95, 0.58], [0.82, 0.9], [0.4, 0.95], [0.1, 0.8], [0.05, 0.38]]
    .map(([x, y]) => [m + x * (S - 2 * m), m + y * (S - 2 * m)]);
  const path = (dx = 0, dy = 0) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy))); g.closePath(); };
  // 投影
  g.fillStyle = 'rgba(10,8,30,0.35)'; path(S * 0.015, S * 0.045); g.fill();
  const top = hp === 2 ? ['#b3abc9', '#7d7499', '#4f4768'] : ['#d6d0e4', '#a69dc0', '#776d93'];
  const gr = g.createLinearGradient(m, m, S - m, S - m);
  gr.addColorStop(0, top[0]); gr.addColorStop(0.55, top[1]); gr.addColorStop(1, top[2]);
  path(); g.fillStyle = gr; g.fill();
  // 切面：從中間一點連到幾個角，左上亮、右下暗
  const c = [S * 0.46, S * 0.44];
  g.save(); path(); g.clip();
  const faces = [[7, 0, 'rgba(255,255,255,0.28)'], [0, 1, 'rgba(255,255,255,0.18)'], [3, 4, 'rgba(20,10,40,0.18)'], [4, 5, 'rgba(20,10,40,0.24)'], [5, 6, 'rgba(20,10,40,0.12)']];
  for (const [a, b, col] of faces) {
    g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(...pts[a]); g.lineTo(...pts[b]); g.closePath();
    g.fillStyle = col; g.fill();
  }
  g.lineWidth = S * 0.014; g.strokeStyle = 'rgba(40,30,70,0.28)';
  for (const i of [0, 2, 4, 6]) { g.beginPath(); g.moveTo(c[0], c[1]); g.lineTo(...pts[i]); g.stroke(); }
  // 剩 1 層：裂開，裡面的粉紅寶石露出來
  if (hp === 1) {
    const gx = S * 0.52, gy = S * 0.5, gs = S * 0.11;
    g.beginPath(); g.moveTo(gx, gy - gs); g.lineTo(gx + gs * 0.9, gy); g.lineTo(gx, gy + gs); g.lineTo(gx - gs * 0.9, gy); g.closePath();
    const gg = g.createLinearGradient(gx - gs, gy - gs, gx + gs, gy + gs);
    gg.addColorStop(0, '#ffe0ef'); gg.addColorStop(0.5, '#ff7fb6'); gg.addColorStop(1, '#d94a8c');
    g.fillStyle = gg; g.fill();
    g.lineWidth = S * 0.016; g.strokeStyle = '#7a2a55'; g.stroke();
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.lineWidth = S * 0.028; g.strokeStyle = '#3e3558';
    const cracks = [[[gx - gs * 0.9, gy], [S * 0.3, S * 0.4], [S * 0.22, S * 0.24]], [[gx + gs * 0.9, gy], [S * 0.72, S * 0.62], [S * 0.86, S * 0.7]], [[gx, gy + gs], [S * 0.46, S * 0.74], [S * 0.5, S * 0.88]]];
    for (const line of cracks) { g.beginPath(); line.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
  }
  g.restore();
  // 外框 + 左上的亮光
  path(); g.lineJoin = 'round';
  g.lineWidth = S * 0.035; g.strokeStyle = '#332a4d'; g.stroke();
  g.lineWidth = S * 0.022; g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineCap = 'round';
  g.beginPath(); g.moveTo(pts[7][0] + S * 0.06, pts[7][1] + S * 0.02); g.lineTo(pts[0][0] + S * 0.04, pts[0][1] + S * 0.07); g.lineTo(S * 0.42, pts[0][1] + S * 0.04); g.stroke();
  // 2 層：左下兩個圓點（和糖霜一樣）
  if (hp >= 2) {
    for (let i = 0; i < hp; i++) {
      const x = m + S * 0.17 + i * S * 0.1, y = S - m - S * 0.14;
      g.beginPath(); g.arc(x, y, S * 0.04, 0, Math.PI * 2);
      g.fillStyle = '#ffffff'; g.fill();
      g.lineWidth = S * 0.014; g.strokeStyle = 'rgba(40,30,70,0.7)'; g.stroke();
    }
  }
}

// ---------------- 巧克力壺：粉紅色的小陶壺，裡面滿滿融化的巧克力往外流，壺身一顆白色愛心 ----------------
export function paintPot(g, S) {
  const X = v => v * S;
  const body = () => {
    g.beginPath();
    g.moveTo(X(0.15), X(0.4));
    g.bezierCurveTo(X(0.1), X(0.8), X(0.3), X(0.93), X(0.5), X(0.93));
    g.bezierCurveTo(X(0.7), X(0.93), X(0.9), X(0.8), X(0.85), X(0.4));
    g.closePath();
  };
  // 投影
  g.fillStyle = 'rgba(10,8,30,0.35)';
  g.beginPath(); g.ellipse(X(0.51), X(0.9), X(0.34), X(0.07), 0, 0, Math.PI * 2); g.fill();
  // 兩邊的小把手
  g.lineCap = 'round';
  for (const d of [-1, 1]) {
    g.beginPath(); g.arc(X(0.5 + d * 0.37), X(0.56), X(0.075), d < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, d < 0 ? Math.PI * 1.5 : Math.PI * 0.5);
    g.lineWidth = X(0.075); g.strokeStyle = '#7a2a55'; g.stroke();
    g.lineWidth = X(0.04); g.strokeStyle = '#ff8fbc'; g.stroke();
  }
  // 壺身
  const gr = g.createLinearGradient(X(0.15), X(0.4), X(0.85), X(0.93));
  gr.addColorStop(0, '#ffd0e2'); gr.addColorStop(0.5, '#ff8fbc'); gr.addColorStop(1, '#d9548a');
  body(); g.fillStyle = gr; g.fill();
  g.save(); body(); g.clip();
  g.fillStyle = 'rgba(255,255,255,0.32)';
  g.beginPath(); g.ellipse(X(0.3), X(0.6), X(0.07), X(0.16), -0.3, 0, Math.PI * 2); g.fill();
  g.restore();
  body(); g.lineJoin = 'round'; g.lineWidth = X(0.035); g.strokeStyle = '#7a2a55'; g.stroke();
  // 白色愛心
  const hx = X(0.56), hy = X(0.66), hs = X(0.085);
  g.beginPath();
  g.moveTo(hx, hy + hs * 0.9);
  g.bezierCurveTo(hx - hs * 1.4, hy, hx - hs * 0.7, hy - hs * 0.9, hx, hy - hs * 0.25);
  g.bezierCurveTo(hx + hs * 0.7, hy - hs * 0.9, hx + hs * 1.4, hy, hx, hy + hs * 0.9);
  g.fillStyle = '#ffffff'; g.fill();
  // 壺口
  g.beginPath(); g.ellipse(X(0.5), X(0.38), X(0.38), X(0.11), 0, 0, Math.PI * 2);
  g.fillStyle = '#ffe3ee'; g.fill();
  g.lineWidth = X(0.035); g.strokeStyle = '#7a2a55'; g.stroke();
  // 融化的巧克力：滿出壺口、往下流幾滴
  const cg = g.createLinearGradient(0, X(0.22), 0, X(0.52));
  cg.addColorStop(0, '#a5653c'); cg.addColorStop(1, '#5a2c12');
  g.fillStyle = cg;
  g.beginPath(); g.ellipse(X(0.5), X(0.36), X(0.31), X(0.085), 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(X(0.46), X(0.3), X(0.17), X(0.09), 0, 0, Math.PI * 2); g.fill();
  for (const [x, len, w] of [[0.3, 0.14, 0.05], [0.47, 0.09, 0.045], [0.66, 0.17, 0.055]]) {
    g.beginPath();
    g.moveTo(X(x - w), X(0.4));
    g.lineTo(X(x - w), X(0.4 + len));
    g.arc(X(x), X(0.4 + len), X(w), Math.PI, 0, true);
    g.lineTo(X(x + w), X(0.4));
    g.closePath(); g.fill();
  }
  // 光澤和一顆泡泡
  g.fillStyle = 'rgba(255,236,214,0.55)';
  g.beginPath(); g.ellipse(X(0.4), X(0.27), X(0.07), X(0.025), -0.2, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(X(0.6), X(0.32), X(0.035), 0, Math.PI * 2);
  g.fillStyle = '#8a4f2b'; g.fill();
  g.lineWidth = X(0.012); g.strokeStyle = 'rgba(255,236,214,0.7)'; g.stroke();
}

// ---------------- 保鮮膜：透明的玻璃紙包住特殊方塊（看得到裡面），亮亮的反光、幾條皺摺，右上角一個粉紅小蝴蝶結 ----------------
export function paintWrap(g, S) {
  const X = v => v * S, m = X(0.06), w = S - 2 * m, r = X(0.24);
  const box = () => rr(g, m, m, w, w, r);
  g.lineJoin = 'round'; g.lineCap = 'round';
  // 薄薄一層霧白（裡面的方塊還看得清楚）
  const fog = g.createLinearGradient(0, 0, S, S);
  fog.addColorStop(0, 'rgba(255,255,255,0.34)'); fog.addColorStop(0.5, 'rgba(210,238,255,0.1)'); fog.addColorStop(1, 'rgba(255,214,236,0.26)');
  box(); g.fillStyle = fog; g.fill();
  // 外框：深色細底邊 + 淡藍淡粉的反光邊
  box(); g.lineWidth = X(0.075); g.strokeStyle = 'rgba(14,18,40,0.45)'; g.stroke();
  const edge = g.createLinearGradient(0, 0, S, S);
  edge.addColorStop(0, '#ffffff'); edge.addColorStop(0.35, '#bfe8ff'); edge.addColorStop(0.65, '#ffc6e6'); edge.addColorStop(1, '#ffffff');
  box(); g.lineWidth = X(0.042); g.strokeStyle = edge; g.stroke();
  g.save(); box(); g.clip();
  // 斜斜的兩道反光
  g.fillStyle = 'rgba(255,255,255,0.5)';
  g.beginPath(); g.moveTo(X(0.06), X(0.44)); g.lineTo(X(0.44), X(0.06)); g.lineTo(X(0.56), X(0.06)); g.lineTo(X(0.06), X(0.56)); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.3)';
  g.beginPath(); g.moveTo(X(0.06), X(0.66)); g.lineTo(X(0.66), X(0.06)); g.lineTo(X(0.71), X(0.06)); g.lineTo(X(0.06), X(0.71)); g.closePath(); g.fill();
  // 皺摺
  g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = X(0.016);
  for (const pts of [[[0.62, 0.9], [0.68, 0.8], [0.64, 0.72], [0.72, 0.62]], [[0.86, 0.66], [0.79, 0.7], [0.82, 0.78]], [[0.16, 0.8], [0.24, 0.84], [0.3, 0.92]]]) {
    g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), X(y)) : g.moveTo(X(x), X(y)))); g.stroke();
  }
  g.restore();
  // 蝴蝶結（右上角）：兩個圈、兩條緞帶尾巴、中間一顆結
  const bx = X(0.76), by = X(0.22);
  const loop = d => { g.beginPath(); g.ellipse(bx + d * X(0.1), by, X(0.11), X(0.07), d * 0.45, 0, Math.PI * 2); };
  g.lineWidth = X(0.03); g.strokeStyle = '#a8285f';
  for (const d of [-1, 1]) {
    g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + d * X(0.07), by + X(0.15)); g.lineTo(bx + d * X(0.02), by + X(0.13)); g.closePath();
    g.fillStyle = '#ff5fa2'; g.fill(); g.stroke();
  }
  for (const d of [-1, 1]) { loop(d); g.fillStyle = '#ff7ab4'; g.fill(); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,0.55)';
  for (const d of [-1, 1]) { g.beginPath(); g.ellipse(bx + d * X(0.11), by - X(0.02), X(0.045), X(0.022), d * 0.45, 0, Math.PI * 2); g.fill(); }
  g.beginPath(); g.arc(bx, by, X(0.045), 0, Math.PI * 2); g.fillStyle = '#ffb3d4'; g.fill(); g.stroke();
}

// ---------------- 龍龍出口：綠色往下的箭頭（S = 箭頭大小）----------------
export function paintExitArrow(g, S) {
  const pts = [[0.5, 0.92], [0.94, 0.42], [0.68, 0.42], [0.68, 0.08], [0.32, 0.08], [0.32, 0.42], [0.06, 0.42]].map(([x, y]) => [x * S, y * S]);
  const path = () => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  g.lineJoin = 'round';
  path(); g.lineWidth = S * 0.14; g.strokeStyle = '#0b5a2a'; g.stroke();
  const gr = g.createLinearGradient(0, 0, 0, S);
  gr.addColorStop(0, '#b8ff9a'); gr.addColorStop(0.5, '#4fe06e'); gr.addColorStop(1, '#16a84a');
  path(); g.fillStyle = gr; g.fill();
  g.lineWidth = S * 0.05; g.strokeStyle = '#ffffff'; g.stroke();
}

// 傳送門一對一個顏色（入口在那一格的下緣、出口在另一格的上緣）
export const PORTAL_COLORS = ['#38d9ff', '#ff5ad6', '#ffd23a', '#7dff6a'];

// 碎屑的顏色
export const CRUMBS = {
  frost: hp => [FROST_LAYERS[Math.max(0, Math.min(2, hp - 1))], '#fffdf8', '#ffe6f0'],
  choco: () => ['#8a4f2b', '#5a2c12', '#c48a5c'],
  licorice: () => ['#2a1f33', '#c0479a', '#5a4566'],
  alarm: () => ['#ff4f78', '#ffc93a', '#ffffff'],
  shell: () => ['#a69dc0', '#d6d0e4', '#ff9ec6'],
  pot: () => ['#ff8fbc', '#8a4f2b', '#ffe3ee'],
  cage: () => ['#ffffff', '#c6cfdb', '#ffd24a'],
  wrap: () => ['#ffffff', '#cfefff', '#ff8fc2'],
};

// 傳送門（教學小卡用）：上面一個入口、下面一個出口，中間一顆玩偶色的小球穿過去
export function paintPortalIcon(g, S, hex = PORTAL_COLORS[0]) {
  const ring = (y, a) => {
    g.save(); g.globalAlpha = a;
    const gl = g.createRadialGradient(S / 2, y, S * 0.02, S / 2, y, S * 0.45);
    gl.addColorStop(0, hex); gl.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gl; g.fillRect(0, y - S * 0.25, S, S * 0.5);
    g.restore();
    g.beginPath(); g.ellipse(S / 2, y, S * 0.38, S * 0.11, 0, 0, Math.PI * 2);
    g.fillStyle = 'rgba(14,8,40,0.9)'; g.fill();
    g.lineWidth = S * 0.06; g.strokeStyle = hex; g.stroke();
    g.lineWidth = S * 0.02; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.stroke();
  };
  ring(S * 0.3, 0.6);
  ring(S * 0.78, 0.6);
  // 往下的小箭頭
  g.fillStyle = '#ffffff';
  for (const y of [S * 0.44, S * 0.56]) { g.beginPath(); g.moveTo(S * 0.42, y); g.lineTo(S * 0.58, y); g.lineTo(S / 2, y + S * 0.07); g.closePath(); g.fill(); }
}

// 輸送帶（教學小卡用）：焦糖色的帶子、兩端滾輪，上面兩顆玩偶色的小球，白色箭頭往右
export function paintBeltIcon(g, S) {
  const y = S * 0.66, h = S * 0.24, x0 = S * 0.06, w = S * 0.88;
  rr(g, x0, y - h / 2, w, h, h / 2); g.fillStyle = '#6b3a1a'; g.fill();
  rr(g, x0 + S * 0.025, y - h / 2 + S * 0.025, w - S * 0.05, h - S * 0.05, h / 2); g.fillStyle = '#f2b978'; g.fill();
  for (const x of [x0 + h / 2, x0 + w - h / 2]) {
    g.beginPath(); g.arc(x, y, h * 0.3, 0, Math.PI * 2); g.fillStyle = '#ffe9cc'; g.fill();
    g.lineWidth = S * 0.02; g.strokeStyle = '#6b3a1a'; g.stroke();
  }
  g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = S * 0.04; g.strokeStyle = '#ffffff';
  for (const x of [0.4, 0.52, 0.64]) {
    g.beginPath(); g.moveTo(S * x - S * 0.035, y - S * 0.055); g.lineTo(S * x + S * 0.03, y); g.lineTo(S * x - S * 0.035, y + S * 0.055); g.stroke();
  }
  for (const [x, a, b] of [[0.32, '#ffe3f0', '#ff8fbf'], [0.68, '#e3f4ff', '#6fc4ff']]) {
    const cx = S * x, cy = y - h / 2 - S * 0.14, R = S * 0.14;
    const gr = g.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
    gr.addColorStop(0, a); gr.addColorStop(1, b);
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = gr; g.fill();
    g.lineWidth = S * 0.02; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.stroke();
  }
}

// ---------------- 訂單目標的小圖：條紋方塊 / 包裝糖 / 彩色炸彈 / 飛天玩偶；組合 = 兩個疊在一起 ----------------
function paintOrderOne(g, S, what) {
  const cx = S / 2, cy = S / 2;
  if (what === 'bomb') {
    // 工作單4：照盤面上的彩色炸彈（renderer buildBomb）畫：巧克力球撒彩色糖粒、白圈、粉紅外圈，沒有黑框。
    // 目標列只有二十幾 px，外圈和糖粒都比盤面上的粗一點，縮小後粉紅圈才看得到
    const R = S * 0.3;
    g.save();
    g.shadowColor = 'rgba(94,20,60,0.35)'; g.shadowBlur = S * 0.05; g.shadowOffsetY = S * 0.03;
    g.beginPath(); g.arc(cx, cy, S * 0.47, 0, Math.PI * 2); g.fillStyle = '#c92f78'; g.fill();
    g.restore();
    const pg = g.createLinearGradient(cx - S * 0.4, cy - S * 0.4, cx + S * 0.4, cy + S * 0.4);
    pg.addColorStop(0, '#ffb3d6'); pg.addColorStop(0.4, '#ff5aa8'); pg.addColorStop(1, '#c92f78');
    g.beginPath(); g.arc(cx, cy, S * 0.47, 0, Math.PI * 2); g.fillStyle = pg; g.fill();
    g.beginPath(); g.arc(cx, cy, S * 0.47, 0, Math.PI * 2);
    g.lineWidth = Math.max(1, S * 0.018); g.strokeStyle = 'rgba(130,20,70,0.7)'; g.stroke();
    g.beginPath(); g.arc(cx, cy, S * 0.43, Math.PI * 0.9, Math.PI * 1.6);
    g.lineWidth = Math.max(1, S * 0.025); g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,0.8)'; g.stroke();
    g.beginPath(); g.arc(cx, cy, R * 1.17, 0, Math.PI * 2); g.fillStyle = '#fff'; g.fill();
    const cg = g.createRadialGradient(cx, cy, 0, cx, cy, R);
    cg.addColorStop(0, '#6e4129'); cg.addColorStop(0.7, '#56301c'); cg.addColorStop(1, '#3b2014');
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = cg; g.fill();
    // 糖粒：短棒和圓點，顏色和盤面同一組
    const cols = ['#ff3fb0', '#18c25a', '#ffc81a', '#4fb4ff', '#ffffff', '#ff8a2a'];
    g.lineCap = 'round';
    for (let i = 0; i < 13; i++) {
      const d = R * 0.8 * Math.sqrt((i + 0.5) / 13), a = i * 2.39996 + 0.3;
      const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, c = cols[i % cols.length];
      if (i % 3 === 2) {
        g.beginPath(); g.arc(x, y, R * 0.1, 0, Math.PI * 2); g.fillStyle = c; g.fill();
      } else {
        const r = (i * 1.7) % Math.PI, l = R * 0.17;
        g.beginPath(); g.moveTo(x - Math.cos(r) * l, y - Math.sin(r) * l); g.lineTo(x + Math.cos(r) * l, y + Math.sin(r) * l);
        g.lineWidth = R * 0.14; g.strokeStyle = c; g.stroke();
      }
    }
    // 明暗和左上的反光
    const lg = g.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.05, cx, cy, R);
    lg.addColorStop(0, 'rgba(255,225,200,0.3)'); lg.addColorStop(0.5, 'rgba(255,225,200,0)'); lg.addColorStop(1, 'rgba(20,6,2,0.35)');
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.fillStyle = lg; g.fill();
    g.save();
    g.beginPath(); g.arc(cx, cy, R, 0, Math.PI * 2); g.clip();
    g.translate(cx - R * 0.36, cy - R * 0.5); g.rotate(-0.62);
    const gl = g.createLinearGradient(0, -R * 0.36, 0, R * 0.26);
    gl.addColorStop(0, 'rgba(255,255,255,0.55)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    g.beginPath(); g.ellipse(0, 0, R * 0.62, R * 0.26, 0, 0, Math.PI * 2); g.fillStyle = gl; g.fill();
    g.restore();
    return;
  }
  // 工作單4：條紋 / 包裝糖 / 飛天玩偶改成和盤面同一套記號。底座一律是粉紅圓糖果（訂單不分顏色），
  // 條紋 = 白色橫條紋 + 左右兩個金色箭頭；包裝糖 = 白色糖果紙兩端（橘色邊）+ 白圈；飛天玩偶 = 背後一對白色翅膀
  const R = what === 'fish' ? S * 0.27 : S * 0.3, by = what === 'fish' ? cy + S * 0.07 : cy;
  if (what === 'wrap') {
    g.lineJoin = 'round';
    for (const d of [-1, 1]) {
      const x0 = cx + d * R * 0.85, x1 = cx + d * S * 0.49, h = S * 0.19, nk = S * 0.06;
      g.beginPath();
      g.moveTo(x0, cy - nk); g.quadraticCurveTo((x0 + x1) / 2, cy - nk, x1, cy - h);
      g.quadraticCurveTo(x1 - d * S * 0.05, cy, x1, cy + h);
      g.quadraticCurveTo((x0 + x1) / 2, cy + nk, x0, cy + nk); g.closePath();
      g.save(); g.shadowColor = 'rgba(255,140,40,0.9)'; g.shadowBlur = S * 0.04; g.fillStyle = '#fff'; g.fill(); g.restore();
      g.lineWidth = Math.max(1, S * 0.03); g.strokeStyle = '#ff7a12'; g.stroke();
    }
  }
  if (what === 'fish') {
    for (const d of [-1, 1]) {
      g.save();
      g.translate(cx + d * R * 0.55, by - R * 0.35); g.scale(d, 1);
      for (const [a, L, wd] of [[-1.25, 0.34, 0.1], [-0.85, 0.4, 0.11], [-0.45, 0.36, 0.1], [-0.08, 0.28, 0.09]]) {
        g.save(); g.rotate(a);
        g.beginPath(); g.ellipse(S * L * 0.5, 0, S * L * 0.5, S * wd * 0.5, 0, 0, Math.PI * 2);
        g.shadowColor = 'rgba(150,200,255,0.9)'; g.shadowBlur = S * 0.03;
        g.fillStyle = '#ffffff'; g.fill();
        g.shadowColor = 'transparent'; g.lineWidth = Math.max(1, S * 0.018); g.strokeStyle = 'rgba(110,140,215,0.85)'; g.stroke();
        g.restore();
      }
      g.restore();
    }
  }
  g.save();
  g.shadowColor = 'rgba(94,20,60,0.3)'; g.shadowBlur = S * 0.04; g.shadowOffsetY = S * 0.025;
  const gr = g.createRadialGradient(cx - R * 0.35, by - R * 0.4, R * 0.1, cx, by, R);
  gr.addColorStop(0, '#ffe6f2'); gr.addColorStop(0.55, '#ff9cc8'); gr.addColorStop(1, '#e2508f');
  g.beginPath(); g.arc(cx, by, R, 0, Math.PI * 2); g.fillStyle = gr; g.fill();
  g.restore();
  if (what === 'stripe') {
    g.save(); g.beginPath(); g.arc(cx, by, R, 0, Math.PI * 2); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.88)';
    for (let i = 0; i < 3; i++) g.fillRect(cx - R, by - R + R * 2 * (0.2 + i * 0.27), R * 2, R * 2 * 0.12);
    g.restore();
  }
  if (what === 'wrap') {
    g.beginPath(); g.arc(cx, by, R * 0.82, 0, Math.PI * 2);
    g.lineWidth = Math.max(1, S * 0.04); g.strokeStyle = 'rgba(255,255,255,0.95)'; g.stroke();
  }
  g.beginPath(); g.arc(cx, by, R, 0, Math.PI * 2);
  g.lineWidth = Math.max(1, S * 0.022); g.strokeStyle = 'rgba(120,20,70,0.55)'; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.75)';
  g.beginPath(); g.ellipse(cx - R * 0.38, by - R * 0.48, R * 0.3, R * 0.14, -0.6, 0, Math.PI * 2); g.fill();
  if (what === 'stripe') {
    // 金色箭頭（和盤面 paintArrows 同色：上亮下深、深橘邊）
    g.lineJoin = 'round';
    for (const d of [-1, 1]) {
      const tx = cx + d * S * 0.49, bx = cx + d * (R + S * 0.02), a = S * 0.12;
      g.beginPath(); g.moveTo(tx, cy); g.lineTo(bx, cy - a); g.lineTo(bx, cy + a); g.closePath();
      const ag = g.createLinearGradient(0, cy - a, 0, cy + a);
      ag.addColorStop(0, '#fffbe2'); ag.addColorStop(0.42, '#ffd845'); ag.addColorStop(1, '#f08400');
      g.save(); g.shadowColor = 'rgba(255,190,30,0.95)'; g.shadowBlur = S * 0.05; g.fillStyle = ag; g.fill(); g.restore();
      g.lineWidth = Math.max(1, S * 0.022); g.strokeStyle = '#a24a06'; g.stroke();
    }
  }
}
export function paintOrder(g, S, what) {
  if (what === 'combo' || what.includes('+')) {
    const [a, b] = what === 'combo' ? ['stripe', 'wrap'] : what.split('+');
    g.save(); g.translate(-S * 0.14, -S * 0.1); g.scale(0.78, 0.78); g.translate(S * 0.06, S * 0.06); paintOrderOne(g, S, a); g.restore();
    g.save(); g.translate(S * 0.24, S * 0.26); g.scale(0.72, 0.72); paintOrderOne(g, S, b); g.restore();
    // 中間的閃光
    g.fillStyle = '#fff6a8'; g.strokeStyle = '#ff9f1c'; g.lineWidth = S * 0.02;
    g.beginPath();
    for (let i = 0; i < 8; i++) { const a2 = i * Math.PI / 4, r2 = i % 2 ? S * 0.05 : S * 0.13; g.lineTo(S * 0.55 + Math.cos(a2) * r2, S * 0.45 + Math.sin(a2) * r2); }
    g.closePath(); g.fill(); g.stroke();
    return;
  }
  paintOrderOne(g, S, what);
}

// DOM 用的小圖（目標圖示、教學小卡）：type = 'cage' | 'frost' | 'frost2' | 'frost3' | 'choco' | 'swirl' | 'alarm' | 'shell' | 'shell2' | 'pot' | 'exit' | 'portal' | 'o-<訂單>'
//   第131關起：'gate' | 'gate2' | 'ticket' | 'balloon' | 'jar' | 'surprise' | 'lantern' | 'oven'；第241關起：'cake' | 'jam'
export function blockerCanvas(type, px) {
  const c = document.createElement('canvas');
  c.width = c.height = Math.max(8, Math.round(px));
  const g = c.getContext('2d'), S = c.width;
  if (type === 'cage') {
    // 籠子裡放一顆淡淡的圓，看得出是「關住一隻玩偶」
    const gr = g.createRadialGradient(S * 0.45, S * 0.42, S * 0.05, S / 2, S / 2, S * 0.4);
    gr.addColorStop(0, '#ffe3f0'); gr.addColorStop(1, '#ff8fbf');
    g.fillStyle = gr; g.beginPath(); g.arc(S / 2, S / 2, S * 0.34, 0, Math.PI * 2); g.fill();
    paintCage(g, S);
  } else if (type.startsWith('frost')) paintFrost(g, S, +(type.slice(5) || 1));
  else if (type === 'choco') paintChoco(g, S);
  else if (type === 'swirl') paintSwirl(g, S);
  else if (type === 'alarm') paintAlarm(g, S, 9);
  else if (type.startsWith('shell')) paintShell(g, S, +(type.slice(5) || 1));
  else if (type === 'pot') paintPot(g, S);
  else if (type === 'wrap') {
    // 教學小卡：包在保鮮膜裡的條紋玩偶（粉紅圓 + 三條白色橫紋）
    const gr = g.createRadialGradient(S * 0.45, S * 0.42, S * 0.05, S / 2, S / 2, S * 0.4);
    gr.addColorStop(0, '#ffe3f0'); gr.addColorStop(1, '#ff8fbf');
    g.fillStyle = gr; g.beginPath(); g.arc(S / 2, S / 2, S * 0.32, 0, Math.PI * 2); g.fill();
    g.save(); g.beginPath(); g.arc(S / 2, S / 2, S * 0.32, 0, Math.PI * 2); g.clip();
    g.fillStyle = 'rgba(255,255,255,0.85)';
    for (const y of [0.38, 0.5, 0.62]) g.fillRect(0, S * y - S * 0.025, S, S * 0.05);
    g.restore();
    paintWrap(g, S);
  }
  else if (type.startsWith('gate')) paintGate(g, S, +(type.slice(4) || 1));
  else if (type === 'ticket') paintTicket(g, S);
  else if (type === 'balloon') paintBalloon(g, S);
  else if (type === 'jar') {
    paintJar(g, S);
    // 教學小卡：罐子上一顆粉紅色的圓（代表要的玩偶）
    g.beginPath(); g.arc(S / 2, S * 0.6, S * 0.15, 0, Math.PI * 2); g.fillStyle = '#ff8fbf'; g.fill();
    g.lineWidth = S * 0.025; g.strokeStyle = '#ffffff'; g.stroke();
  }
  else if (type === 'surprise') paintSurprise(g, S, 3);
  else if (type === 'lantern') paintLantern(g, S, 1);
  else if (type === 'oven') paintOven(g, S, 2);
  else if (type === 'cake') paintCake(g, S, 6);
  else if (type === 'jam') paintJamJar(g, S);
  else if (type === 'exit') paintExitArrow(g, S);
  else if (type === 'portal') paintPortalIcon(g, S);
  else if (type === 'belt') paintBeltIcon(g, S);
  else if (type.startsWith('o-')) paintOrder(g, S, type.slice(2));
  return c;
}

// ================= 第131關起的新機關（工作單9）=================
// ---------------- 車票：粉黃色的小票，兩側半圓缺口、中間一顆星（貼在玩偶右上角 / 飛向票閘）----------------
export function paintTicket(g, S) {
  const x = S * 0.08, y = S * 0.24, w = S * 0.84, h = S * 0.52, n = h * 0.2;
  const shape = () => {
    g.beginPath();
    g.moveTo(x + n, y); g.lineTo(x + w - n, y); g.arcTo(x + w, y, x + w, y + n, n);
    g.lineTo(x + w, y + h / 2 - n); g.arc(x + w, y + h / 2, n, -Math.PI / 2, Math.PI / 2, true);
    g.lineTo(x + w, y + h - n); g.arcTo(x + w, y + h, x + w - n, y + h, n);
    g.lineTo(x + n, y + h); g.arcTo(x, y + h, x, y + h - n, n);
    g.lineTo(x, y + h / 2 + n); g.arc(x, y + h / 2, n, Math.PI / 2, -Math.PI / 2, true);
    g.lineTo(x, y + n); g.arcTo(x, y, x + n, y, n);
    g.closePath();
  };
  g.save(); g.translate(S * 0.02, S * 0.05); shape(); g.fillStyle = 'rgba(60,20,40,0.35)'; g.fill(); g.restore();
  const gr = g.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, '#fff6b8'); gr.addColorStop(1, '#ffc24a');
  shape(); g.fillStyle = gr; g.fill();
  g.lineWidth = S * 0.05; g.strokeStyle = '#c2541e'; g.lineJoin = 'round'; g.stroke();
  // 虛線撕線
  g.setLineDash([S * 0.05, S * 0.05]); g.lineWidth = S * 0.03; g.strokeStyle = '#e07a3a';
  g.beginPath(); g.moveTo(x + w * 0.68, y + S * 0.06); g.lineTo(x + w * 0.68, y + h - S * 0.06); g.stroke(); g.setLineDash([]);
  // 星星
  const cx = x + w * 0.36, cy = y + h / 2, R = h * 0.3;
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  g.closePath(); g.fillStyle = '#ff5a8a'; g.fill();
}

// ---------------- 票閘：深藍色的小閘門，上面金色招牌，中間紅白相間的欄杆；要 2 張票時左下兩張小票 ----------------
export function paintGate(g, S, hp = 1) {
  hp = Math.max(1, Math.min(2, hp | 0));
  const m = S * 0.08;
  g.fillStyle = 'rgba(10,8,30,0.35)'; rr(g, m + S * 0.02, S * 0.2 + S * 0.05, S - 2 * m, S * 0.72, S * 0.12); g.fill();
  const gr = g.createLinearGradient(0, S * 0.2, 0, S * 0.92);
  gr.addColorStop(0, '#6d86e8'); gr.addColorStop(0.6, '#3e4fb4'); gr.addColorStop(1, '#2a3383');
  rr(g, m, S * 0.2, S - 2 * m, S * 0.72, S * 0.12); g.fillStyle = gr; g.fill();
  g.lineWidth = S * 0.035; g.strokeStyle = '#1b1f55'; g.stroke();
  // 招牌（金色圓角 + 小星星）
  const sg = g.createLinearGradient(0, S * 0.06, 0, S * 0.3);
  sg.addColorStop(0, '#fff2a8'); sg.addColorStop(1, '#ffb52e');
  rr(g, S * 0.22, S * 0.06, S * 0.56, S * 0.24, S * 0.1); g.fillStyle = sg; g.fill();
  g.lineWidth = S * 0.03; g.strokeStyle = '#a2520e'; g.stroke();
  const cx = S / 2, cy = S * 0.18, R = S * 0.07;
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.45 : R; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  g.closePath(); g.fillStyle = '#ff5a8a'; g.fill();
  // 欄杆：紅白相間（關著）
  const by = S * 0.52, bh = S * 0.12;
  g.save(); rr(g, S * 0.14, by, S * 0.72, bh, bh / 2); g.clip();
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#ff4f6e'; g.fillRect(S * 0.14 + i * S * 0.12, by, S * 0.12, bh); }
  g.restore();
  rr(g, S * 0.14, by, S * 0.72, bh, bh / 2); g.lineWidth = S * 0.025; g.strokeStyle = '#7a1630'; g.stroke();
  // 刷票口（亮青色）
  rr(g, S * 0.36, S * 0.72, S * 0.28, S * 0.07, S * 0.035); g.fillStyle = '#5ff0ff'; g.fill();
  g.lineWidth = S * 0.02; g.strokeStyle = '#1b1f55'; g.stroke();
  // 左上亮光
  g.lineWidth = S * 0.025; g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineCap = 'round';
  g.beginPath(); g.moveTo(m + S * 0.06, S * 0.36); g.lineTo(m + S * 0.06, S * 0.46); g.stroke();
  if (hp >= 2) {
    for (let i = 0; i < 2; i++) {
      g.save(); g.translate(m + S * 0.02 + i * S * 0.13, S * 0.76); g.scale(0.2, 0.2); paintTicket(g, S); g.restore();
    }
  }
}

// ---------------- 熱氣球：粉紅 / 奶油色相間的球，底下一個小藤籃 ----------------
export function paintBalloon(g, S) {
  const cx = S / 2, cy = S * 0.38, rx = S * 0.34, ry = S * 0.33;
  const env = () => {
    g.beginPath();
    g.moveTo(cx, cy + ry * 1.12);
    g.bezierCurveTo(cx - rx * 0.6, cy + ry * 0.85, cx - rx * 1.05, cy + ry * 0.3, cx - rx, cy - ry * 0.1);
    g.bezierCurveTo(cx - rx * 0.95, cy - ry * 1.05, cx + rx * 0.95, cy - ry * 1.05, cx + rx, cy - ry * 0.1);
    g.bezierCurveTo(cx + rx * 1.05, cy + ry * 0.3, cx + rx * 0.6, cy + ry * 0.85, cx, cy + ry * 1.12);
    g.closePath();
  };
  g.save(); g.translate(S * 0.02, S * 0.04); env(); g.fillStyle = 'rgba(20,10,40,0.25)'; g.fill(); g.restore();
  g.save(); env(); g.clip();
  const cols = ['#ff7fae', '#fff1c9', '#7fd6ff', '#fff1c9', '#ff7fae'];
  for (let i = 0; i < 5; i++) { g.fillStyle = cols[i]; g.beginPath(); g.ellipse(cx, cy, rx * (1 - i * 0.2) + 0.01, ry * 1.3, 0, 0, Math.PI * 2); g.fill(); }
  const sh = g.createRadialGradient(cx - rx * 0.4, cy - ry * 0.45, S * 0.02, cx, cy, rx * 1.2);
  sh.addColorStop(0, 'rgba(255,255,255,0.55)'); sh.addColorStop(0.5, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(60,20,60,0.25)');
  g.fillStyle = sh; g.fillRect(0, 0, S, S);
  g.restore();
  env(); g.lineWidth = S * 0.03; g.strokeStyle = '#8a2f5c'; g.stroke();
  // 繩子 + 籃子
  const by = S * 0.78;
  g.lineWidth = S * 0.02; g.strokeStyle = '#7a4a2a';
  g.beginPath(); g.moveTo(cx - rx * 0.32, cy + ry * 0.95); g.lineTo(S * 0.41, by); g.moveTo(cx + rx * 0.32, cy + ry * 0.95); g.lineTo(S * 0.59, by); g.stroke();
  const bg = g.createLinearGradient(0, by, 0, S * 0.93);
  bg.addColorStop(0, '#e3a868'); bg.addColorStop(1, '#a9682f');
  rr(g, S * 0.38, by, S * 0.24, S * 0.15, S * 0.04); g.fillStyle = bg; g.fill();
  g.lineWidth = S * 0.025; g.strokeStyle = '#5e3414'; g.stroke();
  g.lineWidth = S * 0.012; g.strokeStyle = 'rgba(94,52,20,0.6)';
  g.beginPath(); g.moveTo(S * 0.39, by + S * 0.075); g.lineTo(S * 0.61, by + S * 0.075); g.stroke();
}

// ---------------- 蜂蜜罐：琥珀色玻璃罐，上面格子布蓋 + 小蝴蝶結（要的玩偶和數字由 renderer 畫在罐子上）----------------
export function paintJar(g, S) {
  const body = () => { rr(g, S * 0.14, S * 0.28, S * 0.72, S * 0.64, S * 0.2); };
  g.save(); g.translate(S * 0.02, S * 0.04); body(); g.fillStyle = 'rgba(40,20,0,0.3)'; g.fill(); g.restore();
  const gr = g.createLinearGradient(0, S * 0.28, 0, S * 0.92);
  gr.addColorStop(0, '#ffe7a0'); gr.addColorStop(0.45, '#ffbe3c'); gr.addColorStop(1, '#e08a12');
  body(); g.fillStyle = gr; g.fill();
  g.lineWidth = S * 0.035; g.strokeStyle = '#8a4c06'; g.stroke();
  // 玻璃反光
  g.lineWidth = S * 0.04; g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineCap = 'round';
  g.beginPath(); g.moveTo(S * 0.24, S * 0.42); g.lineTo(S * 0.24, S * 0.7); g.stroke();
  // 罐口 + 格子布蓋
  rr(g, S * 0.2, S * 0.2, S * 0.6, S * 0.1, S * 0.04); g.fillStyle = '#c7781a'; g.fill();
  g.beginPath();
  g.moveTo(S * 0.12, S * 0.24); g.quadraticCurveTo(S * 0.5, S * 0.02, S * 0.88, S * 0.24);
  g.lineTo(S * 0.82, S * 0.3); g.lineTo(S * 0.18, S * 0.3); g.closePath();
  g.fillStyle = '#ff8fb4'; g.fill();
  g.save(); g.clip();
  g.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 6; i++) g.fillRect(S * (0.14 + i * 0.13), S * 0.02, S * 0.05, S * 0.3);
  g.restore();
  g.lineWidth = S * 0.025; g.strokeStyle = '#a23a64'; g.stroke();
  // 蜂蜜往下滴
  g.beginPath(); g.moveTo(S * 0.62, S * 0.3); g.quadraticCurveTo(S * 0.66, S * 0.4, S * 0.64, S * 0.44);
  g.arc(S * 0.62, S * 0.44, S * 0.025, 0, Math.PI); g.quadraticCurveTo(S * 0.6, S * 0.38, S * 0.58, S * 0.3); g.closePath();
  g.fillStyle = '#ffb21f'; g.fill();
}

// ---------------- 驚喜蛋：淡紫色的蛋，中間一圈薄荷綠鋸齒、問號和小星星（跟黃色的蛋黃哥玩偶完全不一樣）----------------
// hp = 還要幾下才孵出來（3 / 2 / 1）：少一下多一條裂縫
export function paintSurprise(g, S, hp = 3) {
  hp = Math.max(1, Math.min(3, hp | 0));
  const cx = S / 2, cy = S * 0.54, rx = S * 0.34, ry = S * 0.4;
  const egg = () => {
    g.beginPath();
    g.moveTo(cx, cy - ry);
    g.bezierCurveTo(cx + rx * 0.8, cy - ry, cx + rx * 1.05, cy + ry * 0.2, cx + rx, cy + ry * 0.4);
    g.bezierCurveTo(cx + rx * 0.9, cy + ry * 1.0, cx - rx * 0.9, cy + ry * 1.0, cx - rx, cy + ry * 0.4);
    g.bezierCurveTo(cx - rx * 1.05, cy + ry * 0.2, cx - rx * 0.8, cy - ry, cx, cy - ry);
    g.closePath();
  };
  g.save(); g.translate(S * 0.02, S * 0.04); egg(); g.fillStyle = 'rgba(30,10,50,0.3)'; g.fill(); g.restore();
  const gr = g.createRadialGradient(cx - rx * 0.35, cy - ry * 0.4, S * 0.03, cx, cy, ry * 1.2);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.45, '#e2d3ff'); gr.addColorStop(1, '#a98be6');
  egg(); g.fillStyle = gr; g.fill();
  g.save(); egg(); g.clip();
  // 薄荷綠鋸齒帶
  const zy = cy + ry * 0.05, a = S * 0.06;
  g.beginPath(); g.moveTo(0, zy - a);
  for (let i = 0; i <= 8; i++) g.lineTo(S * i / 8, zy + (i % 2 ? a : -a));
  for (let i = 8; i >= 0; i--) g.lineTo(S * i / 8, zy + S * 0.1 + (i % 2 ? a : -a));
  g.closePath(); g.fillStyle = '#7fe8c8'; g.fill();
  // 小星星點點
  g.fillStyle = '#ffd84a';
  for (const [x, y, r] of [[0.32, 0.3, 0.035], [0.7, 0.36, 0.03], [0.36, 0.82, 0.03], [0.66, 0.8, 0.035]]) {
    g.beginPath();
    for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? S * r * 0.45 : S * r; g.lineTo(S * x + Math.cos(t) * rr2, S * y + Math.sin(t) * rr2); }
    g.closePath(); g.fill();
  }
  // 裂縫
  g.lineWidth = S * 0.028; g.strokeStyle = '#5a3a8a'; g.lineJoin = 'round'; g.lineCap = 'round';
  const cracks = [[[0.62, 0.18], [0.56, 0.3], [0.64, 0.38], [0.58, 0.46]], [[0.24, 0.5], [0.34, 0.56], [0.3, 0.66]]];
  for (let i = 0; i < 3 - hp; i++) { g.beginPath(); cracks[i].forEach(([x, y], j) => (j ? g.lineTo(S * x, S * y) : g.moveTo(S * x, S * y))); g.stroke(); }
  g.restore();
  egg(); g.lineWidth = S * 0.03; g.strokeStyle = '#5a3a8a'; g.stroke();
  // 問號
  g.font = `900 ${Math.round(S * 0.3)}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = S * 0.05; g.strokeStyle = '#5a3a8a'; g.strokeText('?', cx, cy - S * 0.08);
  g.fillStyle = '#ffffff'; g.fillText('?', cx, cy - S * 0.08);
}

// ---------------- 燈籠：紙燈籠（一串一個顏色），上下金色蓋子、底下流蘇 ----------------
export const LANTERN_COLORS = ['#ff5f6d', '#ffa63d', '#5cc8ff', '#b88cff'];
export function paintLantern(g, S, sid = 1) {
  const hex = LANTERN_COLORS[(Math.max(1, sid | 0) - 1) % LANTERN_COLORS.length];
  const cx = S / 2, cy = S * 0.5, rx = S * 0.32, ry = S * 0.27;
  g.save(); g.translate(S * 0.02, S * 0.04); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = 'rgba(30,10,20,0.3)'; g.fill(); g.restore();
  const gr = g.createRadialGradient(cx - rx * 0.3, cy - ry * 0.35, S * 0.02, cx, cy, rx * 1.1);
  gr.addColorStop(0, '#fff3dc'); gr.addColorStop(0.35, hex); gr.addColorStop(1, 'rgba(60,10,20,0.9)');
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = hex; g.fill(); g.fillStyle = gr; g.fill();
  // 骨架
  g.lineWidth = S * 0.018; g.strokeStyle = 'rgba(80,20,20,0.45)';
  for (const k of [-0.6, 0, 0.6]) { g.beginPath(); g.ellipse(cx, cy, rx * Math.abs(k) + 0.01, ry, 0, -Math.PI / 2, Math.PI / 2, k < 0); g.stroke(); }
  g.beginPath(); g.moveTo(cx, cy - ry); g.lineTo(cx, cy + ry); g.stroke();
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.lineWidth = S * 0.03; g.strokeStyle = '#6a1a24'; g.stroke();
  // 金色蓋子
  const cap = (y) => { rr(g, cx - rx * 0.55, y - S * 0.045, rx * 1.1, S * 0.09, S * 0.03); g.fillStyle = '#ffcf4a'; g.fill(); g.lineWidth = S * 0.02; g.strokeStyle = '#8a5a06'; g.stroke(); };
  cap(cy - ry); cap(cy + ry);
  // 掛繩 + 流蘇
  g.lineWidth = S * 0.025; g.strokeStyle = '#8a5a06';
  g.beginPath(); g.moveTo(cx, cy - ry - S * 0.045); g.lineTo(cx, S * 0.08); g.stroke();
  g.strokeStyle = hex; g.lineWidth = S * 0.03;
  for (const dx of [-0.04, 0, 0.04]) { g.beginPath(); g.moveTo(cx + S * dx * 0.5, cy + ry + S * 0.045); g.lineTo(cx + S * dx, S * 0.95); g.stroke(); }
}

// ---------------- 烤箱：奶油色的小烤箱，窗戶裡一顆麵包，窗下三格火苗（hp = 已經有幾格火 0–2）----------------
export function paintOven(g, S, hp = 0) {
  const fire = Math.max(0, Math.min(3, hp | 0));
  const m = S * 0.08;
  g.fillStyle = 'rgba(30,15,5,0.35)'; rr(g, m + S * 0.02, S * 0.14 + S * 0.05, S - 2 * m, S * 0.76, S * 0.12); g.fill();
  const gr = g.createLinearGradient(0, S * 0.14, 0, S * 0.9);
  gr.addColorStop(0, '#fff6e6'); gr.addColorStop(0.6, '#ffd9b0'); gr.addColorStop(1, '#e8a878');
  rr(g, m, S * 0.14, S - 2 * m, S * 0.76, S * 0.12); g.fillStyle = gr; g.fill();
  g.lineWidth = S * 0.035; g.strokeStyle = '#7a3e1a'; g.stroke();
  // 旋鈕
  for (const x of [0.3, 0.5, 0.7]) { g.beginPath(); g.arc(S * x, S * 0.23, S * 0.04, 0, Math.PI * 2); g.fillStyle = x === 0.5 ? '#ff7f9e' : '#9a6a4a'; g.fill(); }
  // 窗戶 + 麵包
  rr(g, S * 0.2, S * 0.31, S * 0.6, S * 0.34, S * 0.08);
  const wg = g.createLinearGradient(0, S * 0.31, 0, S * 0.65);
  wg.addColorStop(0, '#5a2a14'); wg.addColorStop(1, fire ? '#d8561e' : '#3a1a0a');
  g.fillStyle = wg; g.fill(); g.lineWidth = S * 0.03; g.strokeStyle = '#7a3e1a'; g.stroke();
  g.beginPath(); g.ellipse(S * 0.5, S * 0.54, S * 0.16, S * 0.08, 0, Math.PI, 0); g.closePath();
  g.fillStyle = '#f2b45e'; g.fill(); g.lineWidth = S * 0.018; g.strokeStyle = '#8a4a12'; g.stroke();
  g.lineWidth = S * 0.014; g.strokeStyle = '#b06a22';
  for (const x of [0.44, 0.5, 0.56]) { g.beginPath(); g.moveTo(S * x, S * 0.49); g.lineTo(S * x + S * 0.02, S * 0.53); g.stroke(); }
  // 窗戶反光
  g.lineWidth = S * 0.025; g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineCap = 'round';
  g.beginPath(); g.moveTo(S * 0.27, S * 0.37); g.lineTo(S * 0.34, S * 0.37); g.stroke();
  // 三格火苗
  for (let i = 0; i < 3; i++) {
    const x = S * (0.32 + i * 0.18), y = S * 0.78, on = i < fire;
    g.beginPath();
    g.moveTo(x, y - S * 0.08);
    g.quadraticCurveTo(x + S * 0.07, y - S * 0.01, x + S * 0.04, y + S * 0.04);
    g.quadraticCurveTo(x, y + S * 0.07, x - S * 0.04, y + S * 0.04);
    g.quadraticCurveTo(x - S * 0.07, y - S * 0.01, x, y - S * 0.08);
    g.closePath();
    if (on) {
      const fg = g.createLinearGradient(0, y - S * 0.08, 0, y + S * 0.06);
      fg.addColorStop(0, '#ffe45a'); fg.addColorStop(1, '#ff5a1f');
      g.fillStyle = fg;
    } else g.fillStyle = 'rgba(122,62,26,0.25)';
    g.fill();
    g.lineWidth = S * 0.016; g.strokeStyle = on ? '#b8340a' : 'rgba(122,62,26,0.5)'; g.stroke();
  }
}

// ================= 第241關起（2026-12，照 Candy Crush 的 Cake Bomb / Jam）=================
// ---------------- 蛋糕炸彈：盤子上一個圓蛋糕（從上面看），切成 8 片，被打一下少一片（hp = 還剩幾片）----------------
// 畫在 S×S 的正方形裡（盤面上是兩格 × 兩格那麼大）；吃掉的那幾片露出盤子和一點蛋糕屑，最後幾片時蛋糕會冒出一點火花
export function paintCake(g, S, hp = 8, total = 8) {
  const n = Math.max(1, total | 0), left = Math.max(0, Math.min(n, hp | 0));
  const cx = S * 0.5, cy = S * 0.5, R = S * 0.39;
  // 影子往右下
  g.fillStyle = 'rgba(70,20,40,0.28)';
  g.beginPath(); g.ellipse(cx + S * 0.035, cy + S * 0.05, S * 0.46, S * 0.44, 0, 0, Math.PI * 2); g.fill();
  // 盤子
  const pg = g.createRadialGradient(cx - S * 0.1, cy - S * 0.12, S * 0.05, cx, cy, S * 0.47);
  pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.8, '#f4eef8'); pg.addColorStop(1, '#d9d0ea');
  g.fillStyle = pg; g.beginPath(); g.arc(cx, cy, S * 0.46, 0, Math.PI * 2); g.fill();
  g.lineWidth = S * 0.018; g.strokeStyle = '#b8a8d6'; g.stroke();
  g.beginPath(); g.arc(cx, cy, S * 0.42, 0, Math.PI * 2); g.lineWidth = S * 0.008; g.strokeStyle = 'rgba(160,140,200,0.6)'; g.stroke();
  // 蛋糕屑（吃掉的地方）
  g.fillStyle = '#f7d9a8';
  for (let i = 0; i < n; i++) {
    if (i < left) continue;
    const a = -Math.PI / 2 + (i + 0.5) * (Math.PI * 2 / n);
    for (const [d, s2] of [[0.5, 0.022], [0.72, 0.016], [0.6, 0.012]]) {
      g.beginPath(); g.arc(cx + Math.cos(a + d * 0.3) * R * d, cy + Math.sin(a + d * 0.3) * R * d, S * s2, 0, Math.PI * 2); g.fill();
    }
  }
  // 還在的每一片：粉紅奶油、外圈一圈白奶油花邊、一顆草莓
  const step = Math.PI * 2 / n;
  for (let i = 0; i < left; i++) {
    const a0 = -Math.PI / 2 + i * step, a1 = a0 + step, am = (a0 + a1) / 2;
    g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, a0, a1); g.closePath();
    const fg = g.createRadialGradient(cx - S * 0.08, cy - S * 0.1, S * 0.03, cx, cy, R);
    fg.addColorStop(0, '#ffd6e6'); fg.addColorStop(0.65, '#ff9cc2'); fg.addColorStop(1, '#f06a9c');
    g.fillStyle = fg; g.fill();
    g.lineWidth = S * 0.012; g.strokeStyle = '#ffffff'; g.stroke();
    // 外圈奶油花
    g.beginPath(); g.arc(cx + Math.cos(am) * R * 0.9, cy + Math.sin(am) * R * 0.9, S * 0.04, 0, Math.PI * 2);
    g.fillStyle = '#fff7fb'; g.fill();
    // 草莓
    const sx = cx + Math.cos(am) * R * 0.6, sy = cy + Math.sin(am) * R * 0.6;
    g.beginPath(); g.moveTo(sx, sy + S * 0.04); g.quadraticCurveTo(sx - S * 0.045, sy, sx - S * 0.025, sy - S * 0.025);
    g.quadraticCurveTo(sx, sy - S * 0.04, sx + S * 0.025, sy - S * 0.025); g.quadraticCurveTo(sx + S * 0.045, sy, sx, sy + S * 0.04);
    g.fillStyle = '#ff3b5c'; g.fill();
    g.fillStyle = '#5fc46e'; g.beginPath(); g.ellipse(sx, sy - S * 0.03, S * 0.02, S * 0.01, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffe6a0';
    for (const [dx, dy] of [[-0.012, -0.004], [0.012, 0.0], [0, 0.016]]) { g.beginPath(); g.arc(sx + S * dx, sy + S * dy, S * 0.004, 0, Math.PI * 2); g.fill(); }
  }
  // 中間：一根小蠟燭（快炸開的時候火比較大）
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, S * 0.07, 0, Math.PI * 2); g.fill();
  g.lineWidth = S * 0.012; g.strokeStyle = '#f7b8cf'; g.stroke();
  g.fillStyle = '#8fd3ff'; rr(g, cx - S * 0.018, cy - S * 0.1, S * 0.036, S * 0.1, S * 0.01); g.fill();
  const big = left <= 2, fh = big ? 0.085 : 0.06;
  g.beginPath(); g.moveTo(cx, cy - S * (0.1 + fh)); g.quadraticCurveTo(cx + S * 0.03, cy - S * 0.115, cx, cy - S * 0.1);
  g.quadraticCurveTo(cx - S * 0.03, cy - S * 0.115, cx, cy - S * (0.1 + fh));
  const flg = g.createLinearGradient(0, cy - S * (0.1 + fh), 0, cy - S * 0.1);
  flg.addColorStop(0, '#ffe45a'); flg.addColorStop(1, '#ff7a1f'); g.fillStyle = flg; g.fill();
  if (big) { g.fillStyle = 'rgba(255,220,90,0.35)'; g.beginPath(); g.arc(cx, cy - S * 0.15, S * 0.07, 0, Math.PI * 2); g.fill(); }
}
// ---------------- 果醬（盤面上的一格）：一抹亮亮的草莓果醬，邊緣不規則，上面有反光和幾顆籽 ----------------
// seed 讓每一格的形狀不太一樣（同一格永遠一樣）
export function paintJamTile(g, S, seed = 0) {
  const rnd = i => { const x = Math.sin((seed + 1) * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
  const cx = S * 0.5, cy = S * 0.5, N = 12;
  g.beginPath();
  for (let i = 0; i <= N; i++) {
    const a = (i % N) / N * Math.PI * 2, rr2 = S * (0.47 + (rnd(i % N) - 0.5) * 0.05);
    const x = cx + Math.cos(a) * rr2 * 1.02, y = cy + Math.sin(a) * rr2 * 1.02;
    if (!i) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath();
  const gr = g.createRadialGradient(cx - S * 0.15, cy - S * 0.18, S * 0.05, cx, cy, S * 0.62);
  gr.addColorStop(0, 'rgba(255,120,150,0.92)'); gr.addColorStop(0.55, 'rgba(232,40,86,0.88)'); gr.addColorStop(1, 'rgba(176,18,60,0.9)');
  g.fillStyle = gr; g.fill();
  g.lineWidth = S * 0.03; g.strokeStyle = 'rgba(150,10,50,0.55)'; g.stroke();
  // 反光
  g.fillStyle = 'rgba(255,255,255,0.55)';
  g.beginPath(); g.ellipse(cx - S * 0.17, cy - S * 0.2, S * 0.12, S * 0.05, -0.6, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(cx + S * 0.22, cy + S * 0.18, S * 0.03, 0, Math.PI * 2); g.fill();
  // 草莓籽
  g.fillStyle = 'rgba(255,224,140,0.9)';
  for (let i = 0; i < 5; i++) {
    const a = rnd(i + 20) * Math.PI * 2, d = S * (0.12 + rnd(i + 40) * 0.24);
    g.beginPath(); g.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, S * 0.014, S * 0.009, a, 0, Math.PI * 2); g.fill();
  }
}
// ---------------- 果醬罐（目標圖示、教學小卡）：玻璃罐裝草莓果醬，紅白格子布蓋子 ----------------
export function paintJamJar(g, S) {
  g.fillStyle = 'rgba(70,20,40,0.28)'; rr(g, S * 0.22, S * 0.3, S * 0.6, S * 0.62, S * 0.14); g.fill();
  // 罐身
  rr(g, S * 0.18, S * 0.26, S * 0.6, S * 0.62, S * 0.14);
  const jg = g.createLinearGradient(S * 0.18, 0, S * 0.78, 0);
  jg.addColorStop(0, '#c4123f'); jg.addColorStop(0.45, '#ff3d6e'); jg.addColorStop(1, '#a50e38');
  g.fillStyle = jg; g.fill();
  g.lineWidth = S * 0.035; g.strokeStyle = '#7a0b2c'; g.stroke();
  // 玻璃反光
  g.fillStyle = 'rgba(255,255,255,0.5)'; rr(g, S * 0.25, S * 0.36, S * 0.07, S * 0.4, S * 0.035); g.fill();
  // 標籤：白色小愛心
  g.fillStyle = '#fff6f9'; rr(g, S * 0.33, S * 0.5, S * 0.3, S * 0.2, S * 0.05); g.fill();
  const hx = S * 0.48, hy = S * 0.585;
  g.beginPath(); g.moveTo(hx, hy + S * 0.05); g.bezierCurveTo(hx - S * 0.08, hy, hx - S * 0.03, hy - S * 0.06, hx, hy - S * 0.015);
  g.bezierCurveTo(hx + S * 0.03, hy - S * 0.06, hx + S * 0.08, hy, hx, hy + S * 0.05); g.fillStyle = '#ff3d6e'; g.fill();
  // 格子布蓋子
  g.save();
  rr(g, S * 0.12, S * 0.12, S * 0.72, S * 0.18, S * 0.06); g.clip();
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S);
  g.fillStyle = 'rgba(255,60,100,0.75)';
  for (let x = 0; x < 8; x += 2) g.fillRect(S * (0.12 + x * 0.09), 0, S * 0.09, S);
  g.fillStyle = 'rgba(255,60,100,0.45)';
  for (let y = 0; y < 3; y += 2) g.fillRect(0, S * (0.12 + y * 0.06), S, S * 0.06);
  g.restore();
  rr(g, S * 0.12, S * 0.12, S * 0.72, S * 0.18, S * 0.06); g.lineWidth = S * 0.03; g.strokeStyle = '#7a0b2c'; g.stroke();
}

// 新機關的碎屑顏色
Object.assign(CRUMBS, {
  cake: () => ['#ff9cc2', '#ffffff', '#ff3b5c'],
  jam: () => ['#ff3d6e', '#c4123f', '#ffd0dc'],
  gate: () => ['#ffd24a', '#ff4f6e', '#ffffff'],
  balloon: () => ['#ff7fae', '#7fd6ff', '#fff1c9'],
  jar: () => ['#ffbe3c', '#ff8fb4', '#fff3c0'],
  surprise: () => ['#e2d3ff', '#7fe8c8', '#ffd84a'],
  lantern: hp => [LANTERN_COLORS[(Math.max(1, hp | 0) - 1) % 4], '#ffcf4a', '#fff3dc'],
  oven: () => ['#ffe45a', '#ff8a3a', '#fff6e6'],
});
