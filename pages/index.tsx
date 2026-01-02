import { useState } from 'react';
import ImageUploader from './components/ImageUploader';
import ProcessingStatus from './components/ProcessingStatus';
import ResultDisplay from './components/ResultDisplay';

export default function Home() {
  const [images, setImages] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const handleImagesUpload = (uploadedImages) => {
    setImages(uploadedImages);
    setResults(null);
    setError(null);
  };

  const handleProcessImages = async () => {
    if (images.length === 0) {
      setError('Please upload at least one image');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const formData = new FormData();
      images.forEach((image, index) => {
        formData.append(`images`, image);
      });

      const response = await fetch('/api/process-images', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Processing failed');
      }

      const result = await response.json();
      setResults(result);
    } catch (err) {
      setError(err.message || 'An error occurred during processing');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            BLUE Hybrid - Product Identification
          </h1>
          <p className="text-lg text-gray-600">
            Google Lens + Local AI for Maximum Accuracy
          </p>
        </header>

        <main className="max-w-4xl mx-auto">
          {/* Image Upload Section */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              1. Upload Product Photos
            </h2>
            <ImageUploader 
              onImagesUpload={handleImagesUpload}
              maxImages={5}
              acceptedTypes={['image/jpeg', 'image/png', 'image/webp']}
            />
          </section>

          {/* Processing Controls */}
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">
              2. Analyze Photos
            </h2>
            <div className="text-center">
              <button
                onClick={handleProcessImages}
                disabled={images.length === 0 || isProcessing}
                className="bg-blue-600 text-white px-8 py-3 rounded-lg font-semibold 
                         hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed
                         transition-colors duration-200"
              >
                {isProcessing ? 'Processing...' : 'Analyze Photos'}
              </button>
              {images.length > 0 && (
                <p className="mt-2 text-sm text-gray-600">
                  {images.length} image{images.length !== 1 ? 's' : ''} uploaded
                </p>
              )}
            </div>
          </section>

          {/* Processing Status */}
          {isProcessing && (
            <section className="mb-8">
              <ProcessingStatus />
            </section>
          )}

          {/* Error Display */}
          {error && (
            <section className="mb-8">
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                <strong>Error:</strong> {error}
              </div>
            </section>
          )}

          {/* Results Display */}
          {results && (
            <section>
              <h2 className="text-2xl font-semibold text-gray-800 mb-4">
                3. Analysis Results
              </h2>
              <ResultDisplay 
                results={results} 
                onEdit={(field, value) => {
                  // Handle field editing
                  setResults(prev => ({
                    ...prev,
                    [field]: value
                  }));
                }}
              />
            </section>
          )}
        </main>

        <footer className="mt-16 text-center text-gray-600">
          <p>Built with Google Lens + Local AI for maximum accuracy</p>
        </footer>
      </div>
    </div>
  );
}