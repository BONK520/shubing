// 方塊清單（SPEC §2.1）。kind = 在 PIECES 裡的索引；彩色炸彈的 kind 是 -1。
// 之後換成自己掃描的玩具：用同一個 id 放新檔案，或直接改這份清單。
// color = 底座（果凍糖果）的顏色：八種是完全不撞色的高飽和色（紫、橘、金黃、綠、寶藍、桃紅、正紅、湖水綠），
//         玩偶照片本身顏色比較柔和，靠底座的顏色一眼分出誰是誰；也不跟冰藍色的果凍格撞色
export const PIECES = [
  { id: 'dog',     name: '皮蛋',     color: '#7b3ff2', scan: true  },  // 深邃亮紫（灰黑色的皮蛋在亮紫上最清楚）
  { id: 'sloth',   name: '薯餅',     color: '#ff7a12', scan: true  },  // 鮮明橘
  { id: 'egg',     name: '蛋黃哥',   color: '#ffc81a', scan: true  },  // 鮮豔金黃
  { id: 'piggy',   name: '火腿',     color: '#18c25a', scan: false, photo: true },  // 亮翠綠（粉白色的火腿（存錢豬）在綠底上最清楚）
  { id: 'nyanko',  name: '貓咪老師', color: '#2563eb', scan: true  },  // 濃郁寶藍（白貓在寶藍上一眼就看到）
  { id: 'moodeng', name: '彈跳豬',   color: '#ff3fb0', scan: false, photo: true },  // 桃紅
  { id: 'snoopy',  name: '史努比',   color: '#e8263c', scan: false, photo: true },  // 正紅（白狗在紅底上最清楚）
  // 2026-12-14 新加：鴨比，3D 掃描的鴨嘴獸（趴著的奶油色鴨嘴獸、咖啡色嘴巴）。湖水綠跟亮翠綠（火腿）比較接近，關卡不要讓兩隻一起出現
  { id: 'platypus', name: '鴨比',   color: '#0aa3a3', scan: true  },  // 湖水綠（奶油色的鴨比在深一點的湖水綠上最清楚）
];
export const TRIO = { id: 'trio', name: '三寶合照' };           // the color bomb picture
export const spritePath = id => `assets/sprites/${id}.png`;
export const spinPath   = id => `assets/sprites/${id}_spin.webp`;
export const SPIN = { frames: 24, cols: 6, rows: 4, size: 192 };
export const glbPath    = id => `assets/models/${id}.glb`;
export const usdzPath   = id => `assets/models/${id}.usdz`;
