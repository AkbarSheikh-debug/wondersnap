// Việt Nam: cờ đỏ sao vàng, Landmark 81, và một trái tim có tên ở giữa.
// Groups marked `reveal` stay invisible until the model is pulled apart.
import { line, polyline, quad, tri, boxSurface, boxEdges, paramSurface, TAU } from '../lib/sampling.js';
import { linspace } from '../lib/vec.js';
import { G } from './engines.js';

// ---------------------------------------------------------------- stroke font (cell: 4 wide x 6 tall)
const arc = [[4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0], [3, 0], [4, 1]];
const O = [[[1, 0], [0, 1], [0, 5], [1, 6], [3, 6], [4, 5], [4, 1], [3, 0], [1, 0]]];
const U = [[[0, 6], [0, 1], [1, 0], [3, 0], [4, 1], [4, 6]]];
const A = [[[0, 0], [2, 6], [4, 0]], [[0.8, 2.2], [3.2, 2.2]]];
const I = [[[2, 0], [2, 6]], [[1, 0], [3, 0]], [[1, 6], [3, 6]]];
const hat = [[1, 6.8], [2, 7.8], [3, 6.8]];
const horn = [[4, 5.4], [5, 6.2], [4.8, 7]];
const FONT = {
  A, I, O, U,
  B: [[[0, 0], [0, 6], [3, 6], [4, 5], [4, 4], [3, 3], [0, 3]], [[3, 3], [4, 2], [4, 1], [3, 0], [0, 0]]],
  C: [arc],
  G: [[...arc, [4, 3], [2.3, 3]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3], [4, 3]]],
  L: [[[0, 6], [0, 0], [4, 0]]],
  N: [[[0, 0], [0, 6], [4, 0], [4, 6]]],
  S: [[[4, 5], [3, 6], [1, 6], [0, 5], [0, 4], [1, 3], [3, 3], [4, 2], [4, 1], [3, 0], [1, 0], [0, 1]]],
  T: [[[0, 6], [4, 6]], [[2, 6], [2, 0]]],
  Y: [[[0, 6], [2, 3], [4, 6]], [[2, 3], [2, 0]]],
  'Ĩ': [...I, [[0.8, 7], [1.6, 7.7], [2.4, 7], [3.2, 7.7]]],
  'Ô': [...O, hat],
  'Â': [...A, hat],
  'Ơ': [...O, horn],
  'Ư': [...U, horn],
  'Ọ': [...O, [[1.7, -1.4], [2.3, -1.4], [2.3, -2], [1.7, -2], [1.7, -1.4]]],
};
/** Text centred on (cx, cy) at depth z; `h` = capital height. */
function text(str, cx, cy, z, h, r, density) {
  const k = h / 6, adv = 5.8 * k, x0 = cx - (str.length * adv - 1.8 * k) / 2, out = [];
  [...str].forEach((ch, i) => {
    for (const s of FONT[ch] || []) out.push(polyline(s.map(([x, y]) => [x0 + i * adv + x * k, cy - h / 2 + y * k, z]), r, density));
  });
  return out;
}

const RED = [1.0, 0.1, 0.08], GOLD = [1.0, 0.82, 0.1], WHITE = [1.0, 0.97, 0.9];

