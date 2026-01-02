const GoogleLensService = require('../google-lens/scraper');
const TagOCRService = require('../local-ai/tag-ocr');
const ColorAnalyzer = require('../local-ai/color-analyzer');

class ImageProcessor {
    constructor() {
        this.googleLens = new GoogleLensService();
        this.tagOCR = new TagOCRService();
        this.colorAnalyzer = new ColorAnalyzer();
        this.initialized = false;
    }

    async initialize() {
        if (this.initialized) return;
        
        console.log('🚀 Initializing Image Processing services...');
        
        try {
            await this.googleLens.initialize();
            await this.tagOCR.initialize();
            await this.colorAnalyzer.initialize();
            
            this.initialized = true;
            console.log('✅ All Image Processing services initialized');
        } catch (error) {
            console.error('❌ Image Processing initialization failed:', error);
            throw error;
        }
    }

    async processPhotoSet(imagePaths) {
        if (!this.initialized) {
            await this.initialize();
        }
        
        console.log(`📸 Processing photo set: ${imagePaths.length} images`);
        
        try {
            // Step 1: Google Lens for primary image
            let primaryResult = null;
            if (imagePaths.length > 0) {
                console.log('🌐 Analyzing primary image with Google Lens...');
                primaryResult = await this.googleLens.analyze(imagePaths[0]);
            }
            
            // Step 2: Local AI for supporting images
            const supportResults = [];
            for (let i = 1; i < imagePaths.length; i++) {
                console.log(`🔍 Analyzing supporting image ${i}: ${imagePaths[i]}`);
                
                const tagResult = await this.tagOCR.analyze(imagePaths[i]);
                const colorResult = await this.colorAnalyzer.analyze(imagePaths[i]);
                
                supportResults.push({
                    image_index: i,
                    image_path: imagePaths[i],
                    tag_data: tagResult,
                    color_data: colorResult,
                    processed_at: new Date().toISOString()
                });
            }
            
            // Step 3: Combine results
            console.log('🔗 Fusing results...');
            const finalResult = this.fuseResults(primaryResult, supportResults);
            
            // Add metadata
            finalResult.metadata = {
                total_images: imagePaths.length,
                processing_time: new Date().toISOString(),
                image_paths: imagePaths,
                processing_method: 'hybrid_google_lens_local_ai'
            };
            
            console.log('✅ Photo set processing completed');
            return finalResult;
            
        } catch (error) {
            console.error('❌ Photo set processing failed:', error);
            throw error;
        }
    }

    fuseResults(primaryResult, supportResults) {
        const fused = {
            // From Google Lens (highest confidence)
            brand: primaryResult?.brand || null,
            model: primaryResult?.model || null,
            style: primaryResult?.style || null,
            
            // From supporting images analysis
            size: this.extractBestSize(supportResults),
            colors: this.extractBestColors(supportResults),
            material: this.extractBestMaterial(supportResults),
            care_instructions: this.extractBestCareInstructions(supportResults),
            
            // Confidence and metadata
            confidence: this.calculateOverallConfidence(primaryResult, supportResults),
            sources: {
                google_lens: primaryResult,
                support_images: supportResults
            },
            fused_at: new Date().toISOString()
        };
        
        // Resolve conflicts
        this.resolveConflicts(fused);
        
        return fused;
    }

    extractBestSize(supportResults) {
        const allSizes = [];
        
        supportResults.forEach(result => {
            if (result.tag_data.size.primary) {
                allSizes.push({
                    size: result.tag_data.size.primary,
                    confidence: result.tag_data.size.confidence,
                    source: 'tag_ocr'
                });
            }
        });
        
        if (allSizes.length === 0) return null;
        
        // Find most confident size
        const bestSize = allSizes.reduce((best, current) => 
            current.confidence > best.confidence ? current : best
        );
        
        return bestSize.size;
    }

    extractBestColors(supportResults) {
        const allColors = [];
        
        supportResults.forEach(result => {
            if (result.color_data.primary_color !== 'unknown') {
                allColors.push({
                    primary: result.color_data.primary_color,
                    secondary: result.color_data.secondary_colors,
                    confidence: result.color_data.color_accuracy,
                    source: 'color_analysis'
                });
            }
        });
        
        if (allColors.length === 0) return null;
        
        // Find most confident color analysis
        const bestColor = allColors.reduce((best, current) => 
            current.confidence > best.confidence ? current : best
        );
        
        return {
            primary: bestColor.primary,
            secondary: bestColor.secondary || [],
            confidence: bestColor.confidence
        };
    }

    extractBestMaterial(supportResults) {
        const allMaterials = [];
        
        supportResults.forEach(result => {
            if (result.tag_data.material.primary) {
                allMaterials.push({
                    material: result.tag_data.material.primary,
                    confidence: result.tag_data.material.confidence,
                    source: 'tag_ocr'
                });
            }
        });
        
        if (allMaterials.length === 0) return null;
        
        // Find most confident material
        const bestMaterial = allMaterials.reduce((best, current) => 
            current.confidence > best.confidence ? current : best
        );
        
        return bestMaterial.material;
    }

    extractBestCareInstructions(supportResults) {
        const allInstructions = [];
        
        supportResults.forEach(result => {
            if (result.tag_data.care_instructions.detected.length > 0) {
                allInstructions.push({
                    instructions: result.tag_data.care_instructions.detected,
                    confidence: result.tag_data.care_instructions.confidence,
                    source: 'tag_ocr'
                });
            }
        });
        
        if (allInstructions.length === 0) return null;
        
        // Combine all care instructions
        const combinedInstructions = new Set();
        allInstructions.forEach(item => {
            item.instructions.forEach(instruction => {
                combinedInstructions.add(instruction);
            });
        });
        
        return {
            instructions: Array.from(combinedInstructions),
            confidence: Math.min(0.9, ...allInstructions.map(i => i.confidence))
        };
    }

    calculateOverallConfidence(primaryResult, supportResults) {
        let totalConfidence = 0;
        let weightSum = 0;
        
        // Weight Google Lens results higher
        if (primaryResult) {
            totalConfidence += primaryResult.confidence * 0.7; // 70% weight
            weightSum += 0.7;
        }
        
        // Add confidence from supporting images
        const supportConfidence = supportResults.reduce((sum, result) => {
            const tagConf = result.tag_data.confidence;
            const colorConf = result.color_data.color_accuracy;
            const avgConf = (tagConf + colorConf) / 2;
            return sum + avgConf;
        }, 0) / supportResults.length;
        
        totalConfidence += supportConfidence * 0.3; // 30% weight
        weightSum += 0.3;
        
        return weightSum > 0 ? totalConfidence / weightSum : 0;
    }

    resolveConflicts(fused) {
        // If Google Lens found brand but OCR found different brand
        if (fused.brand && fused.sources.support_images.length > 0) {
            const ocrBrands = [];
            fused.sources.support_images.forEach(result => {
                if (result.tag_data.brand.primary) {
                    ocrBrands.push(result.tag_data.brand.primary);
                }
            });
            
            // If OCR brands match Google Lens brand, increase confidence
            if (ocrBrands.includes(fused.brand)) {
                fused.confidence += 0.05;
            }
        }
        
        // Ensure confidence doesn't exceed 100%
        fused.confidence = Math.min(fused.confidence, 0.95);
    }

    async close() {
        console.log('🔒 Closing Image Processing services...');
        
        if (this.googleLens) {
            await this.googleLens.close();
        }
        
        this.initialized = false;
    }
}

module.exports = ImageProcessor;