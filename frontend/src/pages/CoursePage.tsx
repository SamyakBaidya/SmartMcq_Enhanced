import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '@/lib/api';
import {
  BookOpen,
  CheckCircle,
  Circle,
  ArrowLeft,
  Award,
  Clock,
  AlertCircle,
} from 'lucide-react';
import type { Course } from '@shared/types';
import { clsx } from 'clsx';

export default function CoursePage() {
  const { id } = useParams<{ id: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      loadCourse();
    }
  }, [id]);

  const loadCourse = async () => {
    try {
      setLoading(true);
      setError('');
      const [courseData, progressData] = await Promise.all([
        api.getCourse(id!),
        api.getCourseProgress(id!).catch(() => null),
      ]);
      setCourse(courseData);
      setProgress(progressData);
    } catch (err) {
      setError('Failed to load course');
    } finally {
      setLoading(false);
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'intro':
        return 'bg-green-100 text-green-700';
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-700';
      case 'advanced':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getLevelLabel = (level: string) => {
    switch (level) {
      case 'intro':
        return 'Beginner';
      case 'intermediate':
        return 'Intermediate';
      case 'advanced':
        return 'Advanced';
      default:
        return level;
    }
  };

  const isLessonCompleted = (lessonId: string) => {
    return progress?.completedLessons?.includes(lessonId) || false;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading course...</p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="card text-center py-12">
        <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load course</h3>
        <p className="text-gray-600 mb-6">{error}</p>
        <Link to="/learn-hub" className="btn-primary inline-block">
          Back to Learn Hub
        </Link>
      </div>
    );
  }

  const completedCount = progress?.completedLessons?.length || 0;
  const totalLessons = course.lessons?.length || 0;
  const progressPercent = totalLessons > 0 ? (completedCount / totalLessons) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Link
        to="/learn-hub"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Learn Hub</span>
      </Link>

      {/* Course Header */}
      <div className="bg-gradient-to-r from-primary-600 to-secondary-600 rounded-lg p-8 text-white">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <span className={clsx('badge mb-3', getLevelColor(course.level))}>
              {getLevelLabel(course.level)}
            </span>
            <h1 className="text-3xl font-bold mb-2">{course.title}</h1>
            <p className="text-primary-100 text-lg">{course.description}</p>
          </div>
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <BookOpen className="w-8 h-8" />
          </div>
        </div>

        <div className="flex items-center gap-6 text-primary-100">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            <span>{totalLessons} lessons</span>
          </div>
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            <span>{course.subject}</span>
          </div>
        </div>

        {/* Progress Bar */}
        {totalLessons > 0 && (
          <div className="mt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Course Progress</span>
              <span className="text-sm">
                {completedCount}/{totalLessons} completed ({Math.round(progressPercent)}%)
              </span>
            </div>
            <div className="w-full h-3 bg-white/20 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Lessons List */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Course Lessons</h2>

        {!course.lessons || course.lessons.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">No lessons available yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {course.lessons
              .sort((a, b) => a.order - b.order)
              .map((lesson, index) => {
                const isCompleted = isLessonCompleted(lesson.id);

                return (
                  <Link
                    key={lesson.id}
                    to={`/lessons/${lesson.id}`}
                    className={clsx(
                      'flex items-center gap-4 p-4 rounded-lg border-2 transition-all hover:shadow-md',
                      isCompleted
                        ? 'border-green-200 bg-green-50'
                        : 'border-gray-200 hover:border-primary-300'
                    )}
                  >
                    <div className="flex-shrink-0">
                      {isCompleted ? (
                        <div className="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center">
                          <CheckCircle className="w-6 h-6 text-white" />
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-full border-2 border-gray-300 flex items-center justify-center">
                          <span className="font-medium text-gray-600">{index + 1}</span>
                        </div>
                      )}
                    </div>

                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-1">{lesson.title}</h3>
                      {lesson.summary && (
                        <p className="text-sm text-gray-600 line-clamp-1">{lesson.summary}</p>
                      )}
                    </div>

                    {isCompleted && (
                      <span className="badge-success">Completed</span>
                    )}
                  </Link>
                );
              })}
          </div>
        )}
      </div>

      {/* Course Info */}
      <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Award className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-primary-900">
            <p className="font-medium mb-1">Complete lessons to earn XP</p>
            <p className="text-primary-800">
              Each lesson you complete will help you build knowledge and earn experience points.
              Take your time and make sure you understand the concepts before moving on.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