// ============================================================ FLAG (3:2, the star's radius is 1/5 of the width)
function flag() {
  const R = 60, r = R * 0.382, Z = 5;
  const at = (rad, a, z = Z) => [rad * Math.cos(a), rad * Math.sin(a), z];
  const angle = (i) => Math.PI / 2 - (i * TAU) / 5;
  const inStar = (x, y) => {
    const d = ((((Math.atan2(y, x) - Math.PI / 2) % (TAU / 5)) + TAU / 5) % (TAU / 5));
    const a = Math.min(d, TAU / 5 - d);      // angle from the nearest tip
    return Math.hypot(x, y) < (R * r * Math.sin(Math.PI / 5)) / (r * Math.sin(Math.PI / 5 - a) + R * Math.sin(a));
  };
  const cloth = [quad([-150, -100, 0], [150, -100, 0], [150, 100, 0], [-150, 100, 0], 0.35, (x, y) => !inStar(x, y)),
    polyline([[-150, -100, 0], [150, -100, 0], [150, 100, 0], [-150, 100, 0]], 0.5, 1.5, true)];
  const words = ['SĨ', 'NÔNG', 'CÔNG', 'THƯƠNG', 'BINH'];
  const names = ['Sĩ · trí thức', 'Nông · nông dân', 'Công · công nhân', 'Thương · thương nhân', 'Binh · người lính'];
  const info = ['Văn Miếu 1070: trọng việc học', 'Văn minh lúa nước ngàn đời', 'Xây dựng đất nước', 'Thương cảng Hội An xưa', 'Điện Biên Phủ 1954'];
  // where each word lands when the star is pulled apart
  const spot = [[0, 100], [112, 36], [80, -92], [-80, -92], [-112, 36]];
  const groups = [G('Nền đỏ', RED, [0, 0, -90], 0, cloth, { info: 'cách mạng, máu các anh hùng' })];
  words.forEach((w, i) => {
    const a = angle(i), tip = at(R, a), right = at(r, a - Math.PI / 5), left = at(r, a + Math.PI / 5), c = [0, 0, Z];
    const off = [62 * Math.cos(a), 62 * Math.sin(a), 30];
    groups.push(G(names[i], GOLD, off, 0.1, [tri(c, left, tip, 1.6), tri(c, tip, right, 1.6),
      polyline([c, left, tip, right], 0.3, 4, true)], { info: info[i] }));
    // the word waits, hidden, at the middle of its point
    const home = at(R * 0.42, a, Z + 2), to = spot[i];
    groups.push(G(names[i] + ' (upper)', WHITE, [to[0] * 1.15 - home[0], to[1] * 1.15 - home[1], 75], 0.15,
      text(w, home[0], home[1], home[2], 14, 0.5, 9), { showLabel: false, reveal: true }));
  });
  return groups;
}

// ============================================================ LANDMARK 81 (metres; illustrative interior)
function landmark() {
  const y0 = -230;                                                    // ground
  // bundle of square tubes [x, z, height]: the tallest in the middle
  const tubes = [];
  [[210, 250, 280, 230], [290, 370, 400, 300], [330, 395, 385, 270], [240, 320, 300, 200]].forEach((row, iz) => {
    row.forEach((h, ix) => tubes.push([(ix - 1.5) * 17, (iz - 1.5) * 17, h]));
  });
  const shell = (keep) => tubes.filter(keep).flatMap(([x, z, h]) => [
    boxEdges([x, y0 + 25 + (h - 25) / 2, z], [15, h - 25, 15], 0.2, 2.2),
    boxSurface([x, y0 + 25 + (h - 25) / 2, z], [15, h - 25, 15], 0.12),
  ]);
  const core = [boxSurface([0, y0 + 195, 0], [22, 390, 22], 0.5), boxEdges([0, y0 + 195, 0], [22, 390, 22], 0.3, 4)];
  const lifts = [];
  for (const x of [-6, 6]) for (const z of [-6, 6]) {
    lifts.push(line([x, y0, z], [x, y0 + 390, z], 0.2, 5));
    lifts.push(boxEdges([x, y0 + 80 + (x + 6) * 12 + (z + 6) * 6, z], [6, 10, 6], 0.2, 8));
  }
  const floors = (from, to) => linspace(from, to, Math.max(2, Math.round((to - from) / 11))).flatMap((y) =>
    [boxEdges([0, y0 + y, 0], [y < 240 ? 66 : 48, 0.5, y < 240 ? 66 : 48], 0.2, 1.8)]);
  const belts = [105, 215, 320].flatMap((y) => [boxEdges([0, y0 + y, 0], [60, 8, 60], 0.3, 5),
    ...[-1, 1].flatMap((s) => [line([0, y0 + y - 4, 0], [s * 30, y0 + y + 4, 30], 0.3, 6), line([0, y0 + y - 4, 0], [s * 30, y0 + y + 4, -30], 0.3, 6)])]);
  const spire = [line([-8, y0 + 400, -8], [0, y0 + 461, 0], 0.4, 8), line([8, y0 + 400, -8], [0, y0 + 461, 0], 0.4, 8),
    line([-8, y0 + 400, 8], [0, y0 + 461, 0], 0.4, 8), line([8, y0 + 400, 8], [0, y0 + 461, 0], 0.4, 8)];
  const podium = [boxSurface([0, y0 + 12, 0], [130, 24, 100], 0.2), boxEdges([0, y0 + 12, 0], [130, 24, 100], 0.3, 3)];
  const piles = [boxSurface([0, y0 - 5, 0], [100, 9, 80], 0.5)];
  for (const x of linspace(-40, 40, 6)) for (const z of linspace(-30, 30, 4)) piles.push(line([x, y0 - 10, z], [x, y0 - 75, z], 0.8, 3));
  const BLUE = [0.3, 0.75, 1.0];
  return [
    G('Vỏ kính (trái)', BLUE, [-125, 0, 20], 0, shell(([x]) => x < 0), { info: 'bó ống vuông, gợi bó tre' }),
    G('Vỏ kính (phải)', BLUE, [125, 0, 20], 0, shell(([x]) => x > 0), { info: 'cao 461,3 m · 81 tầng' }),
    G('Chóp tháp', [1.0, 0.9, 0.4], [0, 80, 0], 0.05, spire, { info: 'đỉnh cao của Sài Gòn' }),
    G('Đài quan sát', [1.0, 0.55, 0.9], [0, 65, 40], 0.15, floors(345, 390), { info: 'các tầng trên cùng' }),
    G('Khách sạn', [1.0, 0.7, 0.2], [0, 35, 85], 0.2, floors(245, 335), { info: 'nhóm tầng cao' }),
    G('Căn hộ', [0.4, 1.0, 0.55], [0, 0, 110], 0.25, floors(35, 235), { info: 'phần lớn thân tháp' }),
    G('Dầm chuyển', [1.0, 0.35, 0.25], [0, 10, -110], 0.3, belts, { info: 'đai cứng chống gió' }),
    G('Lõi bê tông', [0.9, 0.93, 1.0], [0, 0, 0], 0.3, core, { info: 'xương sống chịu lực' }),
    G('Thang máy', [0.2, 1.0, 1.0], [70, 0, 120], 0.35, lifts, { info: 'chạy trong lõi' }),
    G('Khối đế', [0.7, 0.55, 1.0], [-120, -20, 60], 0.1, podium, { info: 'trung tâm thương mại' }),
    G('Móng cọc', [0.85, 0.6, 0.4], [0, -70, 0], 0.15, piles, { info: 'cắm sâu vào nền đất yếu' }),
  ];
}

