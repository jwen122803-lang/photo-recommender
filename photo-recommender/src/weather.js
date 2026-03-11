const axios = require('axios');
const SunCalc = require('suncalc');

// 天气数据获取
class WeatherService {
  constructor(apiKey) {
    this.apiKey = apiKey;
    this.baseURL = 'https://api.openweathermap.org/data/2.5';
  }

  async getWeather(lat, lon) {
    try {
      const response = await axios.get(`${this.baseURL}/weather`, {
        params: {
          lat,
          lon,
          appid: this.apiKey,
          units: 'metric',
          lang: 'zh_cn'
        }
      });

      const data = response.data;
      return {
        temp: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        humidity: data.main.humidity,
        weather: data.weather[0].description,
        weatherMain: data.weather[0].main,
        icon: data.weather[0].icon,
        windSpeed: data.wind.speed,
        clouds: data.clouds.all,
        visibility: data.visibility,
        aqi: await this.getAQI(lat, lon)
      };
    } catch (error) {
      console.error('获取天气失败:', error.message);
      return null;
    }
  }

  // 获取空气质量（使用 OpenWeatherMap 的 Air Pollution API）
  async getAQI(lat, lon) {
    try {
      const response = await axios.get(
        `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${this.apiKey}`
      );
      const aqi = response.data.list[0].main.aqi;
      const levels = ['优', '良', '轻度污染', '中度污染', '重度污染'];
      return levels[aqi - 1] || '未知';
    } catch {
      return '未知';
    }
  }

  // 计算黄金时刻
  getGoldenHours(lat, lon, date = new Date()) {
    const times = SunCalc.getTimes(date, lat, lon);
    
    // 黄金时刻：日出后1小时，日落前1小时
    const sunriseGolden = new Date(times.sunrise.getTime() + 60 * 60 * 1000);
    const sunsetGolden = new Date(times.sunset.getTime() - 60 * 60 * 1000);
    
    // 蓝调时刻：日落后20-40分钟
    const blueHourStart = times.sunset;
    const blueHourEnd = new Date(times.sunset.getTime() + 40 * 60 * 1000);

    return {
      sunrise: this.formatTime(times.sunrise),
      sunset: this.formatTime(times.sunset),
      sunriseGolden: this.formatTime(sunriseGolden),
      sunsetGolden: this.formatTime(sunsetGolden),
      blueHour: `${this.formatTime(blueHourStart)} - ${this.formatTime(blueHourEnd)}`,
      goldenDuration: '约1小时'
    };
  }

  formatTime(date) {
    return date.toLocaleTimeString('zh-CN', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  }
}

module.exports = WeatherService;
