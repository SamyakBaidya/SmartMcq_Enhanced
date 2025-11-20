import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import {
  Trophy,
  CheckCircle,
  XCircle,
  ArrowRight,
  BarChart3,
  RefreshCw,
  Sparkles,
  Info,
} from 'lucide-react';
import type { QuizSession } from '@shared/types';
import { clsx } from 'clsx';

export default function QuizResultsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  const [session, setSession] = useState<QuizSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      loadResults();
    }
  }, [id]);

  const loadResults = async () => {
    try {
      setLoading(true);
      const data = await api.getQuizSession(id!);
      setSession(data);
      // Refresh user profile to get updated XP/level
      await refreshProfile();
    } catch (err) {
      setError('Failed to load quiz results');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading results...</p>
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="card text-center py-12">
        <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load results</h3>
        <p className="text-gray-600 mb-6">{error}</p>
        <Link to="/quiz" className="btn-primary inline-block">
          Generate New Quiz
        </Link>
      </div>
    );
  }

  const scorePercent = session.score;
  const xpEarned = Math.floor((scorePercent / 100) * session.totalQuestions * 20);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreMessage = (score: number) => {
    if (score >= 90) return 'Outstanding! Keep up the great work!';
    if (score >= 80) return 'Excellent performance!';
    if (score >= 70) return 'Good job! Room for improvement.';
    if (score >= 60) return 'Fair attempt. Keep practicing!';
    return 'Keep learning and try again!';
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Results Header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-lg p-8 text-white">
        <div className="text-center">
          <Trophy className="w-16 h-16 mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-2">Quiz Completed!</h1>
          <p className="text-primary-100 text-lg mb-6">{getScoreMessage(scorePercent)}</p>

          <div className="grid grid-cols-3 gap-6 max-w-2xl mx-auto">
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
              <div className="text-4xl font-bold mb-1">{scorePercent}%</div>
              <div className="text-sm text-primary-100">Score</div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
              <div className="text-4xl font-bold mb-1">
                {session.correctAnswers}/{session.totalQuestions}
              </div>
              <div className="text-sm text-primary-100">Correct</div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-lg p-4">
              <div className="text-4xl font-bold mb-1 flex items-center justify-center gap-1">
                <Sparkles className="w-6 h-6" />
                {xpEarned}
              </div>
              <div className="text-sm text-primary-100">XP Earned</div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          to="/quiz"
          className="card hover:shadow-md transition-shadow group cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <RefreshCw className="w-8 h-8 text-primary-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Try Again</h3>
              <p className="text-sm text-gray-600">New quiz</p>
            </div>
          </div>
        </Link>

        <Link
          to="/analytics"
          className="card hover:shadow-md transition-shadow group cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-green-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Analytics</h3>
              <p className="text-sm text-gray-600">View stats</p>
            </div>
          </div>
        </Link>

        <Link
          to="/"
          className="card hover:shadow-md transition-shadow group cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <ArrowRight className="w-8 h-8 text-secondary-600" />
            <div>
              <h3 className="font-semibold text-gray-900">Dashboard</h3>
              <p className="text-sm text-gray-600">Go home</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Question Review */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Question Review</h2>

        <div className="space-y-6">
          {session.questions.map((question, index) => {
            const userAnswerId = session.userAnswers[question.id];
            const correctOption = question.options.find((opt) => opt.isCorrect);
            const userOption = question.options.find((opt) => opt.id === userAnswerId);
            const isCorrect = userAnswerId === correctOption?.id;

            return (
              <div
                key={question.id}
                className={clsx(
                  'p-6 rounded-lg border-2',
                  isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
                )}
              >
                <div className="flex items-start gap-3 mb-4">
                  {isCorrect ? (
                    <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-1" />
                  )}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold text-gray-900">Question {index + 1}</span>
                      <span className="badge-secondary capitalize">{question.difficulty}</span>
                    </div>
                    <p className="text-gray-900 font-medium mb-4">{question.prompt}</p>

                    {/* Options Review */}
                    <div className="space-y-2 mb-4">
                      {question.options.map((option) => {
                        const isUserAnswer = option.id === userAnswerId;
                        const isCorrectAnswer = option.isCorrect;

                        return (
                          <div
                            key={option.id}
                            className={clsx(
                              'p-3 rounded-lg',
                              isCorrectAnswer && 'bg-green-100 border border-green-300',
                              isUserAnswer && !isCorrectAnswer && 'bg-red-100 border border-red-300',
                              !isUserAnswer && !isCorrectAnswer && 'bg-white border border-gray-200'
                            )}
                          >
                            <div className="flex items-center gap-2">
                              {isCorrectAnswer && (
                                <CheckCircle className="w-4 h-4 text-green-600" />
                              )}
                              {isUserAnswer && !isCorrectAnswer && (
                                <XCircle className="w-4 h-4 text-red-600" />
                              )}
                              <span
                                className={clsx(
                                  'text-sm',
                                  isCorrectAnswer && 'font-medium text-green-900',
                                  isUserAnswer && !isCorrectAnswer && 'font-medium text-red-900',
                                  !isUserAnswer && !isCorrectAnswer && 'text-gray-700'
                                )}
                              >
                                {option.text}
                                {isCorrectAnswer && ' (Correct Answer)'}
                                {isUserAnswer && !isCorrectAnswer && ' (Your Answer)'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Explanation */}
                    {question.explanation && (
                      <div className="bg-white border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start gap-2">
                          <Info className="w-4 h-4 text-primary-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-gray-900 mb-1">Explanation</p>
                            <p className="text-sm text-gray-700">{question.explanation}</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer CTA */}
      <div className="card bg-gradient-to-r from-primary-50 to-secondary-50 border-primary-200">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Ready for more challenges?
          </h3>
          <p className="text-gray-600 mb-4">
            Keep learning and improving your scores!
          </p>
          <Link to="/quiz" className="btn-primary inline-block">
            Generate Another Quiz
          </Link>
        </div>
      </div>
    </div>
  );
}
