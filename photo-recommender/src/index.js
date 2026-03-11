// 主入口 - 页面生成 + 飞书推送
const fs = require('fs');
const path = require('path');
const PageGenerator = require('./generator');
const FeishuPusher = require('./pusher');

require('dotenv').config();

const config = {
  dbPath: path.join(__dirname, '../data/topics.json'),
  spotsPath: path.join(__dirname, '../data/spots.json'),
  outputDir: path.join(__dirname, '../dist'),
  feishuWebhook: process.env.FEISHU_WEBHOOK_URL,
  pageBaseUrl: process.env.PAGE_BASE_URL || 'https://your-github-pages-url.github.io/photo-recommender'
};

// 确保输出目录存在
if (!fs.existsSync(config.outputDir)) {
  fs.mkdirSync(config.outputDir, { recursive: true });
}

// 复制静态资源
const staticDir = path.join(__dirname, '../static');
const distStaticDir = path.join(config.outputDir, 'static');
if (!fs.existsSync(distStaticDir)) {
  fs.mkdirSync(distStaticDir, { recursive: true });
}

if (fs.existsSync(path.join(staticDir, 'style.css'))) {
  fs.copyFileSync(
    path.join(staticDir, 'style.css'),
    path.join(distStaticDir, 'style.css')
  );
}

async function main() {
  const args = process.argv.slice(2);
  const location = args.find(arg => arg.startsWith('--city='))?.split('=')[1] || 'wuhan';
  const dryRun = args.includes('--dry-run');
  
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  console.log(`正在为 ${tomorrow.toISOString().split('T')[0]} 生成摄影建议...`);
  
  // 生成页面
  const generator = new PageGenerator(config);
  const result = await generator.generate(location, tomorrow);
  
  // 准备推送
  const pusher = new FeishuPusher();
  const pageUrl = `${config.pageBaseUrl}/${result.datedPath.split('/').pop()}`;
  
  if (config.feishuWebhook) {
    // 使用 Webhook 推送
    const axios = require('axios');
    const message = pusher.buildMessage(result.recommendation, pageUrl);
    try {
      await axios.post(config.feishuWebhook, message);
      console.log('飞书推送成功（Webhook）');
    } catch (err) {
      console.error('飞书推送失败:', err.message);
    }
  } else if (dryRun) {
    // 测试模式：只输出生成的内容
    const pushResult = await pusher.push(result.recommendation, pageUrl);
    console.log('\n========== 飞书消息内容 ==========');
    console.log(pushResult.content);
    console.log('===================================\n');
  } else {
    // 返回消息供 OpenClaw 发送
    const pushResult = await pusher.push(result.recommendation, pageUrl);
    console.log('\n========== 飞书消息内容 ==========');
    console.log(pushResult.content);
    console.log('===================================\n');
    console.log('提示：请使用 OpenClaw 的 message 工具发送以上内容到飞书');
  }
  
  console.log('完成！');
  console.log(`页面链接: ${pageUrl}`);
  
  // 返回结果供调用者使用
  return {
    recommendation: result.recommendation,
    pageUrl,
    message: pusher.buildTextMessage(result.recommendation, pageUrl)
  };
}

// CLI 入口
if (require.main === module) {
  main().catch(console.error);
}

module.exports = main;
