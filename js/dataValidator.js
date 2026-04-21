const DataValidator = {
    validateDataConsistency(rawData, aggregatedData) {
        const results = {
            isValid: true,
            errors: [],
            details: {
                rawTotals: {
                    exposure: 0,
                    clicks: 0,
                    conversions: 0
                },
                aggregatedTotals: {
                    exposure: 0,
                    clicks: 0,
                    conversions: 0
                },
                materialTypeChecks: [],
                channelChecks: []
            }
        };
        
        results.details.rawTotals = this.calculateRawTotals(rawData);
        
        const { byMaterialType, byChannel, byMaterialTypeAndChannel } = aggregatedData;
        
        if (byMaterialType) {
            results.details.aggregatedTotals = this.calculateAggregatedTotals(byMaterialType);
            results.details.materialTypeChecks = this.checkMaterialTypeAggregations(rawData, byMaterialType);
        }
        
        if (byChannel) {
            results.details.channelChecks = this.checkChannelAggregations(rawData, byChannel);
        }
        
        if (!this.areTotalsEqual(results.details.rawTotals, results.details.aggregatedTotals)) {
            results.isValid = false;
            results.errors.push({
                type: 'total_mismatch',
                message: '聚合数据总计与原始数据总计不匹配',
                details: {
                    raw: results.details.rawTotals,
                    aggregated: results.details.aggregatedTotals
                }
            });
        }
        
        const materialTypeErrors = results.details.materialTypeChecks.filter(check => !check.isValid);
        if (materialTypeErrors.length > 0) {
            results.isValid = false;
            materialTypeErrors.forEach(error => {
                results.errors.push({
                    type: 'material_type_mismatch',
                    message: `素材类型 "${error.materialType}" 的聚合数据不匹配`,
                    details: error.details
                });
            });
        }
        
        const channelErrors = results.details.channelChecks.filter(check => !check.isValid);
        if (channelErrors.length > 0) {
            results.isValid = false;
            channelErrors.forEach(error => {
                results.errors.push({
                    type: 'channel_mismatch',
                    message: `渠道 "${error.channel}" 的聚合数据不匹配`,
                    details: error.details
                });
            });
        }
        
        return results;
    },
    
    calculateRawTotals(rawData) {
        return rawData.reduce((totals, item) => {
            return {
                exposure: totals.exposure + item.exposure,
                clicks: totals.clicks + item.clicks,
                conversions: totals.conversions + item.conversions
            };
        }, { exposure: 0, clicks: 0, conversions: 0 });
    },
    
    calculateAggregatedTotals(aggregatedData) {
        let totals = { exposure: 0, clicks: 0, conversions: 0 };
        
        Object.values(aggregatedData).forEach(item => {
            totals.exposure += item.exposure || 0;
            totals.clicks += item.clicks || 0;
            totals.conversions += item.conversions || 0;
        });
        
        return totals;
    },
    
    areTotalsEqual(totals1, totals2, tolerance = 0.001) {
        return (
            Math.abs(totals1.exposure - totals2.exposure) <= tolerance &&
            Math.abs(totals1.clicks - totals2.clicks) <= tolerance &&
            Math.abs(totals1.conversions - totals2.conversions) <= tolerance
        );
    },
    
    checkMaterialTypeAggregations(rawData, byMaterialType) {
        const checks = [];
        const materialTypes = Object.keys(byMaterialType);
        
        materialTypes.forEach(type => {
            const rawTypeData = rawData.filter(item => item.materialType === type);
            const rawTypeTotals = this.calculateRawTotals(rawTypeData);
            const aggregatedTypeTotals = byMaterialType[type];
            
            const isValid = this.areTotalsEqual(rawTypeTotals, aggregatedTypeTotals);
            
            checks.push({
                materialType: type,
                isValid: isValid,
                details: {
                    raw: rawTypeTotals,
                    aggregated: aggregatedTypeTotals
                }
            });
        });
        
        return checks;
    },
    
    checkChannelAggregations(rawData, byChannel) {
        const checks = [];
        const channels = Object.keys(byChannel);
        
        channels.forEach(channel => {
            const rawChannelData = rawData.filter(item => item.channel === channel);
            const rawChannelTotals = this.calculateRawTotals(rawChannelData);
            const aggregatedChannelTotals = byChannel[channel];
            
            const isValid = this.areTotalsEqual(rawChannelTotals, aggregatedChannelTotals);
            
            checks.push({
                channel: channel,
                isValid: isValid,
                details: {
                    raw: rawChannelTotals,
                    aggregated: aggregatedChannelTotals
                }
            });
        });
        
        return checks;
    },
    
    generateValidationReport(validationResults) {
        if (validationResults.isValid) {
            return {
                status: 'success',
                message: '数据一致性校验通过！所有聚合数据与原始明细完全一致。',
                icon: '✅',
                details: validationResults.details
            };
        } else {
            return {
                status: 'error',
                message: `数据一致性校验失败！发现 ${validationResults.errors.length} 个错误。`,
                icon: '❌',
                errors: validationResults.errors,
                details: validationResults.details
            };
        }
    },
    
    formatValidationResult(validationReport) {
        let html = '';
        
        if (validationReport.status === 'success') {
            html = `
                <div class="validation-result success">
                    <span class="icon">${validationReport.icon}</span>
                    <span>${validationReport.message}</span>
                </div>
                <div style="margin-top: 15px; font-size: 0.9rem; color: #666;">
                    <p>• 原始数据总计：曝光 ${this.formatNumber(validationReport.details.rawTotals.exposure)} | 点击 ${this.formatNumber(validationReport.details.rawTotals.clicks)} | 转化 ${this.formatNumber(validationReport.details.rawTotals.conversions)}</p>
                    <p>• 聚合数据总计：曝光 ${this.formatNumber(validationReport.details.aggregatedTotals.exposure)} | 点击 ${this.formatNumber(validationReport.details.aggregatedTotals.clicks)} | 转化 ${this.formatNumber(validationReport.details.aggregatedTotals.conversions)}</p>
                </div>
            `;
        } else {
            html = `
                <div class="validation-result error">
                    <span class="icon">${validationReport.icon}</span>
                    <span>${validationReport.message}</span>
                </div>
                <div style="margin-top: 15px;">
                    <h4 style="margin-bottom: 10px; color: #721c24;">错误详情：</h4>
                    <ul style="list-style-type: none; padding: 0;">
                        ${validationReport.errors.map(error => `
                            <li style="margin-bottom: 10px; padding: 10px; background: #f8d7da; border-radius: 5px; font-size: 0.9rem;">
                                <strong>${error.message}</strong>
                                ${error.details ? `
                                    <div style="margin-top: 5px; font-size: 0.85rem; opacity: 0.8;">
                                        ${JSON.stringify(error.details)}
                                    </div>
                                ` : ''}
                            </li>
                        `).join('')}
                    </ul>
                </div>
            `;
        }
        
        return html;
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
    module.exports = DataValidator;
}
