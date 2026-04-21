document.addEventListener('DOMContentLoaded', function() {
    const rawData = DataGenerator.generateRandomData(150);
    
    const aggregatedData = {
        byMaterialType: DataGenerator.aggregateByMaterialType(rawData),
        byChannel: DataGenerator.aggregateByChannel(rawData),
        byMaterialTypeAndChannel: DataGenerator.aggregateByMaterialTypeAndChannel(rawData)
    };
    
    const validationResults = DataValidator.validateDataConsistency(rawData, aggregatedData);
    const validationReport = DataValidator.generateValidationReport(validationResults);
    
    const validationResultElement = document.getElementById('validationResult');
    validationResultElement.innerHTML = DataValidator.formatValidationResult(validationReport);
    
    updateDataSummary(rawData, aggregatedData);
    
    ChartGenerator.initCharts();
    ChartGenerator.renderAllCharts(aggregatedData);
    
    console.log('原始数据样本:', rawData.slice(0, 5));
    console.log('按素材类型聚合:', aggregatedData.byMaterialType);
    console.log('按渠道聚合:', aggregatedData.byChannel);
    console.log('交叉聚合:', aggregatedData.byMaterialTypeAndChannel);
    console.log('数据校验结果:', validationResults);
});

function updateDataSummary(rawData, aggregatedData) {
    const statsGrid = document.getElementById('statsGrid');
    
    const totalRecords = rawData.length;
    
    const totals = rawData.reduce((acc, item) => {
        return {
            exposure: acc.exposure + item.exposure,
            clicks: acc.clicks + item.clicks,
            conversions: acc.conversions + item.conversions
        };
    }, { exposure: 0, clicks: 0, conversions: 0 });
    
    const overallCTR = DataGenerator.calculateCTR(totals.clicks, totals.exposure);
    const overallConversionRate = DataGenerator.calculateConversionRate(totals.conversions, totals.clicks);
    
    const stats = [
        {
            label: '投放记录数',
            value: totalRecords + ' 条',
            icon: '📊'
        },
        {
            label: '总曝光量',
            value: DataGenerator.formatNumber(totals.exposure),
            icon: '👁️'
        },
        {
            label: '总点击量',
            value: DataGenerator.formatNumber(totals.clicks),
            icon: '🖱️'
        },
        {
            label: '总转化量',
            value: DataGenerator.formatNumber(totals.conversions),
            icon: '🎯'
        },
        {
            label: '整体点击率',
            value: overallCTR.toFixed(2) + '%',
            icon: '📈'
        },
        {
            label: '整体转化率',
            value: overallConversionRate.toFixed(2) + '%',
            icon: '✅'
        }
    ];
    
    statsGrid.innerHTML = stats.map(stat => `
        <div class="stat-card">
            <div style="font-size: 1.5rem; margin-bottom: 10px;">${stat.icon}</div>
            <div class="label">${stat.label}</div>
            <div class="value">${stat.value}</div>
        </div>
    `).join('');
}

function refreshData() {
    const rawData = DataGenerator.generateRandomData(150);
    
    const aggregatedData = {
        byMaterialType: DataGenerator.aggregateByMaterialType(rawData),
        byChannel: DataGenerator.aggregateByChannel(rawData),
        byMaterialTypeAndChannel: DataGenerator.aggregateByMaterialTypeAndChannel(rawData)
    };
    
    const validationResults = DataValidator.validateDataConsistency(rawData, aggregatedData);
    const validationReport = DataValidator.generateValidationReport(validationResults);
    
    const validationResultElement = document.getElementById('validationResult');
    validationResultElement.innerHTML = DataValidator.formatValidationResult(validationReport);
    
    updateDataSummary(rawData, aggregatedData);
    
    ChartGenerator.renderAllCharts(aggregatedData);
}
