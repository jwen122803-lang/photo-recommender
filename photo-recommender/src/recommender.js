// 推荐算法 - 使用 JSON 存储
const fs = require('fs');
const JSONDatabase = require('./json-db');

class Recommender {
  constructor(dbPath, spotsData) {
    this.db = new JSONDatabase(dbPath);
    this.spots = spotsData;
  }

  getStylesByWeather(weather) {
    const styles = [];
    
    if (weather.clouds > 60) {
      styles.push('情绪人像', '电影感', '古风', '文艺');
    }
    
    if (weather.weatherMain === 'Rain' || weather.weather.includes('雨')) {
      styles.push('雨天氛围', '倒影', '撑伞', '情绪');
    }
    
    if (weather.windSpeed > 5) {
      styles.push('飘逸感', '动态', '发丝', '裙摆');
    }
    
    if (weather.clouds < 30 && weather.weatherMain === 'Clear') {
      styles.push('逆光', '清新', '日系', '氧气感');
    }
    
    if (styles.length === 0) {
      styles.push('日常', '自然', '清新');
    }
    
    return styles;
  }

  getSeasonalTopics(month) {
    const seasonal = {
      '3': ['樱花', '春天', '踏青', '复苏'],
      '4': ['春天', '花海', '踏青'],
      '5': ['初夏', '绿意', '清新'],
      '6': ['夏日', '清凉', '荷花'],
      '7': ['夏日', '荷花', '海边'],
      '8': ['夏末', '夕阳', '荷花'],
      '9': ['秋天', '落叶', '暖色调'],
      '10': ['秋天', '银杏', '复古'],
      '11': ['深秋', '落叶', '情绪'],
      '12': ['冬日', '暖阳', '新年'],
      '1': ['冬天', '清冷', '新年'],
      '2': ['早春', '梅花', '期待']
    };
    return seasonal[month] || ['日常'];
  }

  async getHotTopics(limit = 20) {
    return this.db.getTopics(14, limit);
  }

  matchTopicsWithStyles(topics, styles) {
    const scored = topics.map(topic => {
      let score = topic.hot_score;
      const topicTags = topic.tags ? topic.tags.split(',') : [];
      
      styles.forEach(style => {
        if (topicTags.some(tag => tag.includes(style) || style.includes(tag))) {
          score += 20;
        }
      });
      
      return { ...topic, matchScore: score };
    });
    
    return scored.sort((a, b) => b.matchScore - a.matchScore);
  }

  selectSpot(location, style, month) {
    const cityData = this.spots[location] || this.spots.wuhan;
    const spots = cityData.spots || [];
    
    const candidates = spots.filter(spot => {
      const monthMatch = spot.best_time.includes('全年') || 
                        spot.best_time.includes(month);
      const styleMatch = spot.tags.some(tag => 
        style.includes(tag) || tag.includes(style)
      );
      return monthMatch || styleMatch;
    });
    
    if (candidates.length === 0) return spots[0];
    
    candidates.sort((a, b) => {
      const aMatch = a.tags.filter(t => style.includes(t)).length;
      const bMatch = b.tags.filter(t => style.includes(t)).length;
      return bMatch - aMatch;
    });
    
    return candidates[0];
  }

