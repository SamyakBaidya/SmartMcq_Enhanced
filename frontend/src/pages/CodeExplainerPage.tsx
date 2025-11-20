import { useState } from 'react';
import { api } from '@/lib/api';
import {
  Code,
  Sparkles,
  AlertCircle,
  CheckCircle,
  Lightbulb,
  List,
  TrendingUp,
} from 'lucide-react';
import type { CodeExplainResponse } from '@shared/types';

const LANGUAGES = [
  'javascript',
  'typescript',
  'python',
  'java',
  'cpp',
  'c',
  'csharp',
  'go',
  'rust',
  'ruby',
  'php',
  'swift',
  'kotlin',
  'sql',
  'html',
  'css',
];

export default function CodeExplainerPage() {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [result, setResult] = useState<CodeExplainResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleExplain = async () => {
    if (!code.trim()) {
      setError('Please enter some code to explain');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setResult(null);

      const response = await api.explainCode({
        code,
        language,
      });

      setResult(response);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to explain code');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setCode('');
    setResult(null);
    setError('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-lg p-8 text-white">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <Code className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-bold mb-2">Code Explainer</h1>
            <p className="text-primary-100 text-lg">
              Get AI-powered explanations and improvements for your code
            </p>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Your Code</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Programming Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="input"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang.charAt(0).toUpperCase() + lang.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Code Snippet
                </label>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  rows={16}
                  className="input font-mono text-sm"
                  placeholder="Paste your code here..."
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleExplain}
                  disabled={loading}
                  className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Explain Code
                    </>
                  )}
                </button>
                <button
                  onClick={handleClear}
                  className="btn-secondary"
                  disabled={loading}
                >
                  Clear
                </button>
              </div>
            </div>
          </div>

          {/* Example */}
          <div className="card bg-primary-50 border-primary-200">
            <h3 className="font-semibold text-primary-900 mb-2">Example Usage:</h3>
            <pre className="text-xs text-primary-800 font-mono bg-white p-3 rounded overflow-x-auto">
{`function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}`}
            </pre>
            <p className="text-sm text-primary-800 mt-2">
              Paste your code and select the language to get detailed explanations,
              step-by-step breakdowns, and improvement suggestions!
            </p>
          </div>
        </div>

        {/* Results Section */}
        <div className="space-y-6">
          {result ? (
            <>
              {/* Explanation */}
              <div className="card">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                    <Lightbulb className="w-5 h-5 text-primary-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900">Explanation</h2>
                </div>
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {result.explanation}
                </p>
              </div>

              {/* Step by Step */}
              {result.stepByStep && result.stepByStep.length > 0 && (
                <div className="card">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <List className="w-5 h-5 text-blue-600" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">Step-by-Step Breakdown</h2>
                  </div>
                  <ol className="space-y-3">
                    {result.stepByStep.map((step, index) => (
                      <li key={index} className="flex gap-3">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </span>
                        <p className="text-gray-700 flex-1">{step}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {/* Improvements */}
              {result.improvements && result.improvements.length > 0 && (
                <div className="card">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900">Suggested Improvements</h2>
                  </div>
                  <ul className="space-y-3">
                    {result.improvements.map((improvement, index) => (
                      <li key={index} className="flex gap-3">
                        <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                        <p className="text-gray-700 flex-1">{improvement}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className="card h-96 flex items-center justify-center">
              <div className="text-center">
                <Code className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No results yet
                </h3>
                <p className="text-gray-600">
                  Enter your code and click "Explain Code" to get started
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Info Box */}
      <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-primary-900">
            <p className="font-medium mb-2">How Code Explainer Works:</p>
            <ul className="list-disc list-inside space-y-1 text-primary-800">
              <li>AI analyzes your code structure and logic</li>
              <li>Provides clear explanations in natural language</li>
              <li>Breaks down complex operations step-by-step</li>
              <li>Suggests improvements for better code quality</li>
              <li>Supports {LANGUAGES.length}+ programming languages</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
