/**
 * Copyright (c) 2026 WinManApple
 * Licensed under the MIT License.
 * See the LICENSE file in the project root for full license information.
 */

/**
 * logic.js - 纯数据处理与计算模块
 * 负责过滤数据和计算分数，不涉及任何页面 UI 渲染
 */

const Logic = {
    /**
     * 1. 按具体日期区间过滤记录
     * @param {Array} records - 单个科目的 records 数组
     * @param {String} startDateStr - 开始日期 "YYYY-MM-DD"
     * @param {String} endDateStr - 结束日期 "YYYY-MM-DD"
     * @returns {Array} 过滤后的记录数组
     */
    filterByDateRange: function(records, startDateStr, endDateStr) {
        // 如果没有传入日期，直接返回原数组
        if (!startDateStr && !endDateStr) return records;
        
        return records.filter(record => {
            const recordDate = new Date(record.date);
            // 如果没有选开始/结束时间，则赋予极小/极大值以包含所有
            const start = startDateStr ? new Date(startDateStr) : new Date('1970-01-01');
            const end = endDateStr ? new Date(endDateStr) : new Date('9999-12-31');
            return recordDate >= start && recordDate <= end;
        });
    },

    /**
     * 2. 按前 X 个月过滤记录
     * @param {Array} records - 单个科目的 records 数组
     * @param {Number} months - 前几月（用户自定义输入）
     * @returns {Array} 过滤后的记录数组
     */
    filterByLastXMonths: function(records, months) {
        if (!months || months <= 0) return records;
        
        const now = new Date();
        const pastDate = new Date();
        // 计算 X 个月前的日期
        pastDate.setMonth(now.getMonth() - months);

        return records.filter(record => {
            const recordDate = new Date(record.date);
            return recordDate >= pastDate && recordDate <= now;
        });
    },

    /**
     * 3. 计算单组记录的统计数据
     * @param {Array} records - 过滤后的 records 数组
     * @returns {Object} 包含 { total: 总分, average: 平均分, count: 试卷份数 }
     */
    calculateStats: function(records) {
        if (!records || records.length === 0) {
            return { total: 0, average: 0, count: 0 };
        }
        
        const total = records.reduce((sum, record) => sum + record.score, 0);
        const average = (total / records.length).toFixed(2); // 保留两位小数
        
        return { 
            total: total, 
            average: parseFloat(average), 
            count: records.length 
        };
    },

    /**
     * 4. 计算所有科目的全局汇总数据 (考研总分加和逻辑)
     * @param {Array} examData - 当前处于激活状态的科目数据
     * @param {Function} filterFunction - 过滤函数
     * @returns {Object} { totalPapers: 总卷数, sumOfAverages: 均分加和总分, missingSubjects: 缺考科目名数组 }
     */
    calculateGlobalStats: function(examData, filterFunction) {
        let totalPapers = 0;
        let sumOfAverages = 0;
        let missingSubjects = []; // 用于记录该区间内没有做卷子的科目

        examData.forEach(subject => {
            // 对每个科目的记录应用过滤规则
            const filteredRecords = filterFunction(subject.records);
            const stats = this.calculateStats(filteredRecords);
            
            totalPapers += stats.count;

            if (stats.count === 0) {
                // 如果该科在这个时间段内做了 0 套卷子，记录下来
                missingSubjects.push(subject.subject);
            } else {
                // 累加各科的平均分，作为模拟的“考研总分”
                sumOfAverages += stats.average;
            }
        });

        return {
            totalPapers: totalPapers,
            sumOfAverages: parseFloat(sumOfAverages).toFixed(2), // 保留两位小数
            missingSubjects: missingSubjects
        };
    }
};