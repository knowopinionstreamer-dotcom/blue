import { useState, useCallback } from 'react';
import Image from 'next/image';

interface ImageUploaderProps {
  onImagesUpload: (images: File[]) => void;
  maxImages?: number;
  acceptedTypes?: string[];
}

export default function ImageUploader({ 
  onImagesUpload, 
  maxImages = 5,
  acceptedTypes = ['image/jpeg', 'image/png', 'image/webp']
}: ImageUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [previewImages, setPreviewImages] = useState<string[]>([]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  }, []);

  const handleFiles = (files: FileList) => {
    const validFiles = Array.from(files).filter(file => 
      acceptedTypes.includes(file.type)
    );

    const limitedFiles = validFiles.slice(0, maxImages);
    
    // Create preview URLs
    const previews = limitedFiles.map(file => URL.createObjectURL(file));
    setPreviewImages(previews);
    
    onImagesUpload(limitedFiles);
  };

  const removeImage = (index: number) => {
    URL.revokeObjectURL(previewImages[index]);
    const newPreviews = previewImages.filter((_, i) => i !== index);
    setPreviewImages(newPreviews);
    
    // Notify parent about removed image
    const input = document.getElementById('file-input') as HTMLInputElement;
    if (input && input.files) {
      const fileArray = Array.from(input.files);
      const newFiles = fileArray.filter((_, i) => i !== index);
      onImagesUpload(newFiles);
    }
  };

  return (
    <div className="w-full">
      <div
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive 
            ? 'border-blue-500 bg-blue-50' 
            : 'border-gray-300 bg-white'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          id="file-input"
          type="file"
          multiple
          accept={acceptedTypes.join(',')}
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        
        <div className="space-y-4">
          <div className="text-6xl text-gray-400">
            📸
          </div>
          
          <div>
            <p className="text-lg font-medium text-gray-900">
              Drop your product photos here
            </p>
            <p className="text-sm text-gray-600 mt-1">
              or click to browse files
            </p>
          </div>
          
          <div className="text-xs text-gray-500">
            <p>Supported formats: JPEG, PNG, WebP</p>
            <p>Maximum {maxImages} images (first image will be primary)</p>
          </div>
        </div>
      </div>

      {/* Preview Section */}
      {previewImages.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Uploaded Images ({previewImages.length})
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {previewImages.map((preview, index) => (
              <div key={index} className="relative group">
                <div className="aspect-square relative rounded-lg overflow-hidden border-2 border-gray-200">
                  <Image
                    src={preview}
                    alt={`Product image ${index + 1}`}
                    fill
                    className="object-cover"
                  />
                  
                  {/* Primary Image Badge */}
                  {index === 0 && (
                    <div className="absolute top-2 left-2 bg-blue-600 text-white text-xs px-2 py-1 rounded">
                      PRIMARY
                    </div>
                  )}
                  
                  {/* Remove Button */}
                  <button
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 bg-red-600 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    Remove
                  </button>
                </div>
                
                <p className="text-xs text-center text-gray-600 mt-2">
                  Image {index + 1} {index === 0 && '(Primary)'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}