let currentRawData = [];
let currentAggregatedData = null;
let hasLoadedFromStorage = false;

const STORAGE_KEY = 'content_analysis_data';

document.addEventListener('DOMContentLoaded', function() {
    console.log('内容投放效果分析工具已加载');
    
    loadFromLocalStorage();
    
    if (!hasLoadedFromStorage) {
        console.log('请上传Excel文件或使用示例数据开始分析');
    }
});

function loadFromLocalStorage() {
    try {
        const storedData = localStorage.getItem(STORAGE_KEY);
        if (storedData) {
            const parsedData = JSON.parse(storedData);
            if (parsedData.rawData && parsedData.rawData.length > 0) {
                currentRawData = parsedData.rawData;
                currentAggregatedData = parsedData.aggregatedData;
                hasLoadedFromStorage = true;
                
                document.getElementById('fileInfo').textContent = `已从本地存储加载数据 (${currentRawData.length} 条记录)`;
                
                showDataFromStorage();
                
                showToast('已从本地存储加载上次的数据', 'success');
            }
        }
    } catch (error) {
        console.error('从本地存储加载数据失败:', error);
    }
}

function showDataFromStorage() {
    if (!currentRawData || currentRawData.length === 0) return;
    
    const materialTypes = [...new Set(currentRawData.map(item => item.materialType))];
    const channels = [...new Set(currentRawData.map(item => item.channel))];
    
    DataGenerator.materialTypes = materialTypes;
    DataGenerator.channels = channels;
    
    if (!currentAggregatedData) {
        currentAggregatedData = {
            byMaterialType: DataGenerator.aggregateByMaterialType(currentRawData),
            byChannel: DataGenerator.aggregateByChannel(currentRawData),
            byMaterialTypeAndChannel: DataGenerator.aggregateByMaterialTypeAndChannel(currentRawData)
        };
    }
    
    const validationResults = DataValidator.validateDataConsistency(currentRawData, currentAggregatedData);
    const validationReport = DataValidator.generateValidationReport(validationResults);
    
    document.getElementById('validationStatus').style.display = 'block';
    document.getElementById('dataTableContainer').style.display = 'block';
    document.getElementById('dataSummary').style.display = 'block';
    document.getElementById('chartsGrid').style.display = 'grid';
    document.getElementById('emptyState').style.display = 'none';
    
    document.getElementById('refreshBtn').disabled = false;
    document.getElementById('exportCSVBtn').disabled = false;
    document.getElementById('exportChartsBtn').disabled = false;
    
    showValidationResults(validationReport, currentRawData);
    renderDataTable(currentRawData);
    updateDataSummary(currentRawData, currentAggregatedData);
    
    requestAnimationFrame(() => {
        ChartGenerator.initCharts();
        ChartGenerator.renderAllCharts(currentAggregatedData);
    });
}

function saveToLocalStorage() {
    try {
        const dataToSave = {
            rawData: currentRawData,
            aggregatedData: currentAggregatedData,
            timestamp: new Date().toISOString()
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
        console.log('数据已保存到本地存储');
    } catch (error) {
        console.error('保存到本地存储失败:', error);
    }
}

function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const fileName = file.name.toLowerCase();
    if (!fileName.endsWith('.xlsx') && !fileName.endsWith('.xls') && !fileName.endsWith('.csv')) {
        alert('请上传Excel文件（.xlsx, .xls, .csv格式）');
        return;
    }
    
    document.getElementById('fileInfo').textContent = `正在读取文件: ${file.name}...`;
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            const data = e.target.result;
            let workbook;
            
            if (fileName.endsWith('.csv')) {
                workbook = XLSX.read(data, { type: 'string' });
            } else {
                workbook = XLSX.read(data, { type: 'array' });
            }
            
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];
            const jsonData = XLSX.utils.sheet_to_json(worksheet);
            
            if (jsonData.length === 0) {
                alert('文件为空，请上传包含数据的Excel文件');
                return;
            }
            
            const parsedData = parseExcelData(jsonData);
            
            if (parsedData.errors.length > 0) {
                showDataValidationErrors(parsedData.errors);
                return;
            }
            
            currentRawData = parsedData.data;
            document.getElementById('fileInfo').textContent = `已加载文件: ${file.name} (${currentRawData.length} 条记录)`;
            
            processData(currentRawData);
            
        } catch (error) {
            console.error('文件读取错误:', error);
            alert('文件读取失败，请检查文件格式是否正确');
            document.getElementById('fileInfo').textContent = '文件读取失败';
        }
    };
    
    reader.onerror = function() {
        alert('文件读取失败');
        document.getElementById('fileInfo').textContent = '文件读取失败';
    };
    
    if (fileName.endsWith('.csv')) {
        reader.readAsText(file);
    } else {
        reader.readAsArrayBuffer(file);
    }
}

