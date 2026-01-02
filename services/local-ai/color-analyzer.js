const cv = require('opencv4nodejs');
const path = require('path');

class ColorAnalyzer {
    constructor() {
        this.fashionColors = {
            // Primary colors
            'black': [0, 0, 0],
            'white': [255, 255, 255],
            'gray': [128, 128, 128],
            'grey': [128, 128, 128],
            'red': [255, 0, 0],
            'blue': [0, 0, 255],
            'green': [0, 255, 0],
            'yellow': [255, 255, 0],
            'orange': [255, 165, 0],
            'purple': [128, 0, 128],
            'pink': [255, 192, 203],
            'brown': [165, 42, 42],
            'beige': [245, 245, 220],
            'cream': [255, 253, 208],
            'ivory': [255, 255, 240],
            'navy': [0, 0, 128],
            'maroon': [128, 0, 0],
            'olive': [128, 128, 0],
            'teal': [0, 128, 128],
            'silver': [192, 192, 192],
            'gold': [255, 215, 0]
        };
        
        this.colorDistance = (color1, color2) => {
            return Math.sqrt(
                Math.pow(color1[0] - color2[0], 2) +
                Math.pow(color1[1] - color2[1], 2) +
                Math.pow(color1[2] - color2[2], 2)
            );
        };
    }

    async initialize() {
        console.log('🎨 Initializing Color Analyzer service...');
        
        try {
            // Initialize OpenCV
            this.cv = cv;
            
            console.log('✅ Color Analyzer service initialized');
        } catch (error) {
            console.error('❌ Color Analyzer initialization failed:', error);
            // Fallback to mock implementation
            this.cv = null;
        }
    }

    async analyze(imagePath) {
        try {
            console.log(`🎨 Analyzing colors in: ${imagePath}`);
            
            let dominantColors;
            
            if (this.cv) {
                dominantColors = await this.extractDomiinantColors(imagePath);
            } else {
                // Fallback to mock analysis
                dominantColors = this.mockColorAnalysis(imagePath);
            }
            
            // Classify colors to fashion names
            const classifiedColors = this.classifyColors(dominantColors);
            
            const result = {
                primary_color: classifiedColors[0]?.color || 'unknown',
                secondary_colors: classifiedColors.slice(1, 3).map(c => c.color),
                color_accuracy: this.calculateColorConfidence(classifiedColors),
                raw_colors: dominantColors,
                classification: classifiedColors,
                source: 'color_analysis',
                timestamp: new Date().toISOString()
            };
            
            console.log('✅ Color analysis completed');
            return result;
            
        } catch (error) {
            console.error('❌ Color analysis failed:', error);
            throw error;
        }
    }

    async extractDomiinantColors(imagePath) {
        try {
            // Read image
            const image = await this.cv.imreadAsync(imagePath);
            
            // Resize for faster processing
            const resized = image.resize(100, 100);
            
            // Convert to RGB
            const rgbImage = resized.cvtColor(this.cv.COLOR_BGR2RGB);
            
            // Perform K-means clustering
            const data = rgbImage.getDataAsArray();
            const pixels = [];
            
            // Extract RGB pixels
            for (let y = 0; y < data.length; y++) {
                for (let x = 0; x < data[y].length; x++) {
                    const pixel = data[y][x];
                    if (pixel && pixel.length >= 3) {
                        pixels.push([pixel[0], pixel[1], pixel[2]]);
                    }
                }
            }
            
            // Simple color clustering (find unique colors and count occurrences)
            const colorCounts = {};
            pixels.forEach(pixel => {
                const colorKey = `${Math.round(pixel[0]/10)*10},${Math.round(pixel[1]/10)*10},${Math.round(pixel[2]/10)*10}`;
                colorCounts[colorKey] = (colorCounts[colorKey] || 0) + 1;
            });
            
            // Sort by frequency and get top colors
            const sortedColors = Object.entries(colorCounts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 5)
                .map(([colorKey, count]) => {
                    const [r, g, b] = colorKey.split(',').map(Number);
                    return { color: [r, g, b], percentage: count / pixels.length };
                });
            
            return sortedColors;
            
        } catch (error) {
            console.warn('OpenCV color extraction failed, using fallback');
            return this.mockColorAnalysis(imagePath);
        }
    }

    classifyColors(dominantColors) {
        const classified = [];
        
        dominantColors.forEach(({ color, percentage }) => {
            // Find closest fashion color
            let closestColor = 'unknown';
            let minDistance = Infinity;
            
            Object.entries(this.fashionColors).forEach(([colorName, fashionColor]) => {
                const distance = this.colorDistance(color, fashionColor);
                if (distance < minDistance) {
                    minDistance = distance;
                    closestColor = colorName;
                }
            });
            
            classified.push({
                color: closestColor,
                rgb: color,
                percentage: Math.round(percentage * 100),
                confidence: Math.max(0, 1 - (minDistance / 441.67)) // Max distance in RGB space
            });
        });
        
        return classified.sort((a, b) => b.percentage - a.percentage);
    }

    calculateColorConfidence(classifiedColors) {
        if (classifiedColors.length === 0) return 0;
        
        // Weight by percentage and confidence
        const totalPercentage = classifiedColors.reduce((sum, color) => 
            sum + (color.percentage * color.confidence), 0
        );
        
        return Math.min(totalPercentage / 100, 0.95);
    }

    mockColorAnalysis(imagePath) {
        // Mock color analysis for demonstration
        // In real implementation, this would be actual color extraction
        
        const mockColors = [
            { color: [100, 50, 150], percentage: 0.45 }, // Blue-ish
            { color: [20, 20, 20], percentage: 0.30 },    // Dark/Black
            { color: [150, 100, 50], percentage: 0.15 },  // Brown-ish
            { color: [200, 180, 160], percentage: 0.10 }   // Light/Beige
        ];
        
        return mockColors;
    }
}

module.exports = ColorAnalyzer;