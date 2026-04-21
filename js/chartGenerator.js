const ChartGenerator = {
    materialTypeGroupChart: null,
    channelCTRChart: null,
    conversionHeatmap: null,
    
    currentAggregatedData: null,
    currentHeatmapMin: 0,
    currentHeatmapMax: 20,
    isMobile: false,
    
    initCharts() {
        this.checkMobile();
        this.disposeCharts();
        
        this.materialTypeGroupChart = echarts.init(document.getElementById('materialTypeGroupChart'));
        this.channelCTRChart = echarts.init(document.getElementById('channelCTRChart'));
        this.conversionHeatmap = echarts.init(document.getElementById('conversionHeatmap'));
        
        this.resizeAllCharts();
        
        window.addEventListener('resize', () => {
            this.checkMobile();
            this.resizeAllCharts();
        });
    },
    
    checkMobile() {
        this.isMobile = window.innerWidth <= 768;
    },
    
    resizeAllCharts() {
        if (this.materialTypeGroupChart) {
            this.materialTypeGroupChart.resize();
        }
        if (this.channelCTRChart) {
            this.channelCTRChart.resize();
        }
        if (this.conversionHeatmap) {
            this.conversionHeatmap.resize();
        }
    },
    
    renderMaterialTypeGroupChart(byMaterialType) {
        const materialTypes = Object.keys(byMaterialType);
        
        const exposureData = materialTypes.map(type => byMaterialType[type].exposure);
        const clicksData = materialTypes.map(type => byMaterialType[type].clicks);
        const conversionsData = materialTypes.map(type => byMaterialType[type].conversions);
        
        const option = {
            tooltip: {
                trigger: 'axis',
                axisPointer: {
                    type: 'shadow'
                },
                formatter: function(params) {
                    let result = params[0].name + '<br/>';
                    params.forEach(param => {
                        let value = param.value;
                        value = ChartGenerator.formatNumber(value);
                        result += param.marker + param.seriesName + ': ' + value + '<br/>';
                    });
                    return result;
                },
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderColor: '#e2e8f0',
                borderWidth: 1,
                textStyle: {
                    color: '#1e293b',
                    fontSize: 12
                }
            },
            legend: {
                data: ['曝光量', '点击量', '转化量'],
                top: 0,
                textStyle: {
                    fontSize: 12,
                    color: '#64748b'
                },
                itemWidth: 14,
                itemHeight: 14
            },
            grid: {
                left: '3%',
                right: '3%',
                bottom: '3%',
                top: '12%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: materialTypes,
                axisLabel: {
                    rotate: this.isMobile ? 45 : 30,
                    fontSize: this.isMobile ? 10 : 11,
                    color: '#64748b',
                    interval: 0
                },
                axisLine: {
                    lineStyle: {
                        color: '#e2e8f0'
                    }
                },
                splitLine: {
                    show: false
                }
            },
            yAxis: {
                type: 'value',
                name: '数量',
                axisLabel: {
                    formatter: function(value) {
                        return ChartGenerator.formatNumber(value);
                    },
                    color: '#64748b',
                    fontSize: 11
                },
                axisLine: {
                    show: false
                },
                splitLine: {
                    lineStyle: {
                        color: '#f1f5f9',
                        type: 'dashed'
                    }
                }
            },
            series: [
                {
                    name: '曝光量',
                    type: 'bar',
                    data: exposureData,
                    barWidth: '22%',
                    itemStyle: {
                        color: '#2563eb',
                        borderRadius: [4, 4, 0, 0]
                    },
                    emphasis: {
                        itemStyle: {
                            color: '#1d4ed8',
                            shadowBlur: 10,
                            shadowColor: 'rgba(37, 99, 235, 0.3)'
                        }
                    },
                    label: {
                        show: true,
                        position: 'top',
                        formatter: function(params) {
                            return ChartGenerator.formatNumber(params.value);
                        },
                        fontSize: 10,
                        fontWeight: 600,
                        color: '#1e293b'
                    },
                    animationDuration: 1000,
                    animationEasing: 'cubicOut'
                },
                {
                    name: '点击量',
                    type: 'bar',
                    data: clicksData,
                    barWidth: '22%',
                    itemStyle: {
                        color: '#10b981',
                        borderRadius: [4, 4, 0, 0]
                    },
                    emphasis: {
                        itemStyle: {
                            color: '#059669',
                            shadowBlur: 10,
                            shadowColor: 'rgba(16, 185, 129, 0.3)'
                        }
                    },
                    label: {
                        show: true,
                        position: 'top',
                        formatter: function(params) {
                            return ChartGenerator.formatNumber(params.value);
                        },
                        fontSize: 10,
                        fontWeight: 600,
                        color: '#1e293b'
                    },
                    animationDuration: 1000,
                    animationEasing: 'cubicOut'
                },
                {
                    name: '转化量',
                    type: 'bar',
                    data: conversionsData,
                    barWidth: '22%',
                    itemStyle: {
                        color: '#ef4444',
                        borderRadius: [4, 4, 0, 0]
                    },
                    emphasis: {
                        itemStyle: {
                            color: '#dc2626',
                            shadowBlur: 10,
                            shadowColor: 'rgba(239, 68, 68, 0.3)'
                        }
                    },
                    label: {
                        show: true,
                        position: 'top',
                        formatter: function(params) {
                            return ChartGenerator.formatNumber(params.value);
                        },
                        fontSize: 10,
                        fontWeight: 600,
                        color: '#1e293b'
                    },
                    animationDuration: 1000,
                    animationEasing: 'cubicOut'
                }
            ]
        };
        
        this.materialTypeGroupChart.setOption(option, true);
    },
    
    renderChannelCTRChart(byChannel) {
        const channels = Object.keys(byChannel);
        
        const ctrData = channels.map(channel => {
            return {
                channel: channel,
                ctr: DataGenerator.calculateCTR(byChannel[channel].clicks, byChannel[channel].exposure)
            };
        });
        
        ctrData.sort((a, b) => a.ctr - b.ctr);
        
        const sortedChannels = ctrData.map(item => item.channel);
        const sortedCTR = ctrData.map(item => item.ctr);
        
        const maxCTR = Math.max(...sortedCTR);
        const minCTR = Math.min(...sortedCTR);
        
        const colors = sortedCTR.map(ctr => {
            const ratio = (ctr - minCTR) / (maxCTR - minCTR || 1);
            const r = Math.round(37 + ratio * (16 - 37));
            const g = Math.round(99 + ratio * (87 - 99));
            const b = Math.round(235 + ratio * (219 - 235));
            return `rgb(${r}, ${g}, ${b})`;
        });
        
        const option = {
            tooltip: {
                trigger: 'axis',
                axisPointer: {
                    type: 'shadow'
                },
                formatter: function(params) {
                    return params[0].name + '<br/>' + 
                           params[0].marker + '点击率: ' + 
                           params[0].value.toFixed(2) + '%';
                },
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderColor: '#e2e8f0',
                borderWidth: 1,
                textStyle: {
                    color: '#1e293b',
                    fontSize: 12
                }
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                top: '3%',
                containLabel: true
            },
            xAxis: {
                type: 'value',
                name: '点击率(%)',
                axisLabel: {
                    formatter: '{value}%',
                    color: '#64748b',
                    fontSize: 11
                },
                axisLine: {
                    show: false
                },
                splitLine: {
                    lineStyle: {
                        color: '#f1f5f9',
                        type: 'dashed'
                    }
                }
            },
            yAxis: {
                type: 'category',
                data: sortedChannels,
                axisLabel: {
                    fontSize: this.isMobile ? 10 : 11,
                    color: '#64748b'
                },
                axisLine: {
                    lineStyle: {
                        color: '#e2e8f0'
                    }
                },
                splitLine: {
                    show: false
                }
            },
            series: [
                {
                    name: '点击率',
                    type: 'bar',
                    data: sortedCTR,
                    barWidth: '50%',
                    itemStyle: {
                        color: function(params) {
                            return colors[params.dataIndex];
                        },
                        borderRadius: [0, 4, 4, 0]
                    },
                    emphasis: {
                        itemStyle: {
                            shadowBlur: 8,
                            shadowOffsetX: 0,
                            shadowColor: 'rgba(0, 0, 0, 0.15)'
                        }
                    },
                    label: {
                        show: true,
                        position: 'right',
                        formatter: '{c}%',
                        fontSize: 11,
                        fontWeight: 600,
                        color: '#1e293b'
                    },
                    animationDuration: 1000,
                    animationEasing: 'cubicOut'
                }
            ]
        };
        
        this.channelCTRChart.setOption(option, true);
    },
    
    renderConversionHeatmap(byMaterialTypeAndChannel, minValue = null, maxValue = null) {
        const materialTypes = DataGenerator.materialTypes;
        const channels = DataGenerator.channels;
        
        this.currentAggregatedData = byMaterialTypeAndChannel;
        
        const heatmapData = [];
        let maxConversionRate = 0;
        let minConversionRate = 100;
        
        materialTypes.forEach((type, typeIndex) => {
            channels.forEach((channel, channelIndex) => {
                const data = byMaterialTypeAndChannel[type][channel];
                const conversionRate = DataGenerator.calculateConversionRate(
                    data.conversions,
                    data.clicks
                );
                
                heatmapData.push([channelIndex, typeIndex, conversionRate]);
                
                if (conversionRate > maxConversionRate) maxConversionRate = conversionRate;
                if (conversionRate < minConversionRate) minConversionRate = conversionRate;
            });
        });
        
        if (minValue === null) {
            this.currentHeatmapMin = Math.max(0, minConversionRate - 2);
        } else {
            this.currentHeatmapMin = minValue;
        }
        
        if (maxValue === null) {
            this.currentHeatmapMax = Math.min(50, maxConversionRate + 2);
        } else {
            this.currentHeatmapMax = maxValue;
        }
        
        document.getElementById('heatmapMin').value = this.currentHeatmapMin;
        document.getElementById('heatmapMax').value = this.currentHeatmapMax;
        document.getElementById('heatmapMinValue').textContent = this.currentHeatmapMin + '%';
        document.getElementById('heatmapMaxValue').textContent = this.currentHeatmapMax + '%';
        
        const option = {
            tooltip: {
                position: 'top',
                formatter: function(params) {
                    const channel = channels[params.data[0]];
                    const type = materialTypes[params.data[1]];
                    const conversionRate = params.data[2];
                    const data = byMaterialTypeAndChannel[type][channel];
                    
                    return `
                        <strong>${type} - ${channel}</strong><br/>
                        转化率: ${conversionRate.toFixed(2)}%<br/>
                        曝光量: ${ChartGenerator.formatNumber(data.exposure)}<br/>
                        点击量: ${ChartGenerator.formatNumber(data.clicks)}<br/>
                        转化量: ${ChartGenerator.formatNumber(data.conversions)}
                    `;
                },
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderColor: '#e2e8f0',
                borderWidth: 1,
                textStyle: {
                    color: '#1e293b',
                    fontSize: 12
                }
            },
            grid: {
                height: '55%',
                top: '12%',
                left: '8%',
                right: '12%'
            },
            xAxis: {
                type: 'category',
                data: channels,
                splitArea: {
                    show: true,
                    areaStyle: {
                        color: ['rgba(241, 245, 249, 0.3)', 'rgba(255, 255, 255, 0.3)']
                    }
                },
                axisLabel: {
                    rotate: this.isMobile ? 90 : 30,
                    fontSize: this.isMobile ? 9 : 11,
                    color: '#64748b',
                    interval: 0
                },
                axisLine: {
                    lineStyle: {
                        color: '#e2e8f0'
                    }
                },
                splitLine: {
                    show: false
                }
            },
            yAxis: {
                type: 'category',
                data: materialTypes,
                splitArea: {
                    show: true,
                    areaStyle: {
                        color: ['rgba(241, 245, 249, 0.3)', 'rgba(255, 255, 255, 0.3)']
                    }
                },
                axisLabel: {
                    fontSize: this.isMobile ? 9 : 11,
                    color: '#64748b'
                },
                axisLine: {
                    lineStyle: {
                        color: '#e2e8f0'
                    }
                },
                splitLine: {
                    show: false
                }
            },
            visualMap: {
                min: this.currentHeatmapMin,
                max: this.currentHeatmapMax,
                calculable: true,
                orient: 'vertical',
                right: '2%',
                top: '12%',
                inRange: {
                    color: [
                        '#f0fdf4',
                        '#dcfce7',
                        '#bbf7d0',
                        '#86efac',
                        '#4ade80',
                        '#22c55e',
                        '#16a34a',
                        '#15803d'
                    ]
                },
                textStyle: {
                    fontSize: 11,
                    color: '#64748b'
                },
                formatter: function(value) {
                    return value.toFixed(2) + '%';
                }
            },
            series: [
                {
                    name: '转化率',
                    type: 'heatmap',
                    data: heatmapData,
                    label: {
                        show: !this.isMobile,
                        fontSize: this.isMobile ? 8 : 10,
                        color: '#1e293b',
                        formatter: function(params) {
                            return params.value[2].toFixed(1) + '%';
                        }
                    },
                    emphasis: {
                        itemStyle: {
                            shadowBlur: 12,
                            shadowColor: 'rgba(0, 0, 0, 0.2)'
                        }
                    },
                    animationDuration: 1000,
                    animationEasing: 'cubicOut'
                }
            ]
        };
        
        this.conversionHeatmap.setOption(option, true);
    },
    
    updateHeatmapColorRange(minValue, maxValue) {
        if (this.currentAggregatedData) {
            this.renderConversionHeatmap(this.currentAggregatedData, minValue, maxValue);
        }
    },
    
    renderAllCharts(aggregatedData) {
        this.renderMaterialTypeGroupChart(aggregatedData.byMaterialType);
        this.renderChannelCTRChart(aggregatedData.byChannel);
        this.renderConversionHeatmap(aggregatedData.byMaterialTypeAndChannel);
    },
    
    disposeCharts() {
        if (this.materialTypeGroupChart) {
            this.materialTypeGroupChart.dispose();
            this.materialTypeGroupChart = null;
        }
        if (this.channelCTRChart) {
            this.channelCTRChart.dispose();
            this.channelCTRChart = null;
        }
        if (this.conversionHeatmap) {
            this.conversionHeatmap.dispose();
            this.conversionHeatmap = null;
        }
    },
    
    getChartDataURLs() {
        const urls = [];
        
        if (this.materialTypeGroupChart) {
            urls.push({
                name: '素材类型效果对比',
                url: this.materialTypeGroupChart.getDataURL({
                    type: 'png',
                    pixelRatio: 2,
                    backgroundColor: '#ffffff'
                })
            });
        }
        
        if (this.channelCTRChart) {
            urls.push({
                name: '各渠道点击率排名',
                url: this.channelCTRChart.getDataURL({
                    type: 'png',
                    pixelRatio: 2,
                    backgroundColor: '#ffffff'
                })
            });
        }
        
        if (this.conversionHeatmap) {
            urls.push({
                name: '转化率热力图',
                url: this.conversionHeatmap.getDataURL({
                    type: 'png',
                    pixelRatio: 2,
                    backgroundColor: '#ffffff'
                })
            });
        }
        
        return urls;
    },
    
    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(2) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(2) + 'K';
        }
        return num.toString();
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChartGenerator;
}