function parseExcelData(jsonData) {
    const result = {
        data: [],
        errors: []
    };
    
    const columnMapping = {
        '素材类型': 'materialType',
        '投放渠道': 'channel',
        '曝光量': 'exposure',
        '点击量': 'clicks',
        '转化量': 'conversions'
    };
    
    const expectedColumns = Object.keys(columnMapping);
    const actualColumns = Object.keys(jsonData[0] || {});
    
    const missingColumns = expectedColumns.filter(col => 
        !actualColumns.some(actualCol => 
            actualCol.toLowerCase().includes(col.toLowerCase()) || 
            col.toLowerCase().includes(actualCol.toLowerCase())
        )
    );
    
    if (missingColumns.length > 0) {
        result.errors.push({
            type: 'missing_columns',
            message: `缺少必要的列: ${missingColumns.join(', ')}`,
            row: null,
            column: null
        });
        return result;
    }
    
    const columnKeys = {};
    expectedColumns.forEach(expectedCol => {
        const matchedKey = actualColumns.find(actualCol => 
            actualCol.toLowerCase().includes(expectedCol.toLowerCase()) || 
            expectedCol.toLowerCase().includes(actualCol.toLowerCase())
        );
        if (matchedKey) {
            columnKeys[columnMapping[expectedCol]] = matchedKey;
        }
    });
    
    jsonData.forEach((row, index) => {
        const rowNumber = index + 2;
        const errors = [];
        
        const materialType = row[columnKeys.materialType]?.toString().trim() || '';
        const channel = row[columnKeys.channel]?.toString().trim() || '';
        const exposure = parseNumber(row[columnKeys.exposure]);
        const clicks = parseNumber(row[columnKeys.clicks]);
        const conversions = parseNumber(row[columnKeys.conversions]);
        
        if (!materialType) {
            errors.push({
                type: 'missing_value',
                message: '素材类型不能为空',
                row: rowNumber,
                column: '素材类型'
            });
        }
        
        if (!channel) {
            errors.push({
                type: 'missing_value',
                message: '投放渠道不能为空',
                row: rowNumber,
                column: '投放渠道'
            });
        }
        
        if (isNaN(exposure) || exposure < 0) {
            errors.push({
                type: 'invalid_value',
                message: '曝光量必须是有效的非负数',
                row: rowNumber,
                column: '曝光量'
            });
        }
        
        if (isNaN(clicks) || clicks < 0) {
            errors.push({
                type: 'invalid_value',
                message: '点击量必须是有效的非负数',
                row: rowNumber,
                column: '点击量'
            });
        }
        
        if (isNaN(conversions) || conversions < 0) {
            errors.push({
                type: 'invalid_value',
                message: '转化量必须是有效的非负数',
                row: rowNumber,
                column: '转化量'
            });
        }
        
        if (errors.length > 0) {
            result.errors.push(...errors);
        } else {
            result.data.push({
                id: rowNumber - 1,
                materialType: materialType,
                channel: channel,
                exposure: exposure,
                clicks: clicks,
                conversions: conversions
            });
        }
    });
    
    return result;
}

function parseNumber(value) {
    if (value === null || value === undefined || value === '') {
        return NaN;
    }
    
    if (typeof value === 'number') {
        return value;
    }
    
    const parsed = parseFloat(value.toString().replace(/,/g, '').trim());
    return isNaN(parsed) ? NaN : Math.floor(parsed);
}

function showDataValidationErrors(errors) {
    const validationStatus = document.getElementById('validationStatus');
    const validationResult = document.getElementById('validationResult');
    
    validationStatus.style.display = 'block';
    document.getElementById('emptyState').style.display = 'none';
    document.getElementById('dataTableContainer').style.display = 'none';
    document.getElementById('dataSummary').style.display = 'none';
    document.getElementById('chartsGrid').style.display = 'none';
    
    document.getElementById('refreshBtn').disabled = true;
    document.getElementById('exportCSVBtn').disabled = true;
    document.getElementById('exportChartsBtn').disabled = true;
    
    let errorHtml = `
        <div class="validation-result error">
            <span class="icon">❌</span>
            <span>数据校验失败！发现 ${errors.length} 个错误</span>
        </div>
        <div class="error-details">
            <h4>错误详情：</h4>
            <ul class="error-list">
    `;
    
    errors.forEach(error => {
        const hasRow = error.row !== null;
        const errorId = `error-${error.row || Math.random()}`;
        
        errorHtml += `
            <li class="error-item" id="${errorId}">
                <strong>
                    ${error.row ? `第 ${error.row} 行` : ''}
                    ${error.column ? ` - ${error.column} 列` : ''}
                </strong>: ${error.message}
                ${hasRow ? `<a onclick="scrollToRow(${error.row})">定位到该行</a>` : ''}
            </li>
        `;
    });
    
    errorHtml += `
            </ul>
        </div>
    `;
    
    validationResult.innerHTML = errorHtml;
    
    showToast(`数据校验失败，发现 ${errors.length} 个错误`, 'error');
}

function scrollToRow(rowNumber) {
    const tableContainer = document.getElementById('dataTableContainer');
    if (tableContainer.style.display === 'none') {
        alert('请先修复数据错误并重新上传');
        return;
    }
    
    const tableBody = document.getElementById('dataTableBody');
    const rows = tableBody.querySelectorAll('tr');
    
    let targetRow = null;
    rows.forEach(row => {
        const firstCell = row.querySelector('td:first-child');
        if (firstCell && firstCell.textContent.trim() === rowNumber.toString()) {
            targetRow = row;
        }
    });
    
    if (targetRow) {
        targetRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        
        targetRow.style.backgroundColor = '#fef2f2';
        setTimeout(() => {
            targetRow.style.backgroundColor = '';
        }, 2000);
    }
}

function loadSampleData() {
    currentRawData = DataGenerator.generateRandomData(150);
    document.getElementById('fileInfo').textContent = `已加载示例数据 (${currentRawData.length} 条记录)`;
    processData(currentRawData);
}

function refreshData() {
    if (currentRawData && currentRawData.length > 0) {
        const materialTypes = [...new Set(currentRawData.map(item => item.materialType))];
        const channels = [...new Set(currentRawData.map(item => item.channel))];
        
        DataGenerator.materialTypes = materialTypes;
        DataGenerator.channels = channels;
        
        currentAggregatedData = {
            byMaterialType: DataGenerator.aggregateByMaterialType(currentRawData),
            byChannel: DataGenerator.aggregateByChannel(currentRawData),
            byMaterialTypeAndChannel: DataGenerator.aggregateByMaterialTypeAndChannel(currentRawData)
        };
        
        const validationResults = DataValidator.validateDataConsistency(currentRawData, currentAggregatedData);
        const validationReport = DataValidator.generateValidationReport(validationResults);
        
        showValidationResults(validationReport, currentRawData);
        renderDataTable(currentRawData);
        updateDataSummary(currentRawData, currentAggregatedData);
        
        requestAnimationFrame(() => {
            ChartGenerator.resizeAllCharts();
            ChartGenerator.renderAllCharts(currentAggregatedData);
        });
        
        saveToLocalStorage();
        
        showToast('数据已刷新', 'success');
    }
}

function processData(rawData) {
    const materialTypes = [...new Set(rawData.map(item => item.materialType))];
    const channels = [...new Set(rawData.map(item => item.channel))];
    
    DataGenerator.materialTypes = materialTypes;
    DataGenerator.channels = channels;
    
    currentAggregatedData = {
        byMaterialType: DataGenerator.aggregateByMaterialType(rawData),
        byChannel: DataGenerator.aggregateByChannel(rawData),
        byMaterialTypeAndChannel: DataGenerator.aggregateByMaterialTypeAndChannel(rawData)
    };
    
    const validationResults = DataValidator.validateDataConsistency(rawData, currentAggregatedData);
    const validationReport = DataValidator.generateValidationReport(validationResults);
    
    document.getElementById('validationStatus').style.display = 'block';
    document.getElementById('dataTableContainer').style.display = 'block';
    document.getElementById('dataSummary').style.display = 'block';
    document.getElementById('chartsGrid').style.display = 'grid';
    document.getElementById('emptyState').style.display = 'none';
    
    document.getElementById('refreshBtn').disabled = false;
    document.getElementById('exportCSVBtn').disabled = false;
    document.getElementById('exportChartsBtn').disabled = false;
    
    showValidationResults(validationReport, rawData);
    renderDataTable(rawData);
    updateDataSummary(rawData, currentAggregatedData);
    
    requestAnimationFrame(() => {
        ChartGenerator.initCharts();
        ChartGenerator.renderAllCharts(currentAggregatedData);
    });
    
    saveToLocalStorage();
    
    console.log('原始数据样本:', rawData.slice(0, 5));
    console.log('按素材类型聚合:', currentAggregatedData.byMaterialType);
    console.log('按渠道聚合:', currentAggregatedData.byChannel);
    console.log('交叉聚合:', currentAggregatedData.byMaterialTypeAndChannel);
    console.log('数据校验结果:', validationResults);
    
    showToast(`数据加载完成，共 ${rawData.length} 条记录`, 'success');
}

function showValidationResults(validationReport, rawData) {
    const validationResultElement = document.getElementById('validationResult');
    
    let html = '';
    
    if (validationReport.status === 'success') {
        html = `
            <div class="validation-result success">
                <span class="icon">${validationReport.icon}</span>
                <span>${validationReport.message}</span>
            </div>
            <div style="margin-top: 12px; font-size: 0.85rem; color: #64748b;">
                <p>• 原始数据总计：曝光 ${DataGenerator.formatNumber(validationReport.details.rawTotals.exposure)} | 点击 ${DataGenerator.formatNumber(validationReport.details.rawTotals.clicks)} | 转化 ${DataGenerator.formatNumber(validationReport.details.rawTotals.conversions)}</p>
                <p>• 聚合数据总计：曝光 ${DataGenerator.formatNumber(validationReport.details.aggregatedTotals.exposure)} | 点击 ${DataGenerator.formatNumber(validationReport.details.aggregatedTotals.clicks)} | 转化 ${DataGenerator.formatNumber(validationReport.details.aggregatedTotals.conversions)}</p>
                <p>• 数据记录数：${rawData.length} 条</p>
            </div>
        `;
    } else {
        html = `
            <div class="validation-result error">
                <span class="icon">${validationReport.icon}</span>
                <span>${validationReport.message}</span>
            </div>
            <div class="error-details">
                <h4>错误详情：</h4>
                <ul class="error-list">
                    ${validationReport.errors.map(error => `
                        <li class="error-item">
                            <strong>${error.message}</strong>
                            ${error.details ? `
                                <div style="margin-top: 4px; font-size: 0.8rem; opacity: 0.8;">
                                    ${JSON.stringify(error.details)}
                                </div>
                            ` : ''}
                        </li>
                    `).join('')}
                </ul>
            </div>
        `;
    }
    
    validationResultElement.innerHTML = html;
}

function renderDataTable(rawData) {
    const tableBody = document.getElementById('dataTableBody');
    
    let html = '';
    
    rawData.forEach((item, index) => {
        const rowNumber = index + 2;
        
        const hasClickError = item.clicks > item.exposure;
        const hasConversionError = item.conversions > item.clicks;
        const hasAnyError = hasClickError || hasConversionError;
        
        const rowClass = hasAnyError ? 'error-row' : '';
        
        const exposureClass = '';
        const clickClass = hasClickError ? 'error-cell' : '';
        const conversionClass = hasConversionError ? 'error-cell' : '';
        
        html += `
            <tr class="${rowClass}" data-row="${rowNumber}">
                <td>${rowNumber}</td>
                <td>${item.materialType}</td>
                <td>${item.channel}</td>
                <td class="${exposureClass}">${DataGenerator.formatNumber(item.exposure)}</td>
                <td class="${clickClass}">
                    ${DataGenerator.formatNumber(item.clicks)}
                    ${hasClickError ? '<span class="error-badge">大于曝光量</span>' : ''}
                </td>
                <td class="${conversionClass}">
                    ${DataGenerator.formatNumber(item.conversions)}
                    ${hasConversionError ? '<span class="error-badge">大于点击量</span>' : ''}
                </td>
            </tr>
        `;
    });
    
    tableBody.innerHTML = html;
}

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
    
    const materialTypeCount = Object.keys(aggregatedData.byMaterialType).length;
    const channelCount = Object.keys(aggregatedData.byChannel).length;
    
    const stats = [
        {
            label: '投放记录数',
            value: totalRecords + ' 条',
            icon: '📊'
        },
        {
            label: '素材类型数',
            value: materialTypeCount + ' 种',
            icon: '🎬'
        },
        {
            label: '投放渠道数',
            value: channelCount + ' 个',
            icon: '📱'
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
            <div class="icon">${stat.icon}</div>
            <div class="label">${stat.label}</div>
            <div class="value">${stat.value}</div>
        </div>
    `).join('');
}

function updateHeatmapColorRange() {
    const minValue = parseFloat(document.getElementById('heatmapMin').value);
    const maxValue = parseFloat(document.getElementById('heatmapMax').value);
    
    document.getElementById('heatmapMinValue').textContent = minValue + '%';
    document.getElementById('heatmapMaxValue').textContent = maxValue + '%';
    
    if (minValue >= maxValue) {
        showToast('最小值不能大于或等于最大值', 'error');
        return;
    }
    
    ChartGenerator.updateHeatmapColorRange(minValue, maxValue);
}

function exportToCSV() {
    if (!currentRawData || currentRawData.length === 0) {
        showToast('没有数据可导出', 'error');
        return;
    }
    
    let csvContent = '\ufeff';
    
    csvContent += '原始数据明细\n';
    const rawHeaders = ['行号', '素材类型', '投放渠道', '曝光量', '点击量', '转化量'];
    csvContent += rawHeaders.join(',') + '\n';
    
    currentRawData.forEach((item, index) => {
        const rowNumber = index + 2;
        const row = [
            rowNumber,
            '"' + item.materialType + '"',
            '"' + item.channel + '"',
            item.exposure,
            item.clicks,
            item.conversions
        ];
        csvContent += row.join(',') + '\n';
    });
    
    csvContent += '\n';
    
    if (currentAggregatedData) {
        csvContent += '按素材类型聚合\n';
        const materialHeaders = ['素材类型', '曝光量', '点击量', '转化量', '点击率', '转化率'];
        csvContent += materialHeaders.join(',') + '\n';
        
        Object.entries(currentAggregatedData.byMaterialType).forEach(([type, data]) => {
            const ctr = DataGenerator.calculateCTR(data.clicks, data.exposure);
            const cv = DataGenerator.calculateConversionRate(data.conversions, data.clicks);
            const row = [
                '"' + type + '"',
                data.exposure,
                data.clicks,
                data.conversions,
                ctr.toFixed(2) + '%',
                cv.toFixed(2) + '%'
            ];
            csvContent += row.join(',') + '\n';
        });
        
        csvContent += '\n';
        
        csvContent += '按渠道聚合\n';
        const channelHeaders = ['投放渠道', '曝光量', '点击量', '转化量', '点击率', '转化率'];
        csvContent += channelHeaders.join(',') + '\n';
        
        Object.entries(currentAggregatedData.byChannel).forEach(([channel, data]) => {
            const ctr = DataGenerator.calculateCTR(data.clicks, data.exposure);
            const cv = DataGenerator.calculateConversionRate(data.conversions, data.clicks);
            const row = [
                '"' + channel + '"',
                data.exposure,
                data.clicks,
                data.conversions,
                ctr.toFixed(2) + '%',
                cv.toFixed(2) + '%'
            ];
            csvContent += row.join(',') + '\n';
        });
        
        csvContent += '\n';
        
        csvContent += '素材类型与渠道交叉聚合\n';
        const crossHeaders = ['素材类型', '投放渠道', '曝光量', '点击量', '转化量', '点击率', '转化率'];
        csvContent += crossHeaders.join(',') + '\n';
        
        Object.entries(currentAggregatedData.byMaterialTypeAndChannel).forEach(([type, channelsData]) => {
            Object.entries(channelsData).forEach(([channel, data]) => {
                const ctr = DataGenerator.calculateCTR(data.clicks, data.exposure);
                const cv = DataGenerator.calculateConversionRate(data.conversions, data.clicks);
                const row = [
                    '"' + type + '"',
                    '"' + channel + '"',
                    data.exposure,
                    data.clicks,
                    data.conversions,
                    ctr.toFixed(2) + '%',
                    cv.toFixed(2) + '%'
                ];
                csvContent += row.join(',') + '\n';
            });
        });
    }
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `内容投放分析报告_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('CSV文件已导出', 'success');
    console.log('CSV文件已导出');
}

async function exportCharts() {
    const chartURLs = ChartGenerator.getChartDataURLs();
    
    if (chartURLs.length === 0) {
        showToast('没有图表可导出', 'error');
        return;
    }
    
    showToast('正在准备导出...', 'success');
    
    try {
        if (typeof JSZip !== 'undefined') {
            const zip = new JSZip();
            
            for (const chart of chartURLs) {
                const base64Data = chart.url.split(',')[1];
                zip.file(`${chart.name}_${new Date().toISOString().slice(0, 10)}.png`, base64Data, { base64: true });
            }
            
            const content = await zip.generateAsync({ type: 'blob' });
            const link = document.createElement('a');
            link.href = URL.createObjectURL(content);
            link.download = `分析图表_${new Date().toISOString().slice(0, 10)}.zip`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            showToast('图表已打包为ZIP文件导出', 'success');
        } else {
            chartURLs.forEach((chart, index) => {
                setTimeout(() => {
                    const link = document.createElement('a');
                    link.href = chart.url;
                    link.download = `${chart.name}_${new Date().toISOString().slice(0, 10)}.png`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                }, index * 300);
            });
            
            showToast(`正在导出 ${chartURLs.length} 张图表`, 'success');
        }
    } catch (error) {
        console.error('导出图表失败:', error);
        showToast('导出图表失败', 'error');
    }
    
    console.log('图表已导出:', chartURLs.length, '张');
}

function showToast(message, type = 'success') {
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}
