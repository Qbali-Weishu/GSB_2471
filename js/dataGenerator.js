const DataGenerator = {
    materialTypes: [
        '短视频',
        '图文文章',
        '直播剪辑',
        '互动H5',
        '产品评测'
    ],
    
    channels: [
        '抖音',
        '快手',
        '微信公众号',
        '微博',
        'B站',
        '小红书'
    ],
    
    generateRandomData(count = 100) {
        const data = [];
        
        for (let i = 0; i < count; i++) {
            const materialType = this.materialTypes[Math.floor(Math.random() * this.materialTypes.length)];
            const channel = this.channels[Math.floor(Math.random() * this.channels.length)];
            
            let baseExposure, baseClick, baseConversion;
            
            switch (materialType) {
                case '短视频':
                    baseExposure = Math.random() * 50000 + 10000;
                    baseClick = baseExposure * (Math.random() * 0.08 + 0.02);
                    baseConversion = baseClick * (Math.random() * 0.05 + 0.01);
                    break;
                case '图文文章':
                    baseExposure = Math.random() * 30000 + 5000;
                    baseClick = baseExposure * (Math.random() * 0.06 + 0.01);
                    baseConversion = baseClick * (Math.random() * 0.08 + 0.02);
                    break;
                case '直播剪辑':
                    baseExposure = Math.random() * 80000 + 20000;
                    baseClick = baseExposure * (Math.random() * 0.1 + 0.03);
                    baseConversion = baseClick * (Math.random() * 0.04 + 0.005);
                    break;
                case '互动H5':
                    baseExposure = Math.random() * 20000 + 5000;
                    baseClick = baseExposure * (Math.random() * 0.12 + 0.05);
                    baseConversion = baseClick * (Math.random() * 0.1 + 0.03);
                    break;
                case '产品评测':
                    baseExposure = Math.random() * 40000 + 8000;
                    baseClick = baseExposure * (Math.random() * 0.07 + 0.02);
                    baseConversion = baseClick * (Math.random() * 0.12 + 0.04);
                    break;
                default:
                    baseExposure = Math.random() * 30000 + 10000;
                    baseClick = baseExposure * 0.05;
                    baseConversion = baseClick * 0.05;
            }
            
            const channelMultiplier = this.getChannelMultiplier(channel);
            
            data.push({
                id: i + 1,
                materialType: materialType,
                channel: channel,
                exposure: Math.floor(baseExposure * channelMultiplier),
                clicks: Math.floor(baseClick * channelMultiplier),
                conversions: Math.floor(baseConversion * channelMultiplier)
            });
        }
        
        return data;
    },
    
    getChannelMultiplier(channel) {
        const multipliers = {
            '抖音': 1.2,
            '快手': 0.9,
            '微信公众号': 0.8,
            '微博': 1.0,
            'B站': 0.7,
            '小红书': 0.6
        };
        return multipliers[channel] || 1.0;
    },
    
    aggregateByMaterialType(data) {
        const result = {};
        
        this.materialTypes.forEach(type => {
            result[type] = {
                exposure: 0,
                clicks: 0,
                conversions: 0
            };
        });
        
        data.forEach(item => {
            if (result[item.materialType]) {
                result[item.materialType].exposure += item.exposure;
                result[item.materialType].clicks += item.clicks;
                result[item.materialType].conversions += item.conversions;
            }
        });
        
        return result;
    },
    
    aggregateByChannel(data) {
        const result = {};
        
        this.channels.forEach(channel => {
            result[channel] = {
                exposure: 0,
                clicks: 0,
                conversions: 0
            };
        });
        
        data.forEach(item => {
            if (result[item.channel]) {
                result[item.channel].exposure += item.exposure;
                result[item.channel].clicks += item.clicks;
                result[item.channel].conversions += item.conversions;
            }
        });
        
        return result;
    },
    
    aggregateByMaterialTypeAndChannel(data) {
        const result = {};
        
        this.materialTypes.forEach(type => {
            result[type] = {};
            this.channels.forEach(channel => {
                result[type][channel] = {
                    exposure: 0,
                    clicks: 0,
                    conversions: 0
                };
            });
        });
        
        data.forEach(item => {
            if (result[item.materialType] && result[item.materialType][item.channel]) {
                result[item.materialType][item.channel].exposure += item.exposure;
                result[item.materialType][item.channel].clicks += item.clicks;
                result[item.materialType][item.channel].conversions += item.conversions;
            }
        });
        
        return result;
    },
    
    calculateCTR(clicks, exposure) {
        return exposure > 0 ? (clicks / exposure) * 100 : 0;
    },
    
    calculateConversionRate(conversions, clicks) {
        return clicks > 0 ? (conversions / clicks) * 100 : 0;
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
    module.exports = DataGenerator;
}
