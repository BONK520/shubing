// 過關送薯餅小窩家具：兩邊的對照表要一樣、小窩那邊重複領不會多送（Claude B，2026-12-03）
// 取代小窩 repo 分支 claude/nice-ptolemy-j6ul6h 的 collab/tests/grant_logic.test.mjs（那份是舊的七筆 145～210 關、草稿版的領取程式）。
// 用法（在專案根目錄）：
//   node tests/nest_gifts.test.mjs                               # 從 GitHub 讀小窩 main 的 js/eggdata.js
//   node tests/nest_gifts.test.mjs ../shubing-nest/js/eggdata.js # 用本機的小窩檔
// 小窩的檔只讀，在 node 的 vm 裡跑它的 egmGiftPending / egmGiftGrant（家具的 SVG 不會被呼叫）。
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const NEST_URL = 'https://raw.githubusercontent.com/CharronYap/shubing-nest/main/js/eggdata.js';
const nestSrc = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : await (await fetch(NEST_URL)).text();

// 蛋蛋島這邊：cosmetics.js 沒有 import，直接用 data: URL 載入
const cosSrc = fs.readFileSync(path.join(ROOT, 'js/cosmetics.js'), 'utf8');
const { NEST_GIFTS, nestGiftOf } = await import('data:text/javascript;base64,' + Buffer.from(cosSrc).toString('base64'));

// 小窩那邊：每次給一份新的全域（S、FURN、FURN_OWN、save），跑 eggdata.js，拿出過關送的函式
function nest(furnKnown = true) {
  const ctx = { console, S: {}, FURN: {}, ROOM_FURN: {}, FURN_OWN: {}, saves: 0 };
  ctx.save = () => { ctx.saves++; };
  vm.createContext(ctx);
  vm.runInContext(nestSrc + '\n;globalThis.__x = { EGM_GIFTS, egmGiftPending, egmGiftGrant, egmGiftLeft, egmGiftText };', ctx);
  if (!furnKnown) ctx.FURN = {};
  return Object.assign(ctx.__x, { ctx });
}

// 地圖上每一章的名字和關卡範圍（mapart.js 的 CHAPTERS）
const mapSrc = fs.readFileSync(path.join(ROOT, 'js/mapart.js'), 'utf8');
const chapters = [...mapSrc.matchAll(/\{ name: '([^']+)', from: (\d+), to: (\d+)/g)].map(m => ({ name: m[1], from: +m[2], to: +m[3] }));

let n = 0; const t = (name, f) => { f(); n++; console.log('ok', name); };
const ids = l => l.map(x => x.id).join(',');
const row = x => `${x.id}|${x.level}|${x.chapter}|${x.furn}|${x.name}`;

t('蛋蛋島的表是兩批共八筆', () => assert.equal(NEST_GIFTS.map(row).join('\n'), [
  'egg-docksign-15|15|蛋蛋碼頭|egm_docksign|蛋蛋碼頭路標',
  'egg-doghouse-20|20|毛毛村|egm_doghouse|毛毛村狗屋',
  'egg-chocotree-25|25|果樹林|egm_chocotree|巧克力果樹',
  'egg-castletower-30|30|薯餅城堡|egm_castletower|薯餅城堡塔樓櫃',
  'egg-lighthouse-35|35|海邊|egm_lighthouse|海邊站燈塔',
  'egg-chocobox-40|40|甜點|egm_chocobox|甜點站巧克力櫃',
  'egg-birdhouse-45|45|天空|egm_birdhouse|天空站氣球鳥屋',
  'egg-tuliplamp-50|50|花園|egm_tuliplamp|花園站鬱金香燈',
].join('\n')));
t('兩邊的表一字不差（id、關卡、章名、家具 id、家具名字）', () => {
  const sort = l => [...l].map(row).sort().join('\n');   // 小窩的陣列在 vm 裡，原型不同，比字串
  assert.equal(sort(nest().EGM_GIFTS), sort(NEST_GIFTS));
});
t('小窩那邊每件家具都有定義', () => { const x = nest(); NEST_GIFTS.forEach(g => assert.ok(x.ctx.FURN[g.furn], g.furn)); });
t('每一筆都是那一章的最後一關，章名跟地圖一樣', () => NEST_GIFTS.forEach(g => {
  const c = chapters.find(c => c.from <= g.level && g.level <= c.to);
  assert.ok(c, '找不到第 ' + g.level + ' 關的章');
  assert.equal(c.to, g.level); assert.equal(c.name, g.chapter);
}));
t('開始卡只有第 15、20、25、30、35、40、45、50 關有提示', () => {
  const on = []; for (let i = 1; i <= 400; i++) if (nestGiftOf(i)) on.push(i);
  assert.equal(on.join(), '15,20,25,30,35,40,45,50');
  assert.equal(nestGiftOf('20').name, '毛毛村狗屋');   // 關卡 id 是字串也對得到
});
// 小窩 main 的 js/eggfar.js 會把 B 的七批（145～210 關）再推進 EGM_GIFTS；這裡只載 eggdata.js，所以小窩這邊也是八筆。
// 那七批使用者還沒決定，蛋蛋島先不放提示。
t('第 145～210 關那七批蛋蛋島不放提示', () => {
  for (const old of ['egg-dino-175', 'egg-moon-210', 'egg-honey-145', 'egg-bread-190', 'egg-library-185', 'egg-art-195', 'egg-aqua-170'])
    assert.ok(!NEST_GIFTS.some(g => g.id === old) && !nest().EGM_GIFTS.some(g => g.id === old), old);
  for (const lv of [145, 170, 175, 185, 190, 195, 210]) assert.equal(nestGiftOf(lv), null);
});
t('沒過關不送', () => assert.equal(nest().egmGiftPending({ 14: 3, 19: 3, 24: 3, 29: 3, 34: 3, 39: 3, 44: 3, 49: 3 }).length, 0));
t('第 45 關有星星送氣球鳥屋', () => assert.equal(ids(nest().egmGiftPending({ '45': 1 })), 'egg-birdhouse-45'));
t('第 15 關有星星送路標（數字 key）', () => assert.equal(ids(nest().egmGiftPending({ 15: 1 })), 'egg-docksign-15'));
t('第 30 關有星星送塔樓櫃（Firestore 的字串 key）', () => assert.equal(ids(nest().egmGiftPending({ '30': 2 })), 'egg-castletower-30'));
t('0 星不算過關', () => assert.equal(nest().egmGiftPending({ 15: 0, 20: 0 }).length, 0));
t('壞資料不會壞', () => { const x = nest(); assert.equal(x.egmGiftPending(null).length, 0); assert.equal(x.egmGiftPending({ 25: 'x' }).length, 0); });
t('八章都過送八件', () => assert.equal(nest().egmGiftPending({ 15: 3, 20: 3, 25: 1, 30: 2, 35: 3, 40: 1, 45: 2, 50: 3 }).length, 8));
t('重複領不會多送（同一台再跑一次）', () => {
  const x = nest(), stars = { 15: 3, 20: 1 };
  const a = x.egmGiftGrant(x.egmGiftPending(stars), 111);
  const b = x.egmGiftGrant(x.egmGiftPending(stars), 222);
  assert.equal(a.length, 2); assert.equal(b.length, 0);
  assert.deepEqual({ ...x.ctx.FURN_OWN }, { egm_docksign: 1, egm_doghouse: 1 });
  assert.deepEqual({ ...x.ctx.S.album.cg }, { 'egg-docksign-15': 111, 'egg-doghouse-20': 111 });
  assert.equal(x.ctx.saves, 1);
});
t('領過一件，後來的過關只送新的', () => {
  const x = nest();
  x.egmGiftGrant(x.egmGiftPending({ 15: 3 }), 1);
  assert.equal(ids(x.egmGiftPending({ 15: 3, 20: 3 })), 'egg-doghouse-20');
});
t('第一批領完、第二批還沒過：還要再讀；八件都領完就不用再讀', () => {
  const x = nest(), all = { 15: 3, 20: 3, 25: 3, 30: 3, 35: 3, 40: 3, 45: 3, 50: 3 }; assert.equal(x.egmGiftLeft(), true);
  x.egmGiftGrant(x.egmGiftPending({ 15: 3, 20: 3, 25: 3, 30: 3 }));
  assert.equal(x.egmGiftLeft(), true);
  x.egmGiftGrant(x.egmGiftPending(all));
  assert.equal(x.egmGiftLeft(), false); assert.equal(x.egmGiftPending(all).length, 0);
});
t('小窩不認得的家具不送', () => assert.equal(nest(false).egmGiftPending({ 15: 3 }).length, 0));
t('小窩的通知用同一個名字', () => assert.equal(nest().egmGiftText(NEST_GIFTS[0]), '蛋蛋島的蛋蛋碼頭過關了，寄來「蛋蛋碼頭路標」！在家具收納架裡。'));
console.log(`${n} passed`);
