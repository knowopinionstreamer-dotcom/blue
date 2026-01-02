import { useState, useEffect } from 'react';

interface ProcessingStep {
  name: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  message?: string;
  duration?: number;
}

export default function ProcessingStatus() {
  const [steps, setSteps] = useState<ProcessingStep[]>([
    { name: 'Google Lens Analysis', status: 'pending' },
    { name: 'Tag OCR Processing', status: 'pending' },
    { name: 'Color Analysis', status: 'pending' },
    { name: 'Result Fusion', status: 'pending' },
    { name: 'Final Processing', status: 'pending' }
  ]);

  const [currentStep, setCurrentStep] = useState(0);
  const [totalTime, setTotalTime] = useState(0);

  useEffect(() => {
    // Simulate processing steps
    const timer = setInterval(() => {
      setSteps(prevSteps => {
        const newSteps = [...prevSteps];
        const stepIndex = newSteps.findIndex(step => step.status === 'pending');
        
        if (stepIndex !== -1) {
          // Mark current step as processing
          newSteps[stepIndex] = { 
            ...newSteps[stepIndex], 
            status: 'processing',
            message: 'Processing...'
          };
          
          setCurrentStep(stepIndex);
          
          // Complete the step after delay
          setTimeout(() => {
            setSteps(prev => {
              const completed = [...prev];
              completed[stepIndex] = {
                ...completed[stepIndex],
                status: 'completed',
                duration: Math.floor(Math.random() * 3000) + 1000,
                message: 'Completed successfully'
              };
              return completed;
            });
            
            if (stepIndex === newSteps.length - 1) {
              // All steps completed
              clearInterval(timer);
            }
          }, 2000 + Math.random() * 3000);
        }
        
        return newSteps;
      });
    }, 1000);

    // Update total time
    const timeTimer = setInterval(() => {
      setTotalTime(prev => prev + 100);
    }, 100);

    return () => {
      clearInterval(timer);
      clearInterval(timeTimer);
    };
  }, []);

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    return seconds.toFixed(1);
  };

  const getStatusIcon = (status: ProcessingStep['status']) => {
    switch (status) {
      case 'pending':
        return '⏳';
      case 'processing':
        return '🔄';
      case 'completed':
        return '✅';
      case 'error':
        return '❌';
      default:
        return '⏳';
    }
  };

  const getStatusColor = (status: ProcessingStep['status']) => {
    switch (status) {
      case 'pending':
        return 'text-gray-500';
      case 'processing':
        return 'text-blue-600 animate-pulse';
      case 'completed':
        return 'text-green-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-gray-500';
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Processing Status
        </h3>
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Step {currentStep + 1} of {steps.length}
          </p>
          <p className="text-sm text-gray-600">
            Time: {formatTime(totalTime)}s
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {steps.map((step, index) => (
          <div 
            key={step.name} 
            className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
              step.status === 'processing' ? 'bg-blue-50' : 
              step.status === 'completed' ? 'bg-green-50' : 
              step.status === 'error' ? 'bg-red-50' : 'bg-gray-50'
            }`}
          >
            <div className={`text-2xl ${getStatusColor(step.status)}`}>
              {getStatusIcon(step.status)}
            </div>
            
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className={`font-medium ${
                  step.status === 'processing' ? 'text-blue-900' :
                  step.status === 'completed' ? 'text-green-900' :
                  step.status === 'error' ? 'text-red-900' :
                  'text-gray-900'
                }`}>
                  {step.name}
                </p>
                
                {step.duration && (
                  <p className="text-sm text-gray-600">
                    {formatTime(step.duration)}s
                  </p>
                )}
              </div>
              
              {step.message && (
                <p className={`text-sm ${
                  step.status === 'processing' ? 'text-blue-700' :
                  step.status === 'completed' ? 'text-green-700' :
                  step.status === 'error' ? 'text-red-700' :
                  'text-gray-700'
                }`}>
                  {step.message}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="mt-6">
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Additional Info */}
      <div className="mt-4 text-sm text-gray-600">
        <p>🌐 Google Lens is analyzing your primary image for brand and model information</p>
        <p>🔤 Tag OCR is reading size and material information from supporting images</p>
        <p>🎨 Color analysis is detecting dominant colors in your photos</p>
      </div>
    </div>
  );
}