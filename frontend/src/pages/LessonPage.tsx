import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import {
  BookOpen,
  CheckCircle,
  ArrowLeft,
  ExternalLink,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import type { Lesson } from '@shared/types';

export default function LessonPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { refreshProfile } = useAuth();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (id) {
      loadLesson();
    }
  }, [id]);

  const loadLesson = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await api.getLesson(id!);
      setLesson(data);

      // Check if already completed (you might want to add this to the API response)
      // For now, we'll just set it to false
      setCompleted(false);
    } catch (err) {
      setError('Failed to load lesson');
    } finally {
      setLoading(false);
    }
  };

  const handleMarkComplete = async () => {
    if (!lesson) return;

    try {
      setCompleting(true);
      setError('');
      await api.markLessonComplete(lesson.id);
      setCompleted(true);
      setSuccess('Lesson completed! XP earned.');
      await refreshProfile();
      setTimeout(() => {
        navigate(`/courses/${lesson.courseId}`);
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to mark lesson as complete');
    } finally {
      setCompleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading lesson...</p>
        </div>
      </div>
    );
  }

  if (error && !lesson) {
    return (
      <div className="card text-center py-12">
        <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load lesson</h3>
        <p className="text-gray-600 mb-6">{error}</p>
        <Link to="/learn-hub" className="btn-primary inline-block">
          Back to Learn Hub
        </Link>
      </div>
    );
  }

  if (!lesson) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back Button */}
      <Link
        to={`/courses/${lesson.courseId}`}
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Course</span>
      </Link>

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <div className="flex-1">
            <p className="text-sm text-green-800">{success}</p>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && !success && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Lesson Header */}
      <div className="card">
        <div className="flex items-start gap-4 mb-6">
          <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{lesson.title}</h1>
            {lesson.summary && (
              <p className="text-lg text-gray-600">{lesson.summary}</p>
            )}
          </div>
        </div>

        {!completed && (
          <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-primary-900">
              Complete this lesson to earn <strong>50 XP</strong> and track your progress!
            </p>
          </div>
        )}
      </div>

      {/* Lesson Content */}
      <div className="card">
        <div className="prose max-w-none">
          <div
            className="text-gray-800 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: lesson.content }}
          />
        </div>
      </div>

      {/* Resources */}
      {lesson.resources && lesson.resources.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Additional Resources</h2>
          <div className="space-y-2">
            {lesson.resources.map((resource, index) => (
              <a
                key={index}
                href={resource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
              >
                <span className="text-gray-900">{resource.label}</span>
                <ExternalLink className="w-4 h-4 text-gray-400" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Complete Lesson Button */}
      {!completed && (
        <div className="card bg-gradient-to-r from-primary-50 to-secondary-50 border-primary-200">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Ready to complete this lesson?
            </h3>
            <p className="text-gray-600 mb-6">
              Mark this lesson as complete to earn XP and move on to the next one.
            </p>
            <button
              onClick={handleMarkComplete}
              disabled={completing}
              className="btn-primary inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {completing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Marking Complete...
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5" />
                  Mark as Complete
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {completed && (
        <div className="card bg-gradient-to-r from-green-50 to-primary-50 border-green-200">
          <div className="text-center">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Lesson Completed!
            </h3>
            <p className="text-gray-600">
              Redirecting you back to the course...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
