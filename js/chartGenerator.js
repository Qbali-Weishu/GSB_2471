const ChartGenerator = {
    materialTypeExposureChart: null,
    materialTypeClickChart: null,
    materialTypeConversionChart: null,
    channelCTRChart: null,
    conversionHeatmap: null,
    
    currentAggregatedData: null,
    currentHeatmapMin: 0,
    currentHeatmapMax: 20,
    
    initCharts() {
        this.disposeCharts();
        
        this.materialTypeExposureChart = echarts.init(document.getElementById('materialTypeExposureChart'));
        this.materialTypeClickChart = echarts.init(document.getElementById('materialTypeClickChart'));
        this.materialTypeConversionChart = echarts.init(document.getElementById('materialTypeConversionChart'));
        this.channelCTRChart = echarts.init(document.getElementById('channelCTRChart'));
        this.conversionHeatmap = echarts.init(document.getElementById('conversionHeatmap'));
        
        window.addEventListener('resize', () => {
            this.resizeAllCharts();
        });
    },
    
    resizeAllCharts() {
        if (this.materialTypeExposureChart) this.materialTypeExposureChart.resize();
        if (this.materialTypeClickChart) this.materialTypeClickChart.resize();
        if (this.materialTypeConversionChart) this.materialTypeConversionChart.resize();
        if (this.channelCTRChart) this.channelCTRChart.resize();
        if (this.conversionHeatmap) this.conversionHeatmap.resize();
    },
    
    renderMaterialTypeExposureChart(byMaterialType) {
        const materialTypes = Object.keys(byMaterialType);
        const exposureData = materialTypes.map(type => byMaterialType[type].exposure);
        
        const option = {
            tooltip: {
                trigger: 'axis',
                axisPointer: {
                    type: 'shadow'
                },
                formatter: function(params) {
                    return params[0].name + '<br/>' + 
                           params[0].marker + '曝光量: ' + 
                           DataGenerator.formatNumber(params[0].value);
                }
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                top: '10%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: materialTypes,
                axisLabel: {
                    rotate: 30,
                    fontSize: 11
                }
            },
            yAxis: {
                type: 'value',
                name: '曝光量',
                axisLabel: {
                    formatter: function(value) {
                        return DataGenerator.formatNumber(value);
                    }
                }
            },
            series: [
                {
                    name: '曝光量',
                    type: 'bar',
                    data: exposureData,
                    barWidth: '60%',
                    itemStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: '#667eea' },
                            { offset: 1, color: '#764ba2' }
                        ]),
                        borderRadius: [8, 8, 0, 0]
                    },
                    emphasis: {
                        itemStyle: {
                            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                { offset: 0, color: '#764ba2' },
                                { offset: 1, color: '#667eea' }
                            ]),
                            shadowBlur: 15,
                            shadowColor: 'rgba(102, 126, 234, 0.5)'
                        }
                    },
                    label: {
                        show: true,
                        position: 'top',
                        formatter: function(params) {
                            return DataGenerator.formatNumber(params.value);
                        },
                        fontSize: 10,
                        fontWeight: 'bold'
                    },
                    animationDuration: 1000,
                    animationEasing: 'cubicOut'
                }
            ]
        };
        
        this.materialTypeExposureChart.setOption(option, true);
    },
    
    renderMaterialTypeClickChart(byMaterialType) {
        const materialTypes = Object.keys(byMaterialType);
        const clicksData = materialTypes.map(type => byMaterialType[type].clicks);
        
        const option = {
            tooltip: {
                trigger: 'axis',
                axisPointer: {
                    type: 'shadow'
                },
                formatter: function(params) {
                    return params[0].name + '<br/>' + 
                           params[0].marker + '点击量: ' + 
                           DataGenerator.formatNumber(params[0].value);
                }
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                top: '10%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: materialTypes,
                axisLabel: {
                    rotate: 30,
                    fontSize: 11
                }
            },
            yAxis: {
                type: 'value',
                name: '点击量',
                axisLabel: {
                    formatter: function(value) {
                        return DataGenerator.formatNumber(value);
                    }
                }
            },
            series: [
                {
                    name: '点击量',
                    type: 'bar',
                    data: clicksData,
                    barWidth: '60%',
                    itemStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: '#f093fb' },
                            { offset: 1, color: '#f5576c' }
                        ]),
                        borderRadius: [8, 8, 0, 0]
                    },
                    emphasis: {
                        itemStyle: {
                            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                { offset: 0, color: '#f5576c' },
                                { offset: 1, color: '#f093fb' }
                            ]),
                            shadowBlur: 15,
                            shadowColor: 'rgba(240, 147, 251, 0.5)'
                        }
                    },
                    label: {
                        show: true,
                        position: 'top',
                        formatter: function(params) {
                            return DataGenerator.formatNumber(params.value);
                        },
                        fontSize: 10,
                        fontWeight: 'bold'
                    },
                    animationDuration: 1000,
                    animationEasing: 'cubicOut'
                }
            ]
        };
        
        this.materialTypeClickChart.setOption(option, true);
    },
    
    renderMaterialTypeConversionChart(byMaterialType) {
        const materialTypes = Object.keys(byMaterialType);
        const conversionsData = materialTypes.map(type => byMaterialType[type].conversions);
        
        const option = {
            tooltip: {
                trigger: 'axis',
                axisPointer: {
                    type: 'shadow'
                },
                formatter: function(params) {
                    return params[0].name + '<br/>' + 
                           params[0].marker + '转化量: ' + 
                           DataGenerator.formatNumber(params[0].value);
                }
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                top: '10%',
                containLabel: true
            },
            xAxis: {
                type: 'category',
                data: materialTypes,
                axisLabel: {
                    rotate: 30,
                    fontSize: 11
                }
            },
            yAxis: {
                type: 'value',
                name: '转化量',
                axisLabel: {
                    formatter: function(value) {
                        return DataGenerator.formatNumber(value);
                    }
                }
            },
            series: [
                {
                    name: '转化量',
                    type: 'bar',
                    data: conversionsData,
                    barWidth: '60%',
                    itemStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: '#4facfe' },
                            { offset: 1, color: '#00f2fe' }
                        ]),
                        borderRadius: [8, 8, 0, 0]
                    },
                    emphasis: {
                        itemStyle: {
                            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                { offset: 0, color: '#00f2fe' },
                                { offset: 1, color: '#4facfe' }
                            ]),
                            shadowBlur: 15,
                            shadowColor: 'rgba(79, 172, 254, 0.5)'
                        }
                    },
                    label: {
                        show: true,
                        position: 'top',
                        formatter: function(params) {
                            return DataGenerator.formatNumber(params.value);
                        },
                        fontSize: 10,
                        fontWeight: 'bold'
                    },
                    animationDuration: 1000,
                    animationEasing: 'cubicOut'
                }
            ]
        };
        
        this.materialTypeConversionChart.setOption(option, true);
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
            const r = Math.round(102 + ratio * (245 - 102));
            const g = Math.round(126 + ratio * (87 - 126));
            const b = Math.round(234 + ratio * (108 - 234));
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
                    formatter: '{value}%'
                }
            },
            yAxis: {
                type: 'category',
                data: sortedChannels,
                axisLabel: {
                    fontSize: 11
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
                        borderRadius: [0, 8, 8, 0]
                    },
                    emphasis: {
                        itemStyle: {
                            shadowBlur: 10,
                            shadowOffsetX: 0,
                            shadowColor: 'rgba(0, 0, 0, 0.3)'
                        }
                    },
                    label: {
                        show: true,
                        position: 'right',
                        formatter: '{c}%',
                        fontSize: 11,
                        fontWeight: 'bold'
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
                    fontSize: 11
                }
            },
            yAxis: {
                type: 'category',
                data: materialTypes,
                splitArea: {
                    show: true
                },
                axisLabel: {
                    fontSize: 11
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
                        '#e0f7fa',
                        '#b2ebf2',
                        '#80deea',
                        '#4dd0e1',
                        '#26c6da',
                        '#00bcd4',
                        '#00acc1',
                        '#0097a7'
                    ]
                },
                textStyle: {
                    fontSize: 11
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
                        formatter: function(params) {
                            return params.value[2].toFixed(1) + '%';
                        }
                    },
                    emphasis: {
                        itemStyle: {
                            shadowBlur: 15,
                            shadowColor: 'rgba(0, 0, 0, 0.5)'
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
        this.renderMaterialTypeExposureChart(aggregatedData.byMaterialType);
        this.renderMaterialTypeClickChart(aggregatedData.byMaterialType);
        this.renderMaterialTypeConversionChart(aggregatedData.byMaterialType);
        this.renderChannelCTRChart(aggregatedData.byChannel);
        this.renderConversionHeatmap(aggregatedData.byMaterialTypeAndChannel);
    },
    
    disposeCharts() {
        if (this.materialTypeExposureChart) {
            this.materialTypeExposureChart.dispose();
            this.materialTypeExposureChart = null;
        }
        if (this.materialTypeClickChart) {
            this.materialTypeClickChart.dispose();
            this.materialTypeClickChart = null;
        }
        if (this.materialTypeConversionChart) {
            this.materialTypeConversionChart.dispose();
            this.materialTypeConversionChart = null;
        }
        if (this.channelCTRChart) {
            this.channelCTRChart.dispose();
            this.channelCTRChart = null;
        }
        if (this.conversionHeatmap) {
            this.conversionHeatmap.dispose();
            this.conversionHeatmap = null;
        }
    }
};

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ChartGenerator;
}