// ============================================================ HEART with a name inside
function loveHeart() {
  const S = 7.5;
  const pt = (u, v) => {          // u around the outline, v from back (-) to front (+)
    const c = Math.cos(v);
    return [S * 16 * Math.sin(u) ** 3 * c,
      S * (13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u) + 2.5) * c,
      S * 6 * Math.sin(v)];
  };
  const half = (u0, u1) => [paramSurface(pt, u0, u1, -Math.PI / 2, Math.PI / 2, { density: 0.5, gu: 40, gv: 20 }),
    polyline(linspace(u0, u1, 80).map((u) => pt(u, 0)), 1, 3)];
  const name = [...text('LƯƠNG', 0, 38, 0, 30, 1, 14), ...text('NGỌC HÂN', 0, -14, 0, 24, 1, 14)];
  const PINK = [1.0, 0.2, 0.4];
  return [
    G('Nửa trái tim của anh', PINK, [-150, 0, 0], 0, half(Math.PI, TAU), { showLabel: false }),
    G('Nửa trái tim của em', PINK, [150, 0, 0], 0, half(0, Math.PI), { showLabel: false }),
    G('Tên', [1.0, 0.9, 0.95], [0, 0, 20], 0.2, name, { showLabel: false, reveal: true }),
  ];
}

export const VIETNAM = [
  { name: 'Cờ Việt Nam', groups: flag, color: RED, tilt: 0, viewYaw: 0, front: true, fact: 'Cờ đỏ sao vàng · quốc kỳ từ 1945' },
  { name: 'Landmark 81', groups: landmark, color: [0.35, 0.75, 1.0], tilt: 4, viewYaw: 0.35, front: true, fact: '461,3 m · TP.HCM · khánh thành 2018' },
  { name: 'Trái tim của tôi', groups: loveHeart, color: [1.0, 0.2, 0.4], tilt: 0, viewYaw: 0, front: true, pulse: { bpm: 72, amp: 0.05 }, fact: 'Xoè tay để xem bên trong ♥' },
];