  generateStoryboard(style) {
    const templates = {
      '日系清新': [
        { shot: '开场', time: '3s', frame: '远景', desc: '人物走在樱花树下，镜头缓慢推进' },
        { shot: '过渡', time: '5s', frame: '中景', desc: '人物回头微笑，风吹起发丝' },
        { shot: '特写', time: '4s', frame: '近景', desc: '手捧樱花，阳光透过指缝' },
        { shot: '收尾', time: '3s', frame: '远景', desc: '人物背影渐远，花瓣飘落' }
      ],
      '情绪人像': [
        { shot: '开场', time: '4s', frame: '特写', desc: '眼神特写，略带忧郁' },
        { shot: '氛围', time: '5s', frame: '中景', desc: '人物靠在窗边，窗外光线朦胧' },
        { shot: '动作', time: '4s', frame: '近景', desc: '手指轻触水面/玻璃，倒影' },
        { shot: '收尾', time: '3s', frame: '远景', desc: '人物融入环境，孤独感' }
      ],
      '电影感': [
        { shot: '开场', time: '5s', frame: '全景', desc: '大场景交代环境，人物渺小' },
        { shot: '推进', time: '4s', frame: '中景', desc: '人物行走，镜头跟随' },
        { shot: '高潮', time: '5s', frame: '特写', desc: '回眸或转身，慢动作' },
        { shot: '收尾', time: '4s', frame: '远景', desc: '人物远去，字幕感画面' }
      ],
      '古风': [
        { shot: '开场', time: '4s', frame: '远景', desc: '古建筑背景，人物缓步' },
        { shot: '动作', time: '5s', frame: '中景', desc: '执伞/执扇，优雅转身' },
        { shot: '神态', time: '4s', frame: '近景', desc: '眼神流转，衣袂飘飘' },
        { shot: '意境', time: '4s', frame: '远景', desc: '融入山水/园林意境' }
      ]
    };
    
    return templates[style] || templates['电影感'];
  }

  getEquipmentTips(style) {
    const cameraSettings = {
      '日系清新': { aperture: 'f/1.8-f/2.8', iso: '100-400', shutter: '1/125s以上' },
      '情绪人像': { aperture: 'f/1.4-f/2.0', iso: '200-800', shutter: '1/60s-1/125s' },
      '电影感': { aperture: 'f/2.8-f/4', iso: '100-400', shutter: '1/50s(视频)' },
      '古风': { aperture: 'f/2.0-f/2.8', iso: '100-200', shutter: '1/125s以上' }
    };
    
    const videoTips = {
      resolution: '4K 30fps 或 1080p 60fps',
      stabilization: '开启电子防抖',
      focus: '自动对焦，人脸识别',
      tips: ['保持手机稳定，可借助三脚架', '拍摄多段短视频，每段5-10秒', '注意环境音，后期可配乐']
    };
    
    return {
      camera: cameraSettings[style] || cameraSettings['电影感'],
      video: videoTips
    };
  }

  async generateRecommendation(location, weather, date) {
    const month = String(date.getMonth() + 1);
    const styles = this.getStylesByWeather(weather);
    const seasonal = this.getSeasonalTopics(month);
    const topics = await this.getHotTopics();
    
    const matched = this.matchTopicsWithStyles(topics, [...styles, ...seasonal]);
    
    const mainTopic = matched[0] || { topic: '日常人像拍摄', tags: '日常,人像' };
    const mainStyle = styles[0];
    const spot = this.selectSpot(location, mainStyle, month);
    
    const alternatives = matched.slice(1, 3).map((topic, i) => ({
      title: topic.topic,
      style: styles[(i + 1) % styles.length],
      reason: this.getAlternativeReason(topic, weather)
    }));
    
    return {
      date: date.toISOString().split('T')[0],
      location,
      weather,
      main: {
        topic: mainTopic.topic,
        style: mainStyle,
        spot,
        storyboard: this.generateStoryboard(mainStyle),
        equipment: this.getEquipmentTips(mainStyle),
        why: this.getRecommendationReason(mainStyle, weather, spot)
      },
      alternatives
    };
  }

  getRecommendationReason(style, weather, spot) {
    const reasons = [];
    
    if (weather.clouds > 60) {
      reasons.push('今天多云，光线柔和，非常适合情绪氛围的表达');
    } else if (weather.weatherMain === 'Clear') {
      reasons.push('今天天气晴朗，光线充足，适合清新明快的风格');
    }
    
    if (weather.windSpeed > 3) {
      reasons.push('有微风，可以捕捉到飘动的发丝或裙摆，增加画面动感');
    }
    
    reasons.push(`${spot.name}的${spot.tags.slice(0, 2).join('、')}元素与${style}风格契合`);
    
    return reasons.join('；');
  }

  getAlternativeReason(topic, weather) {
    if (weather.clouds > 70) {
      return '如果主推荐场地人太多，这个方案更适合室内或遮蔽处';
    }
    return '作为备选，提供更多创作灵感';
  }
}

module.exports = Recommender;
