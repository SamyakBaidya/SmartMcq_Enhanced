import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '@/lib/api';
import {
  ChevronLeft,
  ChevronRight,
  Flag,
  Clock,
  CheckCircle,
  AlertCircle,
} from 'lucide-react';
import type { MCQQuestion } from '@shared/types';
import { clsx } from 'clsx';

export default function QuizTakePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { questions, materialId, difficulty } = location.state || {};

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [startTime] = useState(Date.now());
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!questions || questions.length === 0) {
      navigate('/quiz');
    }
  }, [questions, navigate]);

  if (!questions || questions.length === 0) {
    return null;
  }

  const currentQuestion: MCQQuestion = questions[currentQuestionIndex];
  const selectedAnswer = userAnswers[currentQuestion.id];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;
  const answeredCount = Object.keys(userAnswers).length;

  const handleAnswerSelect = (optionId: string) => {
    setUserAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionId,
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    }
  };

  const handleSubmit = async () => {
    if (answeredCount < questions.length) {
      const unanswered = questions.length - answeredCount;
      if (!confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`)) {
        return;
      }
    }

    try {
      setSubmitting(true);
      setError('');

      const durationSeconds = Math.floor((Date.now() - startTime) / 1000);

      // Get material details for title and subject
      const material = materialId ? await api.getMaterial(materialId) : null;

      const result = await api.submitQuiz({
        questions,
        userAnswers,
        materialId,
        title: material?.title || 'Practice Quiz',
        subject: material?.subject || 'General',
        durationSeconds,
      });

      navigate(`/quiz/results/${result.session.id}`);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to submit quiz');
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Quiz in Progress</h1>
            <p className="text-gray-600">
              Question {currentQuestionIndex + 1} of {questions.length}
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 text-gray-600 mb-2">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">
                {answeredCount}/{questions.length} Answered
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Question Card */}
      <div className="card">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <span className="badge-primary">Question {currentQuestionIndex + 1}</span>
            <span className="badge-secondary capitalize">{currentQuestion.difficulty}</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 leading-relaxed">
            {currentQuestion.prompt}
          </h2>
        </div>

        {/* Options */}
        <div className="space-y-3">
          {currentQuestion.options.map((option) => {
            const isSelected = selectedAnswer === option.id;

            return (
              <button
                key={option.id}
                onClick={() => handleAnswerSelect(option.id)}
                className={clsx(
                  'w-full text-left p-4 rounded-lg border-2 transition-all',
                  isSelected
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300 bg-white'
                )}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={clsx(
                      'w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0',
                      isSelected
                        ? 'border-primary-500 bg-primary-500'
                        : 'border-gray-300'
                    )}
                  >
                    {isSelected && (
                      <CheckCircle className="w-4 h-4 text-white" />
                    )}
                  </div>
                  <span className={clsx(
                    'text-base',
                    isSelected ? 'text-gray-900 font-medium' : 'text-gray-700'
                  )}>
                    {option.text}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={handlePrevious}
          disabled={currentQuestionIndex === 0}
          className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        <div className="flex items-center gap-2">
          {questions.map((_: any, index: number) => (
            <button
              key={index}
              onClick={() => setCurrentQuestionIndex(index)}
              className={clsx(
                'w-8 h-8 rounded-lg text-sm font-medium transition-colors',
                index === currentQuestionIndex
                  ? 'bg-primary-600 text-white'
                  : userAnswers[questions[index].id]
                  ? 'bg-green-100 text-green-700'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              {index + 1}
            </button>
          ))}
        </div>

        {currentQuestionIndex === questions.length - 1 ? (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {submitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Submitting...
              </>
            ) : (
              <>
                <Flag className="w-4 h-4" />
                Submit Quiz
              </>
            )}
          </button>
        ) : (
          <button
            onClick={handleNext}
            className="btn-primary flex items-center gap-2"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Help Text */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <p className="text-sm text-gray-600">
          <strong>Tip:</strong> You can navigate between questions using the numbered buttons above.
          Your answers are automatically saved.
        </p>
      </div>
    </div>
  );
}
