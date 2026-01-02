const fs = require('fs').promises;
const path = require('path');

class TagOCRService {
    constructor() {
        this.ocrEngine = null;
        this.sizePatterns = [
            /(?:Size|SZ)\s*[:\-]?\s*([SMLXL]+|\d+)/gi,
            /(\d+)[x×](\d+)/gi,  // Dimensions like 32x30
            /([0-9]+)[\/\-]([0-9]+)/gi,  // Waist/Length
            /\b(Small|Medium|Large|X-Large|XX-Large|Extra Small)\b/gi,
            /\b(S|M|L|XL|XXL|XS)\b/gi
        ];
        this.brandPatterns = [
            /\b(Nike|Adidas|Puma|Reebok|Under Armour|New Balance|ASICS)\b/gi,
            /\b(Gucci|Prada|Louis Vuitton|Chanel|Hermès|Burberry)\b/gi,
            /\b(Levi's|Wrangler|Lee|Diesel|Calvin Klein)\b/gi
        ];
        this.materialPatterns = [
            /\b(Cotton|Polyester|Wool|Silk|Linen|Denim|Canvas|Leather)\b/gi,
            /\b(Spandex|Nylon|Rayon|Viscose|Acrylic|Cashmere)\b/gi
        ];
    }

    async initialize() {
        console.log('🔤 Initializing Tag OCR service...');
        
        try {
            // Initialize OCR (this would be EasyOCR in real implementation)
            // For now, using mock implementation
            this.ocrEngine = {
                readtext: async (imagePath) => {
                    // Mock OCR results - in real implementation this would be actual OCR
                    return this.mockOCRResults(imagePath);
                }
            };
            
            console.log('✅ Tag OCR service initialized');
        } catch (error) {
            console.error('❌ Tag OCR initialization failed:', error);
            throw error;
        }
    }

    async analyze(imagePath) {
        try {
            console.log(`📷 Analyzing tag image: ${imagePath}`);
            
            // Perform OCR
            const ocrResults = await this.extractText(imagePath);
            
            // Extract specific information
            const tagData = {
                size: this.extractSize(ocrResults),
                brand_tags: this.extractBrand(ocrResults),
                material: this.extractMaterial(ocrResults),
                care_instructions: this.extractCareInstructions(ocrResults),
                raw_text: ocrResults.map(result => result.text).join(' '),
                confidence: this.calculateConfidence(ocrResults),
                source: 'tag_ocr',
                timestamp: new Date().toISOString()
            };
            
            console.log('✅ Tag analysis completed');
            return tagData;
            
        } catch (error) {
            console.error('❌ Tag analysis failed:', error);
            throw error;
        }
    }

    async extractText(imagePath) {
        // In real implementation, this would use EasyOCR
        return this.ocrEngine.readtext(imagePath);
    }

    extractSize(ocrResults) {
        const allText = ocrResults.map(result => result.text).join(' ');
        const sizes = [];
        
        this.sizePatterns.forEach(pattern => {
            const matches = allText.match(pattern);
            if (matches) {
                sizes.push(...matches);
            }
        });
        
        // Normalize sizes
        const normalizedSizes = sizes.map(size => {
            const normalized = size.toString().toUpperCase().trim();
            if (normalized.includes('SMALL') || normalized === 'S') return 'S';
            if (normalized.includes('MEDIUM') || normalized === 'M') return 'M';
            if (normalized.includes('LARGE') || normalized === 'L') return 'L';
            if (normalized.includes('XL') || normalized.includes('X-LARGE')) return 'XL';
            if (normalized.includes('XXL') || normalized.includes('X-LARGE')) return 'XXL';
            if (normalized.includes('XS') || normalized.includes('EXTRA SMALL')) return 'XS';
            
            // Numeric sizes
            const numericMatch = normalized.match(/\d+/);
            if (numericMatch) return numericMatch[0];
            
            return normalized;
        });
        
        // Remove duplicates
        const uniqueSizes = [...new Set(normalizedSizes)];
        
        return {
            detected: uniqueSizes,
            primary: uniqueSizes[0] || null,
            confidence: uniqueSizes.length > 0 ? 0.8 : 0.0
        };
    }

    extractBrand(ocrResults) {
        const allText = ocrResults.map(result => result.text).join(' ');
        const brands = [];
        
        this.brandPatterns.forEach(pattern => {
            const matches = allText.match(pattern);
            if (matches) {
                brands.push(...matches);
            }
        });
        
        // Remove duplicates and capitalize properly
        const uniqueBrands = [...new Set(brands)];
        const formattedBrands = uniqueBrands.map(brand => {
            // Capitalize brand names properly
            return brand.charAt(0).toUpperCase() + brand.slice(1).toLowerCase();
        });
        
        return {
            detected: formattedBrands,
            primary: formattedBrands[0] || null,
            confidence: formattedBrands.length > 0 ? 0.9 : 0.0
        };
    }

    extractMaterial(ocrResults) {
        const allText = ocrResults.map(result => result.text).join(' ');
        const materials = [];
        
        this.materialPatterns.forEach(pattern => {
            const matches = allText.match(pattern);
            if (matches) {
                materials.push(...matches);
            }
        });
        
        // Remove duplicates and capitalize
        const uniqueMaterials = [...new Set(materials)];
        const formattedMaterials = uniqueMaterials.map(material => 
            material.charAt(0).toUpperCase() + material.slice(1).toLowerCase()
        );
        
        return {
            detected: formattedMaterials,
            primary: formattedMaterials[0] || null,
            confidence: formattedMaterials.length > 0 ? 0.7 : 0.0
        };
    }

    extractCareInstructions(ocrResults) {
        const allText = ocrResults.map(result => result.text).join(' ').toLowerCase();
        
        const careSymbols = {
            'machine wash': /wash|washable|machine wash/g,
            'hand wash': /hand wash|hand wash only/g,
            'dry clean': /dry clean|dry cleaning/g,
            'do not bleach': /do not bleach|no bleach/g,
            'tumble dry': /tumble dry|dryer|machine dry/g,
            'hang dry': /hang dry|line dry/g,
            'iron': /iron|ironing/g,
            'do not iron': /do not iron|no iron/g
        };
        
        const detectedInstructions = [];
        
        Object.entries(careSymbols).forEach(([instruction, pattern]) => {
            if (pattern.test(allText)) {
                detectedInstructions.push(instruction);
            }
        });
        
        return {
            detected: detectedInstructions,
            confidence: detectedInstructions.length > 0 ? 0.8 : 0.0
        };
    }

    calculateConfidence(ocrResults) {
        let confidence = 0.3; // Base confidence
        
        if (ocrResults.length > 0) confidence += 0.2;
        if (ocrResults.length > 3) confidence += 0.2;
        if (ocrResults.some(result => result.confidence > 0.8)) confidence += 0.2;
        
        return Math.min(confidence, 0.95); // Max 95%
    }

    mockOCRResults(imagePath) {
        // Mock OCR results for demonstration
        // In real implementation, this would be actual OCR data
        const mockResults = [
            { 
                text: 'Nike Size L', 
                confidence: 0.92,
                bbox: [0, 0, 100, 50]
            },
            { 
                text: '100% Cotton', 
                confidence: 0.88,
                bbox: [0, 60, 150, 110]
            },
            { 
                text: 'Machine Wash Cold', 
                confidence: 0.85,
                bbox: [0, 120, 200, 170]
            }
        ];
        
        return mockResults;
    }
}

module.exports = TagOCRService;