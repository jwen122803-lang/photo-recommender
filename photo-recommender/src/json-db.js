// JSON 数据库替代方案
const fs = require('fs');
const path = require('path');

class JSONDatabase {
  constructor(dbPath) {
    this.dbPath = dbPath;
    this.data = { topics: [], recommendations: [] };
    this.load();
  }

  load() {
    if (fs.existsSync(this.dbPath)) {
      try {
        this.data = JSON.parse(fs.readFileSync(this.dbPath, 'utf8'));
      } catch (e) {
        console.error('加载数据库失败:', e);
      }
    }
  }

  save() {
    fs.writeFileSync(this.dbPath, JSON.stringify(this.data, null, 2));
  }

  // 话题相关操作
  addTopic(topic) {
    // 检查是否已存在
    const exists = this.data.topics.find(t => 
      t.topic === topic.topic && t.source === topic.source
    );
    if (!exists) {
      this.data.topics.push({
        ...topic,
        id: Date.now() + Math.random(),
        fetched_at: new Date().toISOString().split('T')[0]
      });
      this.save();
      return true;
    }
    return false;
  }

  getTopics(days = 14, limit = 50) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffStr = cutoff.toISOString().split('T')[0];
    
    return this.data.topics
      .filter(t => t.fetched_at >= cutoffStr)
      .sort((a, b) => b.hot_score - a.hot_score)
      .slice(0, limit);
  }

  cleanOldTopics(days = 21) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffStr = cutoff.toISOString().split('T')[0];
    
    const before = this.data.topics.length;
    this.data.topics = this.data.topics.filter(t => t.fetched_at >= cutoffStr);
    const after = this.data.topics.length;
    this.save();
    return before - after;
  }

  // 推荐记录相关
  addRecommendation(rec) {
    this.data.recommendations.push({
      ...rec,
      id: Date.now()
    });
    this.save();
  }

  getRecommendations(limit = 30) {
    return this.data.recommendations
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, limit);
  }
}

module.exports = JSONDatabase;
