// 初始化数据库
const fs = require('fs');
const path = require('path');
const JSONDatabase = require('./json-db');

const dbPath = path.join(__dirname, '../data/topics.json');

// 确保目录存在
const dir = path.dirname(dbPath);
if (!fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const db = new JSONDatabase(dbPath);

// 插入示例数据
const sampleTopics = [
  { topic: '樱花人像', source: 'xiaohongshu', hot_score: 95, tags: '樱花,春天,日系,人像' },
  { topic: '电影感情绪片', source: 'xiaohongshu', hot_score: 88, tags: '电影感,情绪,人像,氛围' },
  { topic: '蓝调时刻摄影', source: 'xiaohongshu', hot_score: 82, tags: '蓝调,日落,城市,情绪' },
  { topic: '古风汉服写真', source: 'xiaohongshu', hot_score: 78, tags: '古风,汉服,国风,人像' },
  { topic: '咖啡馆氛围感', source: 'xiaohongshu', hot_score: 75, tags: '咖啡,文艺,日常,日系' },
  { topic: '逆光发丝发光', source: 'xiaohongshu', hot_score: 90, tags: '逆光,发丝,发光,人像' },
  { topic: '雨天情绪片', source: 'xiaohongshu', hot_score: 72, tags: '雨天,情绪,氛围,人像' },
  { topic: '江滩日落剪影', source: 'xiaohongshu', hot_score: 80, tags: '日落,剪影,江滩,氛围' },
  { topic: '昙华林文艺风', source: 'xiaohongshu', hot_score: 68, tags: '昙华林,文艺,街拍,复古' },
  { topic: '春日氛围感拍照', source: 'douyin', hot_score: 92, tags: '春天,氛围,拍照,人像' },
  { topic: '如何拍出电影感', source: 'douyin', hot_score: 85, tags: '电影感,拍摄技巧,教程' },
  { topic: '手机拍大片', source: 'douyin', hot_score: 88, tags: '手机摄影,教程,技巧' }
];

let count = 0;
sampleTopics.forEach(t => {
  if (db.addTopic(t)) {
    count++;
  }
});

console.log(`数据库初始化完成，新增 ${count} 条话题`);
console.log(`当前话题总数: ${db.getTopics(30).length}`);
