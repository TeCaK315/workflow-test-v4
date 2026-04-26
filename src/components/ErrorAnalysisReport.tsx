'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, AlertTriangle, CheckCircle, Code, FileText, Lightbulb } from 'lucide-react';
import ExportButtons from '@/components/ExportButtons';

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

interface ErrorAnalysisReportProps {
  analysis: ErrorAnalysis;
  originalLog: any;
}

export default function ErrorAnalysisReport({ analysis, originalLog }: ErrorAnalysisReportProps) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    overview: true,
    solution: true,
    codeChanges: false,
    prevention: false,
  });

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-400 bg-red-500/10 border-red-500/20';
      case 'high': return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
      case 'medium': return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
      case 'low': return 'text-green-400 bg-green-500/10 border-green-500/20';
      default: return 'text-gray-400 bg-gray-500/10 border-gray-500/20';
    }
  };

  const exportData = {
    title: 'Integration Error Analysis Report',
    errorType: analysis.errorType,
    severity: analysis.severity,
    rootCause: analysis.rootCause,
    solution: analysis.solution,
    codeChanges: analysis.solution.codeChanges,
    preventionTips: analysis.preventionTips,
    confidence: analysis.confidence,
    estimatedFixTime: analysis.estimatedFixTime,
    affectedComponents: analysis.affectedComponents,
    originalLog
  };

  return (
    <div className="bg-[#09090b] text-[#fafafa] min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-3xl font-bold text-[#fafafa]" style={{ fontFamily: 'Satoshi, sans-serif' }}>
              Integration Error Analysis
            </h1>
            <ExportButtons 
              title="Integration Error Analysis Report"
              data={exportData}
              filename="error-analysis-report"
            />
          </div>
          
          <div className="flex items-center gap-4 mb-6">
            <div className={`px-3 py-1 rounded-full border text-sm font-medium ${getSeverityColor(analysis.severity)}`}>
              {analysis.severity.toUpperCase()} SEVERITY
            </div>
            <div className="text-sm text-gray-400">
              Confidence: {analysis.confidence}%
            </div>
            <div className="text-sm text-gray-400">
              Est. Fix Time: {analysis.estimatedFixTime}
            </div>
          </div>
        </div>

        {/* Overview Section */}
        <div className="bg-gray-900/50 rounded-lg border border-gray-800 mb-6">
          <button
            onClick={() => toggleSection('overview')}
            className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-800/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-[#6d5cff]" />
              <h2 className="text-xl font-semibold" style={{ fontFamily: 'Satoshi, sans-serif' }}>
                Error Overview
              </h2>
            </div>
            {expandedSections.overview ? (
              <ChevronDown className="w-5 h-5 text-gray-400" />
            ) : (
              <ChevronRight className="w-5 h-5 text-gray-400" />
            )}
          </button>
          
          {expandedSections.overview && (
            <div className="px-6 pb-6 border-t border-gray-800">
              <div className="grid md:grid-cols-2 gap-6 mt-4">
                <div>
                  <h3 className="font-medium text-[#a78bfa] mb-2">Error Type</h3>
                  <p className="text-gray-300">{analysis.errorType}</p>
                </div>
                <div>
                  <h3 className="font-medium text-[#a78bfa] mb-2">Affected Components</h3>
                  <div className="flex flex-wrap gap-2">
                    {analysis.affectedComponents.map((component, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-800 rounded text-sm">
                        {component}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="mt-6">
                <h3 className="font-medium text-[#a78bfa] mb-2">Root Cause Analysis</h3>
                <p className="text-gray-300 leading-relaxed">{analysis.rootCause}</p>
              </div>
            </div>
          )}
        </div>

        {/* Solution Section */}
        <div className="bg-gray-900/50 rounded-lg border border-gray-800 mb-6">
          <button
            onClick={() => toggleSection('solution')}
            className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-800/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-[#34d399]" />
              <h2 className="text-xl font-semibold" style={{ fontFamily: 'Satoshi, sans-serif' }}>
                Recommended Solution
              </h2>
            </div>
            {expandedSections.solution ? (
              <ChevronDown className="w-5 h-5 text-gray-400" />
            ) : (
              <ChevronRight className="w-5 h-5 text-gray-400" />
            )}
          </button>
          
          {expandedSections.solution && (
            <div className="px-6 pb-6 border-t border-gray-800">
              <div className="mt-4">
                <h3 className="font-medium text-[#a78bfa] mb-2">Solution Summary</h3>
                <p className="text-gray-300 leading-relaxed mb-6">{analysis.solution.summary}</p>
                
                <h3 className="font-medium text-[#a78bfa] mb-3">Implementation Steps</h3>
                <ol className="space-y-3">
                  {analysis.solution.steps.map((step, index) => (
                    <li key={index} className="flex gap-3">
                      <span className="flex-shrink-0 w-6 h-6 bg-[#6d5cff] text-white rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </span>
                      <span className="text-gray-300">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>

        {/* Code Changes Section */}
        <div className="bg-gray-900/50 rounded-lg border border-gray-800 mb-6">
          <button
            onClick={() => toggleSection('codeChanges')}
            className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-800/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Code className="w-5 h-5 text-[#6d5cff]" />
              <h2 className="text-xl font-semibold" style={{ fontFamily: 'Satoshi, sans-serif' }}>
                Code Changes Required
              </h2>
              <span className="bg-[#6d5cff]/20 text-[#6d5cff] px-2 py-1 rounded text-sm">
                {analysis.solution.codeChanges.length} files
              </span>
            </div>
            {expandedSections.codeChanges ? (
              <ChevronDown className="w-5 h-5 text-gray-400" />
            ) : (
              <ChevronRight className="w-5 h-5 text-gray-400" />
            )}
          </button>
          
          {expandedSections.codeChanges && (
            <div className="px-6 pb-6 border-t border-gray-800">
              <div className="space-y-4 mt-4">
                {analysis.solution.codeChanges.map((change, index) => (
                  <div key={index} className="border border-gray-700 rounded-lg overflow-hidden">
                    <div className="bg-gray-800/50 px-4 py-2 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-gray-400" />
                        <span className="font-mono text-sm text-gray-300">{change.file}</span>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        change.action === 'create' ? 'bg-green-500/20 text-green-400' :
                        change.action === 'modify' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {change.action.toUpperCase()}
                      </span>
                    </div>
                    <div className="p-4">
                      <pre className="text-sm text-gray-300 overflow-x-auto bg-black/30 p-3 rounded">
                        <code>{change.content}</code>
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Prevention Tips Section */}
        <div className="bg-gray-900/50 rounded-lg border border-gray-800">
          <button
            onClick={() => toggleSection('prevention')}
            className="w-full flex items-center justify-between p-6 text-left hover:bg-gray-800/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Lightbulb className="w-5 h-5 text-[#34d399]" />
              <h2 className="text-xl font-semibold" style={{ fontFamily: 'Satoshi, sans-serif' }}>
                Prevention Tips
              </h2>
            </div>
            {expandedSections.prevention ? (
              <ChevronDown className="w-5 h-5 text-gray-400" />
            ) : (
              <ChevronRight className="w-5 h-5 text-gray-400" />
            )}
          </button>
          
          {expandedSections.prevention && (
            <div className="px-6 pb-6 border-t border-gray-800">
              <div className="mt-4">
                <p className="text-gray-400 mb-4">
                  Follow these best practices to prevent similar errors in the future:
                </p>
                <ul className="space-y-3">
                  {analysis.preventionTips.map((tip, index) => (
                    <li key={index} className="flex gap-3">
                      <CheckCircle className="w-5 h-5 text-[#34d399] flex-shrink-0 mt-0.5" />
                      <span className="text-gray-300">{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}