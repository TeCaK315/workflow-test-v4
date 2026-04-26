'use client';

import { useState } from 'react';
import { Upload, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import FileUpload from '@/components/FileUpload';
import ErrorAnalysisReport from '@/components/ErrorAnalysisReport';
import { Spinner } from '@/components/LoadingStates';

interface ErrorAnalysis {
  errorType: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  rootCause: string;
  affectedComponents: string[];
  solution: {
    summary: string;
    steps: string[];
    codeChanges: Array<{
      file: string;
      action: 'modify' | 'create' | 'delete';
      content: string;
    }>;
  };
  preventionTips: string[];
  estimatedFixTime: string;
  confidence: number;
}

export default function AnalyzePage() {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<ErrorAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [originalLog, setOriginalLog] = useState<any>(null);

  const handleFileUpload = (file: File) => {
    setUploadedFile(file);
    setAnalysis(null);
    setError(null);
  };

  const analyzeError = async () => {
    if (!uploadedFile) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      // Read file content
      const fileContent = await uploadedFile.text();
      let logData;
      
      try {
        logData = JSON.parse(fileContent);
        setOriginalLog(logData);
      } catch (parseError) {
        throw new Error('Invalid JSON format. Please upload a valid JSON log file.');
      }

      // Send to analysis API
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'error_analysis',
          data: logData,
          filename: uploadedFile.name
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Analysis failed');
      }

      const result = await response.json();
      setAnalysis(result.analysis);
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (analysis) {
    return <ErrorAnalysisReport analysis={analysis} originalLog={originalLog} />;
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-[#fafafa] p-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4" style={{ fontFamily: 'Satoshi, sans-serif' }}>
            Integration Error Analysis
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Upload your JSON error log and get AI-powered diagnosis with detailed patch recommendations
          </p>
        </div>

        {/* Upload Section */}
        <div className="bg-gray-900/50 rounded-lg border border-gray-800 p-8 mb-6">
          <div className="flex items-center gap-3 mb-6">
            <Upload className="w-6 h-6 text-[#6d5cff]" />
            <h2 className="text-2xl font-semibold" style={{ fontFamily: 'Satoshi, sans-serif' }}>
              Upload Error Log
            </h2>
          </div>

          <div className="mb-6">
            <FileUpload
              onFileSelect={handleFileUpload}
              acceptedTypes=".json"
              maxSize={10 * 1024 * 1024} // 10MB
              description="Upload your JSON integration error log file"
            />
          </div>

          {uploadedFile && (
            <div className="bg-gray-800/50 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-[#34d399]" />
                <div>
                  <p className="font-medium text-[#fafafa]">{uploadedFile.name}</p>
                  <p className="text-sm text-gray-400">
                    {(uploadedFile.size / 1024).toFixed(1)} KB • Ready for analysis
                  </p>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-400" />
                <div>
                  <p className="font-medium text-red-400">Analysis Error</p>
                  <p className="text-sm text-red-300">{error}</p>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={analyzeError}
            disabled={!uploadedFile || isAnalyzing}
            className="w-full bg-[#6d5cff] hover:bg-[#5b4fd8] disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-medium py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {isAnalyzing ? (
              <>
                <Spinner size="sm" />
                Analyzing Error Log...
              </>
            ) : (
              <>
                <Upload className="w-5 h-5" />
                Analyze Integration Error
              </>
            )}
          </button>
        </div>

        {/* Instructions */}
        <div className="bg-gray-900/30 rounded-lg border border-gray-800 p-6">
          <h3 className="text-lg font-semibold mb-4 text-[#a78bfa]">
            How to Use
          </h3>
          <div className="space-y-3 text-gray-300">
            <div className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-[#6d5cff] text-white rounded-full flex items-center justify-center text-sm font-medium">1</span>
              <p>Export your integration error log as a JSON file from your system</p>
            </div>
            <div className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-[#6d5cff] text-white rounded-full flex items-center justify-center text-sm font-medium">2</span>
              <p>Upload the JSON file using the file picker above</p>
            </div>
            <div className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-[#6d5cff] text-white rounded-full flex items-center justify-center text-sm font-medium">3</span>
              <p>Click "Analyze Integration Error" to get AI-powered diagnosis and patch recommendations</p>
            </div>
            <div className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-[#6d5cff] text-white rounded-full flex items-center justify-center text-sm font-medium">4</span>
              <p>Review the detailed error analysis, solution steps, and code changes</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}