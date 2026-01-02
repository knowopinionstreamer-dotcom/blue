const ImageProcessor = require('../services/image-processor');
const formidable = require('formidable');
const fs = require('fs').promises;
const path = require('path');

// Initialize processor
const processor = new ImageProcessor();

export const config = {
  api: {
    bodyParser: false, // Disable Next.js body parsing to handle file uploads
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    console.log('🚀 Starting image processing...');

    // Parse form data
    const form = formidable({
      uploadDir: './data/uploads',
      keepExtensions: true,
      maxFileSize: 10 * 1024 * 1024, // 10MB per file
    });

    const [fields, files] = await form.parse(req);
    const imageFiles = files.images;

    // Handle single file or array of files
    const uploadedImages = Array.isArray(imageFiles) ? imageFiles : [imageFiles];
    
    console.log(`📁 Received ${uploadedImages.length} images`);

    // Validate files
    const validImages = uploadedImages.filter(file => {
      if (!file) return false;
      
      const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.mimetype)) {
        console.warn(`⚠️ Invalid file type: ${file.mimetype}`);
        return false;
      }
      
      return true;
    });

    if (validImages.length === 0) {
      return res.status(400).json({ error: 'No valid images uploaded' });
    }

    // Get file paths
    const imagePaths = validImages.map(file => file.filepath);
    
    console.log('📸 Processing photo set...');
    
    // Process images with hybrid AI
    const results = await processor.processPhotoSet(imagePaths);
    
    console.log('✅ Processing completed successfully');

    // Clean up uploaded files
    for (const file of validImages) {
      try {
        await fs.unlink(file.filepath);
      } catch (error) {
        console.warn(`⚠️ Failed to cleanup file: ${file.filepath}`);
      }
    }

    // Return results
    res.status(200).json({
      success: true,
      results: results,
      metadata: {
        processed_images: validImages.length,
        processing_method: 'hybrid_google_lens_local_ai',
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('❌ Processing failed:', error);
    
    res.status(500).json({
      success: false,
      error: error.message || 'Processing failed',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  } finally {
    // Clean up processor
    if (processor) {
      await processor.close();
    }
  }
}