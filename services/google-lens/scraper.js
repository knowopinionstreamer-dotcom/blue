const puppeteer = require('puppeteer-extra');
const StealthPlugin = require('puppeteer-extra-plugin-stealth');
const path = require('path');
const fs = require('fs').promises;

puppeteer.use(StealthPlugin());

class GoogleLensService {
    constructor() {
        this.browser = null;
        this.page = null;
        this.config = {
            headless: process.env.NODE_ENV === 'production',
            userDataDir: process.env.CHROME_DATA_DIR || './data/chrome-profiles',
            viewport: { width: 1920, height: 1080 },
            timeout: 30000
        };
    }

    async initialize() {
        console.log('🌐 Initializing Google Lens service...');
        
        this.browser = await puppeteer.launch({
            headless: this.config.headless,
            userDataDir: this.config.userDataDir,
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-blink-features=AutomationControlled',
                '--disable-dev-shm-usage',
                '--disable-web-security',
                '--disable-features=VizDisplayCompositor',
                '--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            ],
            defaultViewport: this.config.viewport
        });

        this.page = await this.browser.newPage();
        
        // Anti-detection measures
        await this.page.evaluateOnNewDocument(() => {
            Object.defineProperty(navigator, 'webdriver', {
                get: () => undefined
            });
        });

        console.log('✅ Google Lens service initialized');
    }

    async analyze(imagePath) {
        try {
            console.log(`📸 Analyzing image: ${imagePath}`);
            
            // Navigate to Google Lens
            await this.navigateToLens();
            
            // Upload image
            await this.uploadImage(imagePath);
            
            // Wait for results
            await this.waitForResults();
            
            // Extract data
            const results = await this.extractAllData();
            
            console.log('✅ Analysis completed');
            return this.processResults(results);
            
        } catch (error) {
            console.error('❌ Google Lens analysis failed:', error);
            throw error;
        }
    }

    async navigateToLens() {
        await this.page.goto('https://lens.google.com', { 
            waitUntil: 'networkidle2',
            timeout: this.config.timeout 
        });
        
        // Wait for page to load
        await this.page.waitForSelector('[data-testid="upload-button"]', { 
            timeout: 10000 
        });
        
        // Human-like delay
        await this.page.waitForTimeout(Math.random() * 2000 + 1000);
    }

    async uploadImage(imagePath) {
        console.log('📤 Uploading image to Google Lens...');
        
        // Click upload button
        await this.page.click('[data-testid="upload-button"]');
        await this.page.waitForTimeout(1000);
        
        // Handle file input
        const fileInput = await this.page.$('input[type="file"]');
        if (fileInput) {
            await fileInput.uploadFile(imagePath);
        } else {
            throw new Error('File input not found');
        }
        
        // Wait for upload to complete
        await this.page.waitForTimeout(3000);
    }

    async waitForResults() {
        console.log('⏳ Waiting for Google Lens results...');
        
        // Wait for visual matches
        try {
            await this.page.waitForSelector('[data-testid="visual-matches"]', {
                timeout: 30000
            });
            
            // Additional wait for full loading
            await this.page.waitForTimeout(5000);
            
        } catch (error) {
            console.log('⚠️ Visual matches not found, trying alternative selectors...');
            
            // Try alternative selectors
            const alternativeSelectors = [
                '[data-testid="search-results"]',
                '[data-testid="related-searches"]',
                '.g',
                '.search-result'
            ];
            
            for (const selector of alternativeSelectors) {
                try {
                    await this.page.waitForSelector(selector, { timeout: 5000 });
                    break;
                } catch (e) {
                    continue;
                }
            }
        }
    }

    async extractAllData() {
        console.log('📊 Extracting product data...');
        
        const results = await this.page.evaluate(() => {
            const extracted = {
                visual_matches: [],
                text_content: '',
                page_title: document.title,
                url: window.location.href
            };

            // Extract visual matches
            const visualSelectors = [
                '[data-testid="visual-matches"] [data-testid="result-item"]',
                '[data-testid="search-results"] [data-testid="result-item"]',
                '.g',
                '.search-result'
            ];

            visualSelectors.forEach(selector => {
                const elements = document.querySelectorAll(selector);
                elements.forEach(el => {
                    const title = el.querySelector('[data-testid="title"]')?.textContent ||
                                el.querySelector('h3')?.textContent ||
                                el.querySelector('title')?.textContent ||
                                el.textContent;
                    
                    const price = el.querySelector('[data-testid="price"]')?.textContent ||
                                el.querySelector('.price')?.textContent;
                    
                    const source = el.querySelector('[data-testid="source"]')?.textContent ||
                                 el.querySelector('.source')?.textContent;
                    
                    if (title && title.length > 10) {
                        extracted.visual_matches.push({
                            title: title.trim(),
                            price: price?.trim(),
                            source: source?.trim()
                        });
                    }
                });
            });

            // Extract all page text
            extracted.text_content = document.body.textContent || '';

            return extracted;
        });

        return results;
    }

    processResults(rawResults) {
        console.log('🔄 Processing Google Lens results...');
        
        const processed = {
            brand: null,
            model: null,
            style: null,
            visual_matches: rawResults.visual_matches.slice(0, 10), // Top 10 results
            raw_text: rawResults.text_content,
            confidence: this.calculateConfidence(rawResults),
            source: 'google_lens',
            timestamp: new Date().toISOString()
        };

        // Extract brand and model from visual matches
        const titles = rawResults.visual_matches.map(match => match.title);
        
        // Simple brand extraction (first word of most common title)
        if (titles.length > 0) {
            const firstWords = titles.map(title => title.split(' ')[0]);
            const brandCounts = {};
            
            firstWords.forEach(word => {
                const cleanWord = word.replace(/[^\w]/g, '').toLowerCase();
                if (cleanWord.length > 2) {
                    brandCounts[cleanWord] = (brandCounts[cleanWord] || 0) + 1;
                }
            });
            
            const mostCommonBrand = Object.keys(brandCounts).reduce((a, b) => 
                brandCounts[a] > brandCounts[b] ? a : b
            );
            
            processed.brand = mostCommonBrand.charAt(0).toUpperCase() + 
                          mostCommonBrand.slice(1);
        }

        // Extract model (look for model numbers/identifiers)
        const modelPatterns = [
            /\b[A-Z]{2,4}-?\d{3,6}\b/g,  // Brand-Model patterns
            /\b\d{3,6}[A-Z]*\b/g,      // Numeric models
            /\bModel\s+(\w+)/gi,          // "Model X123"
            /\bStyle\s+(\w+)/gi,          // "Style ABC123"
        ];

        const allText = titles.join(' ');
        const potentialModels = [];
        
        modelPatterns.forEach(pattern => {
            const matches = allText.match(pattern);
            if (matches) {
                potentialModels.push(...matches);
            }
        });

        processed.model = potentialModels[0] || null;
        processed.confidence = this.calculateConfidence(processed);

        return processed;
    }

    calculateConfidence(result) {
        let confidence = 0.5; // Base confidence

        if (result.visual_matches.length >= 5) confidence += 0.2;
        if (result.visual_matches.length >= 10) confidence += 0.2;
        if (result.brand) confidence += 0.1;
        if (result.model) confidence += 0.1;
        if (result.visual_matches.some(match => match.price)) confidence += 0.1;

        return Math.min(confidence, 0.95); // Max 95%
    }

    async close() {
        if (this.browser) {
            await this.browser.close();
            console.log('🔒 Google Lens service closed');
        }
    }
}

module.exports = GoogleLensService;