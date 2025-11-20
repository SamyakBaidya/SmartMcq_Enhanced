import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  TrendingUp,
  Award,
  Target,
  Filter,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import type { AnalyticsStats } from '@shared/types';
import { format, subDays } from 'date-fns';

const COLORS = ['#0284c7', '#d946ef', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function AnalyticsPage() {
  const [stats, setStats] = useState<AnalyticsStats | null>(null);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    subject: '',
    days: 30,
  });

  useEffect(() => {
    loadAnalytics();
  }, [filters]);

  useEffect(() => {
    loadSubjects();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.getAnalytics({
        subject: filters.subject || undefined,
        days: filters.days,
      });
      setStats(data);
    } catch (err) {
      setError('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const loadSubjects = async () => {
    try {
      const data = await api.getSubjects();
      setSubjects(data);
    } catch (err) {
      console.error('Failed to load subjects:', err);
    }
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="card text-center py-12">
        <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">No analytics available</h3>
        <p className="text-gray-600">{error || 'Start taking quizzes to see your analytics'}</p>
      </div>
    );
  }

  // Prepare data for charts
  const subjectScoreData = Object.entries(stats.averageScoreBySubject).map(([subject, score]) => ({
    subject,
    score: Math.round(score),
  }));

  const pieChartData = Object.entries(stats.averageScoreBySubject).map(([subject, score]) => ({
    name: subject,
    value: Math.round(score),
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600 mt-1">Track your learning progress and performance</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Filters:</span>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <select
              value={filters.days}
              onChange={(e) => setFilters({ ...filters, days: Number(e.target.value) })}
              className="input py-1.5 text-sm"
            >
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
              <option value={365}>Last year</option>
            </select>
          </div>

          <div>
            <select
              value={filters.subject}
              onChange={(e) => setFilters({ ...filters, subject: e.target.value })}
              className="input py-1.5 text-sm"
            >
              <option value="">All Subjects</option>
              {subjects.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          </div>

          {(filters.subject || filters.days !== 30) && (
            <button
              onClick={() => setFilters({ subject: '', days: 30 })}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center">
              <Target className="w-6 h-6 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Average Score</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats.averageScore.toFixed(1)}%
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
              <Award className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Total Quizzes</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalQuizzes}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-yellow-100 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Strongest Subject</p>
              <p className="text-lg font-bold text-gray-900 truncate">
                {stats.strongestSubject || 'N/A'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score by Subject Bar Chart */}
        <div className="card">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Average Score by Subject</h2>
          {subjectScoreData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={subjectScoreData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="subject" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />
                <Bar dataKey="score" fill="#0284c7" name="Average Score %" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </div>

        {/* XP Over Time Line Chart */}
        <div className="card">
          <h2 className="text-lg font-bold text-gray-900 mb-4">XP Progress Over Time</h2>
          {stats.xpOverTime.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.xpOverTime}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(date) => format(new Date(date), 'MMM d')}
                />
                <YAxis />
                <Tooltip
                  labelFormatter={(date) => format(new Date(date), 'MMM d, yyyy')}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="xp"
                  stroke="#d946ef"
                  strokeWidth={2}
                  name="Total XP"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </div>

        {/* Recent Scores Line Chart */}
        <div className="card">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Recent Quiz Scores</h2>
          {stats.recentScores.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats.recentScores}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(date) => format(new Date(date), 'MMM d')}
                />
                <YAxis domain={[0, 100]} />
                <Tooltip
                  labelFormatter={(date) => format(new Date(date), 'MMM d, yyyy')}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#10b981"
                  strokeWidth={2}
                  name="Score %"
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </div>

        {/* Subject Distribution Pie Chart */}
        <div className="card">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Performance Distribution</h2>
          {pieChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              No data available
            </div>
          )}
        </div>
      </div>

      {/* Insights */}
      <div className="card bg-gradient-to-r from-primary-50 to-secondary-50 border-primary-200">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Insights & Recommendations</h2>
        <div className="space-y-3">
          {stats.mostImprovedSubject && (
            <div className="flex items-start gap-3">
              <TrendingUp className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-700">
                <strong>Most Improved:</strong> You're showing great progress in{' '}
                <strong>{stats.mostImprovedSubject}</strong>. Keep it up!
              </p>
            </div>
          )}
          {stats.averageScore < 70 && (
            <div className="flex items-start gap-3">
              <Target className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-700">
                <strong>Focus Area:</strong> Your average score is {stats.averageScore.toFixed(1)}%.
                Try reviewing study materials before taking quizzes.
              </p>
            </div>
          )}
          {stats.totalQuizzes < 5 && (
            <div className="flex items-start gap-3">
              <Award className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-700">
                <strong>Getting Started:</strong> Take more quizzes to unlock detailed analytics
                and track your improvement over time.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
