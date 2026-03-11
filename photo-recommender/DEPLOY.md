# GitHub Pages 部署指南

## 步骤 1：创建 GitHub 仓库

1. 访问 https://github.com/new
2. 仓库名称：`photo-recommender`
3. 选择「Public」（GitHub Pages 免费版需要公开仓库）
4. 不要勾选「Initialize this repository with a README」
5. 点击「Create repository」

## 步骤 2：推送代码

在本地执行以下命令：

```bash
# 进入项目目录
cd /root/.openclaw/workspace/photo-recommender

# 初始化 git（如果还没初始化）
git init

# 添加所有文件
git add .

# 提交
git commit -m "Initial commit: photo recommender v1.0"

# 添加远程仓库（替换为你的用户名）
git remote add origin https://github.com/你的用户名/photo-recommender.git

# 推送
git push -u origin master
```

## 步骤 3：启用 GitHub Pages

1. 进入仓库页面：https://github.com/你的用户名/photo-recommender
2. 点击「Settings」标签
3. 左侧菜单选择「Pages」
4. Source 部分：
   - Branch: 选择 `master`（或 `main`）
   - Folder: 选择 `/ (root)`
5. 点击「Save」

等待几分钟，页面会显示你的 GitHub Pages 地址：
```
https://你的用户名.github.io/photo-recommender/
```

## 步骤 4：更新配置

编辑 `.env` 文件：

```bash
# 修改这一行
PAGE_BASE_URL=https://你的用户名.github.io/photo-recommender
```

## 步骤 5：重新生成页面

```bash
node src/index.js --dry-run
```

## 可选：使用 GitHub Actions 自动部署

创建 `.github/workflows/deploy.yml`：

```yaml
name: Deploy to GitHub Pages

on:
  schedule:
    # 每天 UTC 15:00 运行（北京时间 23:00）
    - cron: '0 15 * * *'
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
    
    - name: Install dependencies
      run: npm install
    
    - name: Generate recommendation
      run: node src/index.js
      env:
        OPENWEATHER_API_KEY: ${{ secrets.OPENWEATHER_API_KEY }}
    
    - name: Deploy to GitHub Pages
      uses: peaceiris/actions-gh-pages@v3
      with:
        github_token: ${{ secrets.GITHUB_TOKEN }}
        publish_dir: ./dist
```

## 文件说明

推送时**不需要**包含：
- `node_modules/`（依赖目录）
- `dist/`（生成的页面，GitHub Actions 会自动生成）
- `.env`（包含敏感信息）

已在 `.gitignore` 中排除。

## 访问页面

部署完成后，访问：
```
https://你的用户名.github.io/photo-recommender/
```

历史记录页面：
```
https://你的用户名.github.io/photo-recommender/2026-03-12.html
```
