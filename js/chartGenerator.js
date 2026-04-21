const ChartGenerator = {
    materialTypeGroupChart: null,
    channelCTRChart: null,
    conversionHeatmap: null,
    
    currentAggregatedData: null,
    currentHeatmapMin: 0,
    currentHeatmapMax: 20,
    
    initCharts() {
        this.disposeCharts();
        
        this.materialTypeGroupChart = echarts.init(document.getElementById('materialTypeGroupChart'));
        this.channelCTRChart = echarts.init(document.getElementById('channelCTRChart'));
        this.conversionHeatmap = echarts.init(document.getElementById('conversionHeatmap'));
        
        window.addEventListener('resize', () => {
            this.resizeAllCharts();
        });
    },
    
    resizeAllCharts() {
        if (this.materialTypeGroupChart) this.materialTypeGroupChart.resize();
        if (this.channelCTRChart) this.channelCTRChart.resize();
        if (this.conversionHeatmap) this.conversionHeatmap.resize();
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
                        value = DataGenerator.formatNumber(value);
                        result += param.marker + param.seriesName + ': ' + value + '<br/>';
                    });
                    return result;
                }
            },
            legend: {
                data: ['曝光量', '点击量', '转化量'],
                top: 0,
                textStyle: {
                    fontSize: 12,
                    color: '#2c3e50'
                }
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                top: '12%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: materialTypes,
                axisLabel: {
                    rotate: 30,
                    fontSize: 11,
                    color: '#7f8c8d'
                },
                axisLine: {
                    lineStyle: {
                        color: '#e0e0e0'
                    }
                }
            },
            yAxis: {
                type: 'value',
                name: '数量',
                axisLabel: {
                    formatter: function(value) {
                        return DataGenerator.formatNumber(value);
                    },
                    color: '#7f8c8d'
                },
                axisLine: {
                    lineStyle: {
                        color: '#e0e0e0'
                    }
                },
                splitLine: {
                    lineStyle: {
                        color: '#f0f0f0'
                    }
                }
            },
            series: [
                {
                    name: '曝光量',
                    type: 'bar',
                    data: exposureData,
                    barWidth: '25%',
                    itemStyle: {
                        color: '#3498db',
                        borderRadius: [4, 4, 0, 0]
                    },
                    emphasis: {
                        itemStyle: {
                            color: '#2980b9',
                            shadowBlur: 10,
                            shadowColor: 'rgba(52, 152, 219, 0.3)'
                        }
                    },
                    label: {
                        show: true,
                        position: 'top',
                        formatter: function(params) {
                            return DataGenerator.formatNumber(params.value);
                        },
                        fontSize: 10,
                        fontWeight: 'bold',
                        color: '#2c3e50'
                    },
                    animationDuration: 1000,
                    animationEasing: 'cubicOut'
                },
                {
                    name: '点击量',
                    type: 'bar',
                    data: clicksData,
                    barWidth: '25%',
                    itemStyle: {
                        color: '#2ecc71',
                        borderRadius: [4, 4, 0, 0]
                    },
                    emphasis: {
                        itemStyle: {
                            color: '#27ae60',
                            shadowBlur: 10,
                            shadowColor: 'rgba(46, 204, 113, 0.3)'
                        }
                    },
                    label: {
                        show: true,
                        position: 'top',
                        formatter: function(params) {
                            return DataGenerator.formatNumber(params.value);
                        },
                        fontSize: 10,
                        fontWeight: 'bold',
                        color: '#2c3e50'
                    },
                    animationDuration: 1000,
                    animationEasing: 'cubicOut'
                },
                {
                    name: '转化量',
                    type: 'bar',
                    data: conversionsData,
                    barWidth: '25%',
                    itemStyle: {
                        color: '#e74c3c',
                        borderRadius: [4, 4, 0, 0]
                    },
                    emphasis: {
                        itemStyle: {
                            color: '#c0392b',
                            shadowBlur: 10,
                            shadowColor: 'rgba(231, 76, 60, 0.3)'
                        }
                    },
                    label: {
                        show: true,
                        position: 'top',
                        formatter: function(params) {
                            return DataGenerator.formatNumber(params.value);
                        },
                        fontSize: 10,
                        fontWeight: 'bold',
                        color: '#2c3e50'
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
            const r = Math.round(52 + ratio * (46 - 52));
            const g = Math.round(152 + ratio * (147 - 152));
            const b = Math.round(219 + ratio * (224 - 219));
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
                }
            },
            grid: {
                left: '3%',
                right: '15%',
                bottom: '3%',
                top: '3%',
                containLabel: true
            },
            xAxis: {
                type: 'value',
                name: '点击率(%)',
                axisLabel: {
                    formatter: '{value}%',
                    color: '#7f8c8d'
                },
                axisLine: {
                    lineStyle: {
                        color: '#e0e0e0'
                    }
                },
                splitLine: {
                    lineStyle: {
                        color: '#f0f0f0'
                    }
                }
            },
            yAxis: {
                type: 'category',
                data: sortedChannels,
                axisLabel: {
                    fontSize: 11,
                    color: '#7f8c8d'
                },
                axisLine: {
                    lineStyle: {
                        color: '#e0e0e0'
                    }
                }
            },
            series: [
                {
                    name: '点击率',
                    type: 'bar',
                    data: sortedCTR,
                    barWidth: '60%',
                    itemStyle: {
                        color: function(params) {
                            return colors[params.dataIndex];
                        },
                        borderRadius: [0, 4, 4, 0]
                    },
                    emphasis: {
                        itemStyle: {
                            shadowBlur: 10,
                            shadowOffsetX: 0,
                            shadowColor: 'rgba(0, 0, 0, 0.2)'
                        }
                    },
                    label: {
                        show: true,
                        position: 'right',
                        formatter: '{c}%',
                        fontSize: 11,
                        fontWeight: 'bold',
                        color: '#2c3e50'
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
                        曝光量: ${DataGenerator.formatNumber(data.exposure)}<br/>
                        点击量: ${DataGenerator.formatNumber(data.clicks)}<br/>
                        转化量: ${DataGenerator.formatNumber(data.conversions)}
                    `;
                }
            },
            grid: {
                height: '50%',
                top: '15%',
                left: '10%',
                right: '15%'
            },
            xAxis: {
                type: 'category',
                data: channels,
                splitArea: {
                    show: true
                },
                axisLabel: {
                    rotate: 30,
                    fontSize: 11,
                    color: '#7f8c8d'
                },
                axisLine: {
                    lineStyle: {
                        color: '#e0e0e0'
                    }
                }
            },
            yAxis: {
                type: 'category',
                data: materialTypes,
                splitArea: {
                    show: true
                },
                axisLabel: {
                    fontSize: 11,
                    color: '#7f8c8d'
                },
                axisLine: {
                    lineStyle: {
                        color: '#e0e0e0'
                    }
                }
            },
            visualMap: {
                min: this.currentHeatmapMin,
                max: this.currentHeatmapMax,
                calculable: true,
                orient: 'vertical',
                right: '2%',
                top: '15%',
                inRange: {
                    color: [
                        '#e8f5e9',
                        '#c8e6c9',
                        '#a5d6a7',
                        '#81c784',
                        '#66bb6a',
                        '#4caf50',
                        '#43a047',
                        '#388e3c'
                    ]
                },
                textStyle: {
                    fontSize: 11,
                    color: '#7f8c8d'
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
                        show: true,
                        fontSize: 10,
                        color: '#2c3e50',
                        formatter: function(params) {
                            return params.value[2].toFixed(1) + '%';
                        }
                    },
                    emphasis: {
                        itemStyle: {
                            shadowBlur: 15,
                            shadowColor: 'rgba(0, 0, 0, 0.3)'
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
                    backgroundColor: '#fff'
                })
            });
        }
        
        if (this.channelCTRChart) {
            urls.push({
                name: '各渠道点击率排名',
                url: this.channelCTRChart.getDataURL({
                    type: 'png',
                    pixelRatio: 2,
                    backgroundColor: '#fff'
                })
            });
        }
        
        if (this.conversionHeatmap) {
            urls.push({
                name: '转化率热力图',
                url: this.conversionHeatmap.getDataURL({
                    type: 'png',
                    pixelRatio: 2,
                    backgroundColor: '#fff'
                })
            });
        }
        
        return urls;
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChartGenerator;
}
