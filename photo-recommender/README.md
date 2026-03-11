# 摄影主题推荐系统

## 项目结构
```
photo-recommender/
├── src/                    # 源代码
│   ├── index.js           # 主入口（生成+推送）
│   ├── generator.js       # 静态页面生成器
│   ├── crawler.js         # 热点爬虫
│   ├── pusher.js          # 飞书推送
│   ├── recommender.js     # 推荐算法
│   ├── json-db.js         # JSON 数据库
│   └── init-db.js         # 数据库初始化
├── data/                   # 数据文件
│   ├── topics.json        # 话题数据库
│   └── spots.json         # 拍摄地点数据
├── static/                 # 静态资源
│   └── style.css          # 页面样式
└── dist/                   # 生成的静态页面
```

## 配置

1. 复制环境变量文件：
```bash
cp .env.example .env
```

2. 编辑 `.env` 文件：
```
# OpenWeatherMap API Key（可选，当前使用模拟数据）
OPENWEATHER_API_KEY=your_api_key_here

# 飞书机器人 Webhook URL
FEISHU_WEBHOOK_URL=https://open.feishu.cn/open-apis/bot/v2/hook/xxxxxx

# 页面基础 URL（GitHub Pages 地址）
PAGE_BASE_URL=https://your-username.github.io/photo-recommender
```

3. 飞书机器人设置：
   - 在飞书群聊中点击「设置」→「群机器人」→「添加机器人」
   - 选择「自定义机器人」
   - 复制 Webhook URL 到 `.env` 文件

## 使用

### 手动运行

```bash
# 初始化数据库（首次运行）
node src/init-db.js

# 抓取热点话题
node src/crawler.js

# 生成页面并推送
node src/index.js

# 指定城市生成
node src/index.js --city=wuhan
```

### 定时任务（Cron）

编辑 crontab：`crontab -e`

```bash
# 每晚 10:30 抓取热点
30 22 * * * cd /path/to/photo-recommender && node src/crawler.js

# 每晚 11:00 生成页面并推送
0 23 * * * cd /path/to/photo-recommender && node src/index.js
```

## 部署到 GitHub Pages

1. 创建 GitHub 仓库并推送代码：
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/photo-recommender.git
git push -u origin main
```

2. 启用 GitHub Pages：
   - 进入仓库 Settings → Pages
   - Source 选择 "Deploy from a branch"
   - Branch 选择 "main"，文件夹选择 "/dist"

3. 更新 `.env` 中的 `PAGE_BASE_URL` 为你的 GitHub Pages 地址

## 功能特性

- ✅ 每日自动生成摄影建议
- ✅ 基于天气的推荐算法
- ✅ 黄金时刻自动计算
- ✅ 分镜脚本生成
- ✅ 设备参数建议（a6000 + 小米）
- ✅ 武汉本地拍摄地点
- ✅ 飞书定时推送
- ✅ 响应式网页设计

## 待优化

- [ ] 接入真实天气 API
- [ ] 实现真实的小红书/抖音爬虫
- [ ] 添加更多城市数据
- [ ] 用户反馈收集
- [ ] 历史推荐查看
