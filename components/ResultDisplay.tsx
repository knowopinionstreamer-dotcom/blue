import { useState } from 'react';

interface ResultDisplayProps {
  results: any;
  onEdit: (field: string, value: string) => void;
}

export default function ResultDisplay({ results, onEdit }: ResultDisplayProps) {
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');

  const handleEdit = (field: string, currentValue: string) => {
    setIsEditing(field);
    setEditValue(currentValue);
  };

  const handleSave = (field: string) => {
    onEdit(field, editValue);
    setIsEditing(null);
  };

  const handleCancel = () => {
    setIsEditing(null);
    setEditValue('');
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.9) return 'text-green-600 bg-green-50';
    if (confidence >= 0.7) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const formatConfidence = (confidence: number) => {
    return `${Math.round(confidence * 100)}%`;
  };

  if (!results) return null;

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold text-gray-900">
            Analysis Results
          </h3>
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${getConfidenceColor(results.confidence)}`}>
            Confidence: {formatConfidence(results.confidence)}
          </div>
        </div>
        
        <div className="text-sm text-gray-600">
          <p>📊 Analyzed {results.metadata?.total_images || 0} images</p>
          <p>🕐 Processed in {new Date(results.metadata?.processing_time).toLocaleTimeString()}</p>
          <p>🔄 Method: Hybrid (Google Lens + Local AI)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Primary Information (Google Lens) */}
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-900 mb-3">Primary Information</h4>
          
          {/* Brand */}
          <div className="border-b border-gray-200 pb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Brand
            </label>
            {isEditing === 'brand' ? (
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter brand name"
                />
                <button
                  onClick={() => handleSave('brand')}
                  className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Save
                </button>
                <button
                  onClick={handleCancel}
                  className="px-3 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div 
                className="flex items-center justify-between cursor-pointer hover:bg-gray-50 p-2 rounded"
                onClick={() => handleEdit('brand', results.brand || '')}
              >
                <span className={results.brand ? 'font-medium' : 'text-gray-500'}>
                  {results.brand || 'Not detected'}
                </span>
                <button className="text-blue-600 hover:text-blue-800 text-sm">
                  Edit
                </button>
              </div>
            )}
            {results.sources?.google_lens?.brand && (
              <p className="text-xs text-gray-500 mt-1">
                Source: Google Lens
              </p>
            )}
          </div>

          {/* Model */}
          <div className="border-b border-gray-200 pb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Model/Style Number
            </label>
            {isEditing === 'model' ? (
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter model or style number"
                />
                <button
                  onClick={() => handleSave('model')}
                  className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Save
                </button>
                <button
                  onClick={handleCancel}
                  className="px-3 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div 
                className="flex items-center justify-between cursor-pointer hover:bg-gray-50 p-2 rounded"
                onClick={() => handleEdit('model', results.model || '')}
              >
                <span className={results.model ? 'font-medium' : 'text-gray-500'}>
                  {results.model || 'Not detected'}
                </span>
                <button className="text-blue-600 hover:text-blue-800 text-sm">
                  Edit
                </button>
              </div>
            )}
            {results.sources?.google_lens?.model && (
              <p className="text-xs text-gray-500 mt-1">
                Source: Google Lens
              </p>
            )}
          </div>

          {/* Size */}
          <div className="border-b border-gray-200 pb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Size
            </label>
            {isEditing === 'size' ? (
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter size"
                />
                <button
                  onClick={() => handleSave('size')}
                  className="px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Save
                </button>
                <button
                  onClick={handleCancel}
                  className="px-3 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <div 
                className="flex items-center justify-between cursor-pointer hover:bg-gray-50 p-2 rounded"
                onClick={() => handleEdit('size', results.size || '')}
              >
                <span className={results.size ? 'font-medium' : 'text-gray-500'}>
                  {results.size || 'Not detected'}
                </span>
                <button className="text-blue-600 hover:text-blue-800 text-sm">
                  Edit
                </button>
              </div>
            )}
            {results.sources?.support_images?.length > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                Source: Tag OCR
              </p>
            )}
          </div>
        </div>

        {/* Additional Information */}
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-900 mb-3">Additional Information</h4>
          
          {/* Colors */}
          <div className="border-b border-gray-200 pb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Colors
            </label>
            <div className="space-y-2">
              {results.colors?.primary && (
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-6 h-6 rounded border border-gray-300"
                    style={{ backgroundColor: results.colors.primary }}
                  />
                  <span className="font-medium">{results.colors.primary}</span>
                  <span className="text-xs text-gray-500">(Primary)</span>
                </div>
              )}
              {results.colors?.secondary?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {results.colors.secondary.map((color: string, index: number) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div 
                        className="w-4 h-4 rounded border border-gray-300"
                        style={{ backgroundColor: color }}
                      />
                      <span className="text-sm">{color}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            {results.sources?.support_images?.length > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                Source: Color Analysis
              </p>
            )}
          </div>

          {/* Material */}
          <div className="border-b border-gray-200 pb-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Material
            </label>
            <span className={results.material ? 'font-medium' : 'text-gray-500'}>
              {results.material || 'Not detected'}
            </span>
            {results.sources?.support_images?.length > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                Source: Tag OCR
              </p>
            )}
          </div>

          {/* Care Instructions */}
          {results.care_instructions?.instructions?.length > 0 && (
            <div className="border-b border-gray-200 pb-3">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Care Instructions
              </label>
              <div className="flex flex-wrap gap-2">
                {results.care_instructions.instructions.map((instruction: string, index: number) => (
                  <span 
                    key={index}
                    className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                  >
                    {instruction}
                  </span>
                ))}
              </div>
              {results.sources?.support_images?.length > 0 && (
                <p className="text-xs text-gray-500 mt-1">
                  Source: Tag OCR
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 flex space-x-3">
        <button className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
          Save to Database
        </button>
        <button className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
          Generate Listing
        </button>
        <button className="px-6 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400">
          Export Data
        </button>
      </div>
    </div>
  );
}