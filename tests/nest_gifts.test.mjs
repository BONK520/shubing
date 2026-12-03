// 過關送薯餅小窩家具：兩邊的對照表要一樣、小窩那邊重複領不會多送（Claude B，2026-12-03）
// 取代小窩 repo 分支 claude/nice-ptolemy-j6ul6h 的 collab/tests/grant_logic.test.mjs（那份是舊的七筆 145～210 關、草稿版的領取程式）。
// 用法（在專案根目錄）：
//   node tests/nest_gifts.test.mjs                               # 從 GitHub 讀小窩 main 的 js/eggdata.js、js/eggfar.js
//   node tests/nest_gifts.test.mjs ../shubing-nest/js/eggdata.js # 用本機的小窩檔（eggfar.js 用同一個資料夾的）
// 小窩的檔只讀，在 node 的 vm 裡跑它的 egmGiftPending / egmGiftGrant（家具的 SVG 不會被呼叫）。
// eggfar.js（B 的七批，第 145～210 關）在小窩照順序接在 eggdata.js 後面，把那七件推進 EGM_GIFTS，這裡也一起載。
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const NEST_RAW = 'https://raw.githubusercontent.com/CharronYap/shubing-nest/main/js/';
const nestFile = async f => process.argv[2] ? fs.readFileSync(path.join(path.dirname(process.argv[2]), f), 'utf8') : await (await fetch(NEST_RAW + f)).text();
const nestSrc = (process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : await nestFile('eggdata.js')) + '\n;\n' + await nestFile('eggfar.js');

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

t('蛋蛋島的表是七批共三十二筆', () => assert.equal(NEST_GIFTS.map(row).join('\n'), [
  'egg-docksign-15|15|蛋蛋碼頭|egm_docksign|蛋蛋碼頭路標',
  'egg-doghouse-20|20|毛毛村|egm_doghouse|毛毛村狗屋',
  'egg-chocotree-25|25|果樹林|egm_chocotree|巧克力果樹',
  'egg-castletower-30|30|薯餅城堡|egm_castletower|薯餅城堡塔樓櫃',
  'egg-lighthouse-35|35|海邊|egm_lighthouse|海邊站燈塔',
  'egg-chocobox-40|40|甜點|egm_chocobox|甜點站巧克力櫃',
  'egg-birdhouse-45|45|天空|egm_birdhouse|天空站氣球鳥屋',
  'egg-tuliplamp-50|50|花園|egm_tuliplamp|花園站鬱金香燈',
  'egg-dollhouse-55|55|玩具屋|egm_dollhouse|玩具屋站娃娃屋櫃',
  'egg-trophy-60|60|大冒險|egm_trophy|大冒險站獎盃架',
  'egg-coaster-70|70|遊樂園|egm_coaster|遊樂園站雲霄飛車架',
  'egg-owllamp-75|75|森林|egm_owllamp|森林站貓頭鷹燈',
  'egg-miclamp-80|80|音樂會|egm_miclamp|音樂會站麥克風燈',
  'egg-treasure-85|85|海底|egm_treasure|海底站寶箱',
  'egg-ufolamp-90|90|宇宙|egm_ufolamp|宇宙站幽浮燈',
  'egg-towerrack-95|95|城市|egm_towerrack|城市站高塔杯架',
  'egg-fireworklamp-100|100|終極冒險|egm_fireworklamp|終極冒險站煙火燈',
  'egg-windupbunny-105|105|玩具工廠|egm_windupbunny|玩具工廠站發條兔',
  'egg-timeclock-110|110|鐘錶店|egm_timeclock|鐘錶店站時光機座鐘',
  'egg-gemcart-115|115|糖果礦坑|egm_gemcart|糖果礦坑站寶石礦車',
  'egg-meltpot-120|120|巧克力工坊|egm_meltpot|巧克力工坊融化鍋',
  'egg-gifttower-125|125|禮物包裝室|egm_gifttower|禮物包裝室禮物塔',
  'egg-starchimney-130|130|夢幻工廠|egm_starchimney|夢幻工廠站星星煙囪燈',
  'egg-signallamp-135|135|星光車站|egm_signallamp|星光車站號誌燈',
  'egg-basketplanter-140|140|熱氣球草原|egm_basketplanter|熱氣球草原吊籃花台',
  'egg-honey-145|145|蜂蜜森林|egm_hivelamp|蜂巢燈',
  'egg-aqua-170|170|水族館|egm_jellylamp|水母燈',
  'egg-dino-175|175|恐龍谷|egm_dinoshelf|恐龍谷展示架',
  'egg-library-185|185|圖書館|egm_readchair|閱讀椅',
  'egg-bread-190|190|麵包店|egm_breadoven|麵包窯',
  'egg-art-195|195|美術教室|egm_easel|畫架',
  'egg-moon-210|210|月亮島|egm_moonlamp|月亮島夜燈',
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
t('開始卡只有第 15～140 關每章最後一關（雪地不送）、B 的七章章末關有提示', () => {
  const on = []; for (let i = 1; i <= 400; i++) if (nestGiftOf(i)) on.push(i);
  assert.equal(on.join(), '15,20,25,30,35,40,45,50,55,60,70,75,80,85,90,95,100,105,110,115,120,125,130,135,140,145,170,175,185,190,195,210');
  assert.equal(nestGiftOf('20').name, '毛毛村狗屋');   // 關卡 id 是字串也對得到
});
// B 的七批（145～210 關）：小窩 NEST_V 1203-29 上線；2026-12-04 使用者：「蛋蛋島那邊的 NEST_GIFTS 也幫我改」，提示也打開。
t('第 145～210 關那七批兩邊都有，蛋蛋島有提示', () => {
  const x = nest();
  for (const [lv, id] of [[145, 'egg-honey-145'], [170, 'egg-aqua-170'], [175, 'egg-dino-175'], [185, 'egg-library-185'], [190, 'egg-bread-190'], [195, 'egg-art-195'], [210, 'egg-moon-210']]) {
    assert.equal(nestGiftOf(lv).id, id); assert.ok(x.EGM_GIFTS.some(g => g.id === id), id);
  }
});
t('第 210 關有星星送月亮島夜燈', () => assert.equal(ids(nest().egmGiftPending({ '210': 3 })), 'egg-moon-210'));
t('沒過關不送', () => assert.equal(nest().egmGiftPending({ 14: 3, 19: 3, 24: 3, 29: 3, 34: 3, 39: 3, 44: 3, 49: 3 }).length, 0));
t('第 45 關有星星送氣球鳥屋', () => assert.equal(ids(nest().egmGiftPending({ '45': 1 })), 'egg-birdhouse-45'));
t('第 15 關有星星送路標（數字 key）', () => assert.equal(ids(nest().egmGiftPending({ 15: 1 })), 'egg-docksign-15'));
t('第 30 關有星星送塔樓櫃（Firestore 的字串 key）', () => assert.equal(ids(nest().egmGiftPending({ '30': 2 })), 'egg-castletower-30'));
t('0 星不算過關', () => assert.equal(nest().egmGiftPending({ 15: 0, 20: 0 }).length, 0));
t('壞資料不會壞', () => { const x = nest(); assert.equal(x.egmGiftPending(null).length, 0); assert.equal(x.egmGiftPending({ 25: 'x' }).length, 0); });
t('八章都過送八件', () => assert.equal(nest().egmGiftPending({ 15: 3, 20: 3, 25: 1, 30: 2, 35: 3, 40: 1, 45: 2, 50: 3 }).length, 8));
t('三十二章都過送三十二件', () => assert.equal(nest().egmGiftPending(Object.fromEntries(NEST_GIFTS.map(g => [g.level, 1]))).length, 32));
t('雪地（第 65 關）不送', () => { assert.equal(nestGiftOf(65), null); assert.equal(nest().egmGiftPending({ 65: 3 }).length, 0); });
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
t('前兩批領完、後面還沒過：還要再讀；三十二件都領完就不用再讀', () => {
  const x = nest(), all = Object.fromEntries(NEST_GIFTS.map(g => [g.level, 3])); assert.equal(x.egmGiftLeft(), true);
  x.egmGiftGrant(x.egmGiftPending({ 15: 3, 20: 3, 25: 3, 30: 3 }));
  assert.equal(x.egmGiftLeft(), true);
  x.egmGiftGrant(x.egmGiftPending({ 35: 3, 40: 3, 45: 3, 50: 3 }));
  assert.equal(x.egmGiftLeft(), true);
  x.egmGiftGrant(x.egmGiftPending(all));
  assert.equal(x.egmGiftLeft(), false); assert.equal(x.egmGiftPending(all).length, 0);
});
t('小窩不認得的家具不送', () => assert.equal(nest(false).egmGiftPending({ 15: 3 }).length, 0));
t('小窩的通知用同一個名字', () => assert.equal(nest().egmGiftText(NEST_GIFTS[0]), '蛋蛋島的蛋蛋碼頭過關了，寄來「蛋蛋碼頭路標」！在家具收納架裡。'));
console.log(`${n} passed`);
