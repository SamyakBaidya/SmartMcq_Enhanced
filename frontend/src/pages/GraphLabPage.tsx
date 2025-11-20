import { useEffect, useState, useRef } from 'react';
import { api } from '@/lib/api';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import {
  Plus,
  Trash2,
  Download,
  MessageSquare,
  Save,
  AlertCircle,
  CheckCircle,
  RefreshCw,
} from 'lucide-react';
import type { GraphProblem, DataSeries, DataPoint } from '@shared/types';
import html2canvas from 'html2canvas';

const PRESET_COLORS = ['#0284c7', '#d946ef', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function GraphLabPage() {
  const [graphs, setGraphs] = useState<GraphProblem[]>([]);
  const [currentGraph, setCurrentGraph] = useState<{
    title: string;
    description: string;
    dataSeries: DataSeries[];
  }>({
    title: '',
    description: '',
    dataSeries: [],
  });
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<{ answer: string; explanation: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadGraphs();
  }, []);

  const loadGraphs = async () => {
    try {
      const data = await api.getGraphs();
      setGraphs(data);
    } catch (err) {
      console.error('Failed to load graphs:', err);
    }
  };

  const addSeries = () => {
    const newSeries: DataSeries = {
      seriesId: `series-${Date.now()}`,
      label: `Series ${currentGraph.dataSeries.length + 1}`,
      color: PRESET_COLORS[currentGraph.dataSeries.length % PRESET_COLORS.length],
      points: [{ x: 0, y: 0 }],
    };
    setCurrentGraph({
      ...currentGraph,
      dataSeries: [...currentGraph.dataSeries, newSeries],
    });
  };

  const removeSeries = (seriesId: string) => {
    setCurrentGraph({
      ...currentGraph,
      dataSeries: currentGraph.dataSeries.filter((s) => s.seriesId !== seriesId),
    });
  };

  const updateSeries = (seriesId: string, updates: Partial<DataSeries>) => {
    setCurrentGraph({
      ...currentGraph,
      dataSeries: currentGraph.dataSeries.map((s) =>
        s.seriesId === seriesId ? { ...s, ...updates } : s
      ),
    });
  };

  const addPoint = (seriesId: string) => {
    setCurrentGraph({
      ...currentGraph,
      dataSeries: currentGraph.dataSeries.map((s) => {
        if (s.seriesId === seriesId) {
          const lastPoint = s.points[s.points.length - 1] || { x: 0, y: 0 };
          return {
            ...s,
            points: [...s.points, { x: lastPoint.x + 1, y: 0 }],
          };
        }
        return s;
      }),
    });
  };

  const updatePoint = (seriesId: string, index: number, updates: Partial<DataPoint>) => {
    setCurrentGraph({
      ...currentGraph,
      dataSeries: currentGraph.dataSeries.map((s) => {
        if (s.seriesId === seriesId) {
          return {
            ...s,
            points: s.points.map((p, i) => (i === index ? { ...p, ...updates } : p)),
          };
        }
        return s;
      }),
    });
  };

  const removePoint = (seriesId: string, index: number) => {
    setCurrentGraph({
      ...currentGraph,
      dataSeries: currentGraph.dataSeries.map((s) => {
        if (s.seriesId === seriesId) {
          return {
            ...s,
            points: s.points.filter((_, i) => i !== index),
          };
        }
        return s;
      }),
    });
  };

  const handleSaveGraph = async () => {
    if (!currentGraph.title || currentGraph.dataSeries.length === 0) {
      setError('Please provide a title and at least one data series');
      return;
    }

    try {
      setSaving(true);
      setError('');
      await api.createGraph({
        title: currentGraph.title,
        description: currentGraph.description,
        dataSeries: currentGraph.dataSeries,
      });
      setSuccess('Graph saved successfully!');
      loadGraphs();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save graph');
    } finally {
      setSaving(false);
    }
  };

  const handleAskQuestion = async () => {
    if (!question.trim() || currentGraph.dataSeries.length === 0) {
      setError('Please enter a question and ensure you have data series');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setAnswer(null);
      const result = await api.answerGraphQuestion({
        question,
        dataSeries: currentGraph.dataSeries,
      });
      setAnswer(result);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to get answer');
    } finally {
      setLoading(false);
    }
  };

  const handleExportImage = async () => {
    if (!chartRef.current) return;

    try {
      const canvas = await html2canvas(chartRef.current);
      const image = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = image;
      link.download = `graph-${currentGraph.title || 'chart'}.png`;
      link.click();
      setSuccess('Graph exported successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to export graph');
    }
  };

  const loadGraph = (graph: GraphProblem) => {
    setCurrentGraph({
      title: graph.title,
      description: graph.description || '',
      dataSeries: graph.dataSeries,
    });
    setAnswer(null);
    setQuestion('');
  };

  // Prepare data for chart
  const chartData = currentGraph.dataSeries.length > 0
    ? currentGraph.dataSeries[0].points.map((_, index) => {
        const dataPoint: any = { index };
        currentGraph.dataSeries.forEach((series) => {
          dataPoint[series.label] = series.points[index]?.y || 0;
        });
        return dataPoint;
      })
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Graph Lab</h1>
          <p className="text-gray-600 mt-1">Create and analyze multi-series graphs with AI</p>
        </div>
        <button onClick={addSeries} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Series
        </button>
      </div>

      {/* Success/Error Messages */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <p className="text-sm text-green-800">{success}</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Graph Configuration */}
        <div className="lg:col-span-2 space-y-6">
          {/* Graph Info */}
          <div className="card">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Graph Information</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title
                </label>
                <input
                  value={currentGraph.title}
                  onChange={(e) => setCurrentGraph({ ...currentGraph, title: e.target.value })}
                  className="input"
                  placeholder="e.g., Temperature vs Time"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description (optional)
                </label>
                <textarea
                  value={currentGraph.description}
                  onChange={(e) => setCurrentGraph({ ...currentGraph, description: e.target.value })}
                  rows={2}
                  className="input"
                  placeholder="Brief description of the graph"
                />
              </div>
            </div>
          </div>

          {/* Chart Visualization */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-900">Visualization</h2>
              <div className="flex gap-2">
                <button
                  onClick={handleSaveGraph}
                  disabled={saving}
                  className="btn-secondary flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'Saving...' : 'Save'}
                </button>
                <button
                  onClick={handleExportImage}
                  className="btn-secondary flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Export
                </button>
              </div>
            </div>
            <div ref={chartRef} className="bg-white p-4 rounded-lg">
              {currentGraph.dataSeries.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="index" label={{ value: 'X', position: 'insideBottom', offset: -5 }} />
                    <YAxis label={{ value: 'Y', angle: -90, position: 'insideLeft' }} />
                    <Tooltip />
                    <Legend />
                    {currentGraph.dataSeries.map((series) => (
                      <Line
                        key={series.seriesId}
                        type="monotone"
                        dataKey={series.label}
                        stroke={series.color}
                        strokeWidth={2}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-96 flex items-center justify-center text-gray-500">
                  Add a data series to start visualizing
                </div>
              )}
            </div>
          </div>

          {/* Data Series Editor */}
          <div className="card">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Data Series</h2>
            {currentGraph.dataSeries.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No data series yet. Click "Add Series" to get started.
              </div>
            ) : (
              <div className="space-y-6">
                {currentGraph.dataSeries.map((series) => (
                  <div key={series.seriesId} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3 flex-1">
                        <input
                          value={series.label}
                          onChange={(e) => updateSeries(series.seriesId, { label: e.target.value })}
                          className="input flex-1"
                          placeholder="Series name"
                        />
                        <input
                          type="color"
                          value={series.color}
                          onChange={(e) => updateSeries(series.seriesId, { color: e.target.value })}
                          className="w-12 h-10 rounded cursor-pointer"
                        />
                      </div>
                      <button
                        onClick={() => removeSeries(series.seriesId)}
                        className="p-2 hover:bg-red-50 rounded text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-gray-700">Data Points</span>
                        <button
                          onClick={() => addPoint(series.seriesId)}
                          className="text-sm text-primary-600 hover:text-primary-700"
                        >
                          + Add Point
                        </button>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {series.points.map((point, index) => (
                          <div key={index} className="flex items-center gap-1">
                            <input
                              type="number"
                              value={point.x}
                              onChange={(e) =>
                                updatePoint(series.seriesId, index, { x: Number(e.target.value) })
                              }
                              className="input text-sm py-1"
                              placeholder="X"
                            />
                            <input
                              type="number"
                              value={point.y}
                              onChange={(e) =>
                                updatePoint(series.seriesId, index, { y: Number(e.target.value) })
                              }
                              className="input text-sm py-1"
                              placeholder="Y"
                            />
                            {series.points.length > 1 && (
                              <button
                                onClick={() => removePoint(series.seriesId, index)}
                                className="p-1 hover:bg-red-50 rounded text-red-600"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* AI Question Section */}
          <div className="card">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Ask Questions About Your Data</h2>
            <div className="space-y-4">
              <div className="flex gap-2">
                <input
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAskQuestion()}
                  className="input flex-1"
                  placeholder="e.g., What is the trend in this data?"
                />
                <button
                  onClick={handleAskQuestion}
                  disabled={loading}
                  className="btn-primary flex items-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  {loading ? 'Analyzing...' : 'Ask'}
                </button>
              </div>

              {answer && (
                <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
                  <h3 className="font-semibold text-primary-900 mb-2">Answer:</h3>
                  <p className="text-primary-800 mb-3">{answer.answer}</p>
                  <h3 className="font-semibold text-primary-900 mb-2">Explanation:</h3>
                  <p className="text-primary-800">{answer.explanation}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Saved Graphs */}
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Saved Graphs</h2>
            {graphs.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-8">
                No saved graphs yet
              </p>
            ) : (
              <div className="space-y-2">
                {graphs.map((graph) => (
                  <button
                    key={graph.id}
                    onClick={() => loadGraph(graph)}
                    className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
                  >
                    <h3 className="font-medium text-gray-900 truncate">{graph.title}</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      {graph.dataSeries.length} series
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
