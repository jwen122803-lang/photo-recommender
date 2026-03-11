// 热点爬虫 - 使用 JSON 存储
const axios = require('axios');
const path = require('path');
const JSONDatabase = require('./json-db');

class TopicCrawler {
  constructor(dbPath) {
    this.db = new JSONDatabase(dbPath);
  }

  async crawlXiaohongshu() {
    const mockTopics = [
      { topic: '樱花人像', hot_score: 95, tags: '樱花,春天,日系,人像' },
      { topic: '电影感情绪片', hot_score: 88, tags: '电影感,情绪,人像,氛围' },
      { topic: '蓝调时刻摄影', hot_score: 82, tags: '蓝调,日落,城市,情绪' },
      { topic: '古风汉服写真', hot_score: 78, tags: '古风,汉服,国风,人像' },
      { topic: '咖啡馆氛围感', hot_score: 75, tags: '咖啡,文艺,日常,日系' },
      { topic: '逆光发丝发光', hot_score: 90, tags: '逆光,发丝,发光,人像' },
      { topic: '雨天情绪片', hot_score: 72, tags: '雨天,情绪,氛围,人像' },
      { topic: '江滩日落剪影', hot_score: 80, tags: '日落,剪影,江滩,氛围' },
      { topic: '昙华林文艺风', hot_score: 68, tags: '昙华林,文艺,街拍,复古' },
      { topic: '东湖绿道骑行', hot_score: 65, tags: '东湖,骑行,运动,清新' }
    ];
    
    return mockTopics.map(t => ({
      ...t,
      source: 'xiaohongshu'
    }));
  }

  async crawlDouyin() {
    const mockTopics = [
      { topic: '春日氛围感拍照', hot_score: 92, tags: '春天,氛围,拍照,人像' },
      { topic: '如何拍出电影感', hot_score: 85, tags: '电影感,拍摄技巧,教程' },
      { topic: '手机拍大片', hot_score: 88, tags: '手机摄影,教程,技巧' },
      { topic: '古风变装挑战', hot_score: 76, tags: '古风,变装,汉服,挑战' },
      { topic: '夜景人像技巧', hot_score: 79, tags: '夜景,人像,补光,技巧' },
      { topic: '闺蜜拍照姿势', hot_score: 73, tags: '闺蜜,拍照姿势,人像' },
      { topic: '氛围感转场', hot_score: 81, tags: '转场,视频,氛围,技巧' },
      { topic: '日系胶片感调色', hot_score: 77, tags: '日系,胶片,调色,后期' }
    ];
    
    return mockTopics.map(t => ({
      ...t,
      source: 'douyin'
    }));
  }

  async saveTopics(topics) {
    let count = 0;
    for (const topic of topics) {
      if (this.db.addTopic(topic)) {
        count++;
      }
    }
    return count;
  }

  async cleanOldTopics() {
    return this.db.cleanOldTopics(21);
  }

  async run() {
    console.log('开始抓取热点话题...');
    
    const xhsTopics = await this.crawlXiaohongshu();
    const dyTopics = await this.crawlDouyin();
    const allTopics = [...xhsTopics, ...dyTopics];
    
    const saved = await this.saveTopics(allTopics);
    console.log(`新增话题: ${saved} 条`);
    
    const cleaned = await this.cleanOldTopics();
    console.log(`清理过期话题: ${cleaned} 条`);
    
    const recent = this.db.getTopics(7);
    console.log(`近7天话题总数: ${recent.length} 条`);
  }
}

// CLI 入口
if (require.main === module) {
  const dbPath = path.join(__dirname, '../data/topics.json');
  const crawler = new TopicCrawler(dbPath);
  crawler.run();
}

module.exports = TopicCrawler;
