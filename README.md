# 🎓 试卷成绩记录 (Postgraduate Exam Tracker)

![License](https://img.shields.io/badge/License-MIT-blue.svg)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![ECharts](https://img.shields.io/badge/ECharts-AA344D?style=flat&logo=apacheecharts&logoColor=white)

这是一个**极简、轻量、纯前端**的试卷分数追踪与复习分析仪表盘。无需安装任何后端环境，只需一个浏览器，即可将你的每一次模考成绩转化为直观的折线图与统计数据。

---

## ✨ 核心特性

* 📦 **开箱即用 (Zero Config)**：纯 HTML + CSS + JS 架构，无需配置 Node.js、数据库或服务器，双击 `index.html` 即可运行。
* 📊 **全景可视化 (Visualization)**：基于离线版 ECharts，直观绘制各科分数波动折线图。独创“期望分数带”背景高亮，当前状态一目了然。
* 🎯 **多维统分引擎 (Analytics)**：支持按“近 X 个月”、“自定义日期区间”、“指定特定科目”进行联动筛选。自动核算各科平均分并加总为你计算“模拟考研总分”，智能提示缺考科目。
* 🛡️ **绝对隐私 (Privacy First)**：所有数据均在本地处理。通过导入/导出 `.json` 文件实现持久化，彻底杜绝个人复习日记与成绩在云端泄露的风险。
* ⚙️ **动态与高扩展 (Extensible)**：彻底解耦的数据结构。不限制科目数量，随时在页面动态新增追踪科目、添加成绩记录、调整目标分数区间。自动对“吐槽”文本进行 JSON 安全转义。

---

## 🚀 快速上手

1. **克隆或下载本项目**到本地文件夹。
2. 确保文件夹内包含 `echarts.min.js`（本地图表渲染引擎）。
3. 双击打开 `index.html`。
4. 点击页面顶部的 **【➕ 新增科目】** 开始建立你的追踪档案。
5. 在对应科目卡片点击 **【➕ 添加成绩】** 录入你的试卷分数和考后总结。
6. 结束使用前，务必点击 **【💾 保存最新数据 (.json)】** 将数据下载到本地留存！

> **💡 提示**：下次复习时，只需打开网页，点击 **【📂 导入数据】** 选择你上次保存的 `.json` 文件，即可瞬间恢复所有图表与历史记录。

---