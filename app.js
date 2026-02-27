/**
 * Copyright (c) 2026 WinManApple
 * Licensed under the MIT License.
 * See the LICENSE file in the project root for full license information.
 */

/**
 * app.js - 动态交互版主控制器
 */

// 声明全局动态数据源
window.examData = []; 
let currentSubjectIndex = null; // 用于记录当前操作的是哪个科目的弹窗

// 全局函数：关闭弹窗
window.closeModal = function(modalId) {
    document.getElementById(modalId).style.display = 'none';
}
// 全局函数：打开弹窗
window.openModal = function(modalId) {
    document.getElementById(modalId).style.display = 'flex';
}

document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('subjects-container');
    const globalSummaryBox = document.getElementById('global-summary-box');
    const checkboxesContainer = document.getElementById('subject-checkboxes');
    
    const currentState = {
        timeFilter: records => records,
        selectedSubjects: []
    };

    let chartInstances = [];

    // === 1. 初始化与渲染逻辑 (适配动态数据) ===
    function initDashboard() {
        container.innerHTML = '';
        checkboxesContainer.innerHTML = '';
        chartInstances = [];
        currentState.selectedSubjects = [];

        if (window.examData.length === 0) {
            globalSummaryBox.innerHTML = '<p>暂无数据。请点击上方【导入数据】或【新增科目】开始使用。</p>';
            return;
        }

        window.examData.forEach((subject, index) => {
            currentState.selectedSubjects.push(subject.subject);
            
            // 渲染复选框
            const checkboxHTML = `
                <label style="cursor: pointer; display: flex; align-items: center; gap: 5px;">
                    <input type="checkbox" class="subject-cb" value="${subject.subject}" checked> ${subject.subject}
                </label>`;
            checkboxesContainer.insertAdjacentHTML('beforeend', checkboxHTML);

            // 渲染卡片 (新增卡片内操作按钮)
            const cardId = `chart-${index}`;
            const cardDomId = `card-${index}`;
            const cardHTML = `
                <div class="subject-card" id="${cardDomId}">
                    <h3>${subject.subject} (期望: ${subject.expected_score[0]}-${subject.expected_score[1]}分)</h3>
                    <div class="card-actions">
                        <button class="btn-success" onclick="triggerAddRecord(${index})">➕ 添加成绩</button>
                        <button class="btn-secondary" onclick="triggerEditTarget(${index})">🎯 修改目标</button>
                    </div>
                    <div class="subject-summary" id="summary-${index}">正在加载...</div>
                    <div class="chart-container" id="${cardId}"></div>
                </div>
            `;
            container.insertAdjacentHTML('beforeend', cardHTML);

            const myChart = echarts.init(document.getElementById(cardId));
            chartInstances.push({ index, subject, chart: myChart, cardDom: document.getElementById(cardDomId) });
        });

        document.querySelectorAll('.subject-cb').forEach(cb => {
            cb.addEventListener('change', updateSelectedSubjects);
        });

        renderView(); 
    }

    // 触发添加成绩弹窗
    window.triggerAddRecord = function(index) {
        currentSubjectIndex = index;
        document.getElementById('input-rec-date').value = new Date().toISOString().split('T')[0]; // 默认今天
        openModal('modal-add-record');
    }

    // 触发修改目标弹窗
    window.triggerEditTarget = function(index) {
        currentSubjectIndex = index;
        const currentExp = window.examData[index].expected_score;
        document.getElementById('input-tar-min').value = currentExp[0];
        document.getElementById('input-tar-max').value = currentExp[1];
        openModal('modal-edit-target');
    }

    function updateSelectedSubjects() {
        const checkedBoxes = Array.from(document.querySelectorAll('.subject-cb:checked'));
        currentState.selectedSubjects = checkedBoxes.map(cb => cb.value);
        renderView();
    }

    // 核心渲染器 (加入缺考提示与总分逻辑)
    function renderView() {
        if(window.examData.length === 0) return;

        const activeSubjectsData = window.examData.filter(sub => currentState.selectedSubjects.includes(sub.subject));
        const globalStats = Logic.calculateGlobalStats(activeSubjectsData, currentState.timeFilter);
        
        let missingNotice = '';
        if (globalStats.missingSubjects.length > 0) {
            missingNotice = `<span style="color: #E6A23C; font-size: 0.9em; margin-left: 15px;">⚠️ 注意：${globalStats.missingSubjects.join('、')} 在此区间无记录。</span>`;
        }
        globalSummaryBox.innerHTML = `
            <p style="margin: 0; display: flex; align-items: center; flex-wrap: wrap;">
                🌍 全局统分：共计完成 <strong>&nbsp;${globalStats.totalPapers}&nbsp;</strong> 份试卷 | 
                &nbsp;各科均分加总评估分：<strong style="font-size: 1.2em; color: #E53935;">&nbsp;${globalStats.sumOfAverages}&nbsp;</strong> 分 
                ${missingNotice}
            </p>`;

        chartInstances.forEach(item => {
            const { index, subject, chart, cardDom } = item;
            if (currentState.selectedSubjects.includes(subject.subject)) {
                cardDom.style.display = 'flex'; 
                const filteredRecords = currentState.timeFilter(subject.records);
                
                // 按日期排序确保折线图从左到右正确 (关键UX优化)
                filteredRecords.sort((a, b) => new Date(a.date) - new Date(b.date));

                const stats = Logic.calculateStats(filteredRecords);
                document.getElementById(`summary-${index}`).innerHTML = `本期完成: ${stats.count}卷 | 阶段总分: ${stats.total} | <strong>平均分: ${stats.average}</strong>`;
                renderChart(chart, subject, filteredRecords);
            } else {
                cardDom.style.display = 'none'; 
            }
        });
    }

    // ECharts 图表配置
    function renderChart(chartInstance, subjectInfo, records) {
        const dates = records.map(r => r.date);
        const seriesData = records.map(r => ({ value: r.score, rawInfo: r }));
        chartInstance.setOption({
            tooltip: {
                trigger: 'item', backgroundColor: 'rgba(255,255,255,0.95)', borderColor: '#4A90E2', borderWidth: 1,
                formatter: params => {
                    const data = params.data.rawInfo;
                    if (!data) return '';
                    return `<div style="padding: 5px;">
                                <strong style="color:#4A90E2;font-size:1.1em;">${data.paper_name}</strong><br/>
                                <hr style="margin:5px 0;border:0;border-top:1px solid #eee;"/>
                                📅 ${data.date} | ⏱️ ${data.completion_time_minutes} min<br/>
                                🎯 <strong>得分：${data.score} / ${subjectInfo.full_score}</strong><br/>
                                📝 <span style="color:#666;">${data.notes}</span>
                            </div>`;
                }
            },
            grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
            xAxis: { type: 'category', boundaryGap: false, data: dates, axisLabel: { hideOverlap: true } },
            yAxis: { type: 'value', min: 0, max: subjectInfo.full_score },
            series: [{
                name: '得分', type: 'line', data: seriesData, smooth: true, symbolSize: 8, itemStyle: { color: '#4A90E2' },
                label: { show: true, position: 'top', color: '#333', fontWeight: 'bold' },
                markArea: { itemStyle: { color: 'rgba(74, 144, 226, 0.1)' },
                            data: [ [{ yAxis: subjectInfo.expected_score[0] }, { yAxis: subjectInfo.expected_score[1] }] ]}
            }]
        }, true); // true表示不合并之前的数据，彻底重绘
    }

    // === 2. 交互逻辑绑定 (增删改查) ===

    // 新增科目
    document.getElementById('btn-add-subject').addEventListener('click', () => openModal('modal-add-subject'));
    document.getElementById('btn-confirm-add-subject').addEventListener('click', () => {
        const name = document.getElementById('input-sub-name').value;
        const fullScore = parseInt(document.getElementById('input-sub-full').value);
        let expMin = parseInt(document.getElementById('input-sub-exp-min').value);
        let expMax = parseInt(document.getElementById('input-sub-exp-max').value);
        
        if(!name) return alert("科目名称不能为空！");
        if(isNaN(expMin)) expMin = fullScore * 0.6; // 默认及格线
        if(isNaN(expMax)) expMax = fullScore * 0.8; 

        window.examData.push({
            subject: name, full_score: fullScore, expected_score: [expMin, expMax], records: []
        });
        
        closeModal('modal-add-subject');
        initDashboard(); // 重新生成框架
    });

    // 保存添加的成绩
    document.getElementById('btn-confirm-add-record').addEventListener('click', () => {
        const name = document.getElementById('input-rec-name').value;
        const date = document.getElementById('input-rec-date').value;
        const score = parseFloat(document.getElementById('input-rec-score').value);
        const time = parseInt(document.getElementById('input-rec-time').value);
        const rawNotes = document.getElementById('input-rec-notes').value;

        if(!name || !date || isNaN(score)) return alert("请填写完整的必要信息（名称、日期、得分）！");

        // 【核心体验要求】：全局替换双引号为单引号，防止 JSON 损坏
        const safeNotes = rawNotes.replace(/"/g, "'");

        window.examData[currentSubjectIndex].records.push({
            paper_name: name, date: date, completion_time_minutes: time, score: score, notes: safeNotes
        });

        closeModal('modal-add-record');
        
        // 清空表单，方便下次录入
        document.getElementById('input-rec-name').value = '';
        document.getElementById('input-rec-score').value = '';
        document.getElementById('input-rec-notes').value = '';

        initDashboard(); // 重绘以显示最新数据点
    });

    // 保存修改的目标
    document.getElementById('btn-confirm-edit-target').addEventListener('click', () => {
        const min = parseFloat(document.getElementById('input-tar-min').value);
        const max = parseFloat(document.getElementById('input-tar-max').value);
        if(!isNaN(min) && !isNaN(max)) {
            window.examData[currentSubjectIndex].expected_score = [min, max];
        }
        closeModal('modal-edit-target');
        initDashboard(); // 重绘以更新背景带
    });

    // === 3. 数据持久化 (导入与保存) ===

    // 触发隐藏的文件选择器
    document.getElementById('btn-import').addEventListener('click', () => document.getElementById('file-import').click());

    // 导入处理逻辑
    document.getElementById('file-import').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(evt) {
            let content = evt.target.result;
            try {
                // 正则预处理：如果用户导入的是 JS 文件，去掉 `const examData = ` 等声明前缀和末尾分号
                content = content.replace(/(const|let|var)\s+examData\s*=\s*/, '').replace(/;*$/, '').trim();
                const parsedData = JSON.parse(content);
                
                if (Array.isArray(parsedData)) {
                    window.examData = parsedData;
                    initDashboard();
                    alert("✅ 数据导入成功！");
                } else {
                    alert("❌ 数据格式不正确，必须是数组格式。");
                }
            } catch (err) {
                alert("❌ 解析失败，请检查文件是否为合法的 JSON 或包含数据的 JS 文件。\n" + err);
            }
        };
        reader.readAsText(file);
        this.value = ''; // 清空选择器以便重复导入同一文件
    });

    // 保存处理逻辑 (生成纯 JSON 数据并触发下载)
    document.getElementById('btn-save').addEventListener('click', () => {
        if(window.examData.length === 0) return alert("当前没有数据可保存。");
        
        // 1. 核心修改：直接转换为纯 JSON 字符串，去掉 "const examData = " 的外壳
        const dataStr = JSON.stringify(window.examData, null, 2);
        
        // 2. 核心修改：将文件类型声明为 application/json
        const blob = new Blob([dataStr], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        
        // 3. 核心修改：后缀改为 .json
        a.download = `data_${new Date().toISOString().split('T')[0]}.json`; 
        
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    // === 4. 绑定时间控制面板事件 ===
    document.getElementById('btn-calc-daterange').addEventListener('click', () => {
        const start = document.getElementById('start-date').value;
        const end = document.getElementById('end-date').value;
        currentState.timeFilter = records => Logic.filterByDateRange(records, start, end);
        renderView();
    });

    document.getElementById('btn-calc-months').addEventListener('click', () => {
        const months = document.getElementById('months-input').value;
        currentState.timeFilter = records => Logic.filterByLastXMonths(records, parseInt(months));
        renderView();
    });

    document.getElementById('btn-reset-all').addEventListener('click', () => {
        currentState.timeFilter = records => records;
        const allCheckboxes = document.querySelectorAll('.subject-cb');
        currentState.selectedSubjects = [];
        allCheckboxes.forEach(cb => { cb.checked = true; currentState.selectedSubjects.push(cb.value); });
        document.getElementById('start-date').value = '';
        document.getElementById('end-date').value = '';
        document.getElementById('months-input').value = '1';
        renderView();
    });

    window.addEventListener('resize', () => {
        chartInstances.forEach(item => { if(item.cardDom.style.display !== 'none') item.chart.resize(); });
    });

    // 初始启动为空状态
    initDashboard();
});