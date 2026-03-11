// 静态页面生成器 - 使用 JSON 存储
const fs = require('fs');
const path = require('path');
const SunCalc = require('suncalc');
const JSONDatabase = require('./json-db');
const Recommender = require('./recommender');

class PageGenerator {
  constructor(config) {
    this.config = config;
    this.db = new JSONDatabase(config.dbPath);
    this.spots = JSON.parse(fs.readFileSync(config.spotsPath, 'utf8'));
    this.recommender = new Recommender(config.dbPath, this.spots);
  }

  getLunarDate(date) {
    const lunarMonths = ['正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'];
    const lunarDays = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
                       '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
                       '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'];
    const month = date.getMonth();
    const day = date.getDate() - 1;
    return `${lunarMonths[month]}月${lunarDays[day % 30]}`;
  }

  getSolarTerm(date) {
    const terms = [
      ['立春', 2, 4], ['雨水', 2, 19], ['惊蛰', 3, 6], ['春分', 3, 21],
      ['清明', 4, 5], ['谷雨', 4, 20], ['立夏', 5, 6], ['小满', 5, 21],
      ['芒种', 6, 6], ['夏至', 6, 21], ['小暑', 7, 7], ['大暑', 7, 23],
      ['立秋', 8, 8], ['处暑', 8, 23], ['白露', 9, 8], ['秋分', 9, 23],
      ['寒露', 10, 8], ['霜降', 10, 23], ['立冬', 11, 7], ['小雪', 11, 22],
      ['大雪', 12, 7], ['冬至', 12, 22], ['小寒', 1, 6], ['大寒', 1, 20]
    ];
    
    const month = date.getMonth() + 1;
    const day = date.getDate();
    
    for (const [name, m, d] of terms) {
      if (month === m && Math.abs(day - d) <= 1) {
        return name;
      }
    }
    return '';
  }

  getGoldenHours(lat, lon, date) {
    const times = SunCalc.getTimes(date, lat, lon);
    
    const sunriseGolden = new Date(times.sunrise.getTime() + 60 * 60 * 1000);
    const sunsetGolden = new Date(times.sunset.getTime() - 60 * 60 * 1000);
    
    const blueHourStart = times.sunset;
    const blueHourEnd = new Date(times.sunset.getTime() + 40 * 60 * 1000);

    const formatTime = (d) => d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false });

    return {
      sunrise: formatTime(times.sunrise),
      sunset: formatTime(times.sunset),
      sunriseGolden: formatTime(sunriseGolden),
      sunsetGolden: formatTime(sunsetGolden),
      blueHour: `${formatTime(blueHourStart)} - ${formatTime(blueHourEnd)}`
    };
  }

  async generate(location = 'wuhan', date = new Date()) {
    const cityData = this.spots[location] || this.spots.wuhan;
    
    // 模拟天气数据（实际应调用 API）
    const weather = {
      temp: 18,
      feelsLike: 16,
      humidity: 65,
      weather: '多云转阴',
      weatherMain: 'Clouds',
      windSpeed: 3.5,
      clouds: 75,
      aqi: '良'
    };
    
    const goldenHours = this.getGoldenHours(cityData.lat, cityData.lon, date);
    const recommendation = await this.recommender.generateRecommendation(location, weather, date);
    
    // 保存推荐记录
    this.db.addRecommendation({
      date: recommendation.date,
      location,
      weather: JSON.stringify(weather),
      main_topic: recommendation.main.topic,
      style: recommendation.main.style,
      spot: recommendation.main.spot.name,
      page_path: `/${recommendation.date}.html`
    });
    
    const html = this.renderHTML({
      date,
      city: cityData.name,
      lunar: this.getLunarDate(date),
      solarTerm: this.getSolarTerm(date),
      weather,
      goldenHours,
      recommendation
    });
    
    const outputPath = path.join(this.config.outputDir, `index.html`);
    fs.writeFileSync(outputPath, html);
    
    const dateStr = date.toISOString().split('T')[0];
    const datedPath = path.join(this.config.outputDir, `${dateStr}.html`);
    fs.writeFileSync(datedPath, html);
    
    console.log(`页面已生成: ${outputPath}`);
    return { outputPath, datedPath, recommendation };
  }

  renderHTML(data) {
    const { date, city, lunar, solarTerm, weather, goldenHours, recommendation } = data;
    const dateStr = date.toISOString().split('T')[0];
    const weekDay = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][date.getDay()];
    
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>每日摄影建议 - ${dateStr}</title>
    <link rel="stylesheet" href="static/style.css">
</head>
<body>
    <div class="container">
        <header class="header">
            <div class="location-selector">
                <select id="citySelect" onchange="changeCity(this.value)">
                    <option value="wuhan" selected>武汉</option>
                    <option value="default">其他城市</option>
                </select>
            </div>
            <div class="date-info">
                <h1>${dateStr} ${weekDay}</h1>
                <p class="lunar">农历${lunar} ${solarTerm ? '· ' + solarTerm : ''}</p>
            </div>
        </header>

        <section class="weather-card">
            <div class="weather-main">
                <div class="temp">${weather.temp}°C</div>
                <div class="weather-desc">${weather.weather}</div>
            </div>
            <div class="weather-details">
                <div class="detail">
                    <span class="label">体感</span>
                    <span class="value">${weather.feelsLike}°C</span>
                </div>
                <div class="detail">
                    <span class="label">湿度</span>
                    <span class="value">${weather.humidity}%</span>
                </div>
                <div class="detail">
                    <span class="label">风速</span>
                    <span class="value">${weather.windSpeed}m/s</span>
                </div>
                <div class="detail">
                    <span class="label">空气质量</span>
                    <span class="value">${weather.aqi}</span>
                </div>
            </div>
        </section>

        <section class="golden-hours">
            <h2>📸 黄金时刻</h2>
            <div class="time-grid">
                <div class="time-item">
                    <span class="time-label">日出</span>
                    <span class="time-value">${goldenHours.sunrise}</span>
                </div>
                <div class="time-item highlight">
                    <span class="time-label">黄金时刻</span>
                    <span class="time-value">${goldenHours.sunsetGolden}</span>
                    <span class="time-note">日落前1小时，最佳拍摄窗口</span>
                </div>
                <div class="time-item">
                    <span class="time-label">蓝调时刻</span>
                    <span class="time-value">${goldenHours.blueHour}</span>
                </div>
                <div class="time-item">
                    <span class="time-label">日落</span>
                    <span class="time-value">${goldenHours.sunset}</span>
                </div>
            </div>
        </section>

        <section class="main-recommendation">
            <div class="rec-header">
                <span class="rec-tag">今日推荐</span>
                <h2>${recommendation.main.topic}</h2>
                <p class="style-tag">${recommendation.main.style}</p>
            </div>
            
            <div class="rec-reason">
                <p>${recommendation.main.why}</p>
            </div>

            <div class="spot-card">
                <h3>📍 推荐地点：${recommendation.main.spot.name}</h3>
                <p>${recommendation.main.spot.description}</p>
                <div class="spot-tags">
                    ${recommendation.main.spot.tags.map(tag => `<span class="tag">${tag}</span>`).join('')}
                </div>
                <p class="spot-tips">💡 ${recommendation.main.spot.tips}</p>
            </div>

            <div class="storyboard">
                <h3>🎬 分镜脚本</h3>
                <table class="storyboard-table">
                    <thead>
                        <tr>
                            <th>镜头</th>
                            <th>景别</th>
                            <th>时长</th>
                            <th>画面描述</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${recommendation.main.storyboard.map(shot => `
                        <tr>
                            <td>${shot.shot}</td>
                            <td>${shot.frame}</td>
                            <td>${shot.time}</td>
                            <td>${shot.desc}</td>
                        </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <div class="equipment">
                <h3>📷 设备建议</h3>
                <div class="eq-section">
                    <h4>Sony a6000 设置</h4>
                    <div class="eq-params">
                        <div class="param">
                            <span class="param-label">光圈</span>
                            <span class="param-value">${recommendation.main.equipment.camera.aperture}</span>
                        </div>
                        <div class="param">
                            <span class="param-label">ISO</span>
                            <span class="param-value">${recommendation.main.equipment.camera.iso}</span>
                        </div>
                        <div class="param">
                            <span class="param-label">快门</span>
                            <span class="param-value">${recommendation.main.equipment.camera.shutter}</span>
                        </div>
                    </div>
                </div>
                <div class="eq-section">
                    <h4>小米 17 Pro 视频设置</h4>
                    <div class="eq-params">
                        <div class="param">
                            <span class="param-label">分辨率</span>
                            <span class="param-value">${recommendation.main.equipment.video.resolution}</span>
                        </div>
                        <div class="param">
                            <span class="param-label">防抖</span>
                            <span class="param-value">${recommendation.main.equipment.video.stabilization}</span>
                        </div>
                    </div>
                    <ul class="video-tips">
                        ${recommendation.main.equipment.video.tips.map(tip => `<li>${tip}</li>`).join('')}
                    </ul>
                </div>
            </div>
        </section>

        <section class="alternatives">
            <h2>💡 备选方案</h2>
            ${recommendation.alternatives.map((alt, i) => `
            <div class="alt-card">
                <div class="alt-number">${i + 1}</div>
                <div class="alt-content">
                    <h4>${alt.title}</h4>
                    <span class="alt-style">${alt.style}</span>
                    <p>${alt.reason}</p>
                </div>
            </div>
            `).join('')}
        </section>

        <footer class="footer">
            <p>每日摄影建议 · ${dateStr}</p>
            <p class="footer-note">建议每天查看，获取最新推荐</p>
        </footer>
    </div>

    <script>
        function changeCity(city) {
            const url = new URL(window.location.href);
            url.searchParams.set('city', city);
            window.location.href = url.toString();
        }
        
        const urlParams = new URLSearchParams(window.location.search);
        const city = urlParams.get('city') || 'wuhan';
        document.getElementById('citySelect').value = city;
    </script>
</body>
</html>`;
  }
}

module.exports = PageGenerator;
