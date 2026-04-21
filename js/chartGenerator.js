const ChartGenerator = {
    materialTypeChart: null,
    channelCTRChart: null,
    conversionHeatmap: null,
    
    initCharts() {
        this.materialTypeChart = echarts.init(document.getElementById('materialTypeChart'));
        this.channelCTRChart = echarts.init(document.getElementById('channelCTRChart'));
        this.conversionHeatmap = echarts.init(document.getElementById('conversionHeatmap'));
        
        window.addEventListener('resize', () => {
            this.materialTypeChart.resize();
            this.channelCTRChart.resize();
            this.conversionHeatmap.resize();
        });
    },
    
    renderMaterialTypeChart(byMaterialType) {
        const materialTypes = Object.keys(byMaterialType);
        
        const exposureData = materialTypes.map(type => byMaterialType[type].exposure);
        const clicksData = materialTypes.map(type => byMaterialType[type].clicks);
        const conversionsData = materialTypes.map(type => byMaterialType[type].conversions);
        
        const ctrData = materialTypes.map(type => {
            return DataGenerator.calculateCTR(byMaterialType[type].clicks, byMaterialType[type].exposure);
        });
        
        const conversionRateData = materialTypes.map(type => {
            return DataGenerator.calculateConversionRate(byMaterialType[type].conversions, byMaterialType[type].clicks);
        });
        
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
                        if (param.seriesName === '点击率' || param.seriesName === '转化率') {
                            value = value.toFixed(2) + '%';
                        } else {
                            value = DataGenerator.formatNumber(value);
                        }
                        result += param.marker + param.seriesName + ': ' + value + '<br/>';
                    });
                    return result;
                }
            },
            legend: {
                data: ['曝光量', '点击量', '转化量', '点击率', '转化率'],
                top: 0,
                textStyle: {
                    fontSize: 12
                }
            },
            grid: {
                left: '3%',
                right: '4%',
                bottom: '3%',
                top: '15%',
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
            yAxis: [
                {
                    type: 'value',
                    name: '数量',
                    axisLabel: {
                        formatter: function(value) {
                            return DataGenerator.formatNumber(value);
                        }
                    }
                },
                {
                    type: 'value',
                    name: '比率(%)',
                    position: 'right',
                    axisLabel: {
                        formatter: '{value}%'
                    }
                }
            ],
            series: [
                {
                    name: '曝光量',
                    type: 'bar',
                    data: exposureData,
                    itemStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: '#667eea' },
                            { offset: 1, color: '#764ba2' }
                        ])
                    },
                    emphasis: {
                        itemStyle: {
                            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                { offset: 0, color: '#764ba2' },
                                { offset: 1, color: '#667eea' }
                            ])
                        }
                    }
                },
                {
                    name: '点击量',
                    type: 'bar',
                    data: clicksData,
                    itemStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: '#f093fb' },
                            { offset: 1, color: '#f5576c' }
                        ])
                    },
                    emphasis: {
                        itemStyle: {
                            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                { offset: 0, color: '#f5576c' },
                                { offset: 1, color: '#f093fb' }
                            ])
                        }
                    }
                },
                {
                    name: '转化量',
                    type: 'bar',
                    data: conversionsData,
                    itemStyle: {
                        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                            { offset: 0, color: '#4facfe' },
                            { offset: 1, color: '#00f2fe' }
                        ])
                    },
                    emphasis: {
                        itemStyle: {
                            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                { offset: 0, color: '#00f2fe' },
                                { offset: 1, color: '#4facfe' }
                            ])
                        }
                    }
                },
                {
                    name: '点击率',
                    type: 'line',
                    yAxisIndex: 1,
                    data: ctrData,
                    symbol: 'circle',
                    symbolSize: 8,
                    lineStyle: {
                        width: 3,
                        color: '#ff6b6b'
                    },
                    itemStyle: {
                        color: '#ff6b6b',
                        borderWidth: 2,
                        borderColor: '#fff'
                    }
                },
                {
                    name: '转化率',
                    type: 'line',
                    yAxisIndex: 1,
                    data: conversionRateData,
                    symbol: 'diamond',
                    symbolSize: 8,
                    lineStyle: {
                        width: 3,
                        color: '#feca57'
                    },
                    itemStyle: {
                        color: '#feca57',
                        borderWidth: 2,
                        borderColor: '#fff'
                    }
                }
            ],
            animationDuration: 1000,
            animationEasing: 'cubicOut'
        };
        
        this.materialTypeChart.setOption(option);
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
                           params[0].marker + params[0].seriesName + ': ' + 
                           params[0].value.toFixed(2) + '%';
                }
            },
            grid: {
                left: '3%',
                right: '10%',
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
        
        this.channelCTRChart.setOption(option);
    },
    
    renderConversionHeatmap(byMaterialTypeAndChannel) {
        const materialTypes = DataGenerator.materialTypes;
        const channels = DataGenerator.channels;
        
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
                min: minConversionRate,
                max: maxConversionRate,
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
                            shadowBlur: 10,
                            shadowColor: 'rgba(0, 0, 0, 0.5)'
                        }
                    },
                    animationDuration: 1000,
                    animationEasing: 'cubicOut'
                }
            ]
        };
        
        this.conversionHeatmap.setOption(option);
    },
    
    renderAllCharts(aggregatedData) {
        this.renderMaterialTypeChart(aggregatedData.byMaterialType);
        this.renderChannelCTRChart(aggregatedData.byChannel);
        this.renderConversionHeatmap(aggregatedData.byMaterialTypeAndChannel);
    },
    
    disposeCharts() {
        if (this.materialTypeChart) {
            this.materialTypeChart.dispose();
            this.materialTypeChart = null;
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
