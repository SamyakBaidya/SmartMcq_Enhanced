import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api';
import {
  BookOpen,
  Sparkles,
  AlertCircle,
  CheckCircle,
  Settings,
  Play,
} from 'lucide-react';
import type { StudyMaterial, MCQQuestion } from '@shared/types';

const quizSchema = z.object({
  materialId: z.string().min(1, 'Please select a study material'),
  count: z.number().min(1, 'Minimum 1 question').max(50, 'Maximum 50 questions'),
  difficulty: z.enum(['easy', 'medium', 'hard', 'bloom-remember', 'bloom-apply', 'bloom-analyze']),
});

type QuizFormData = z.infer<typeof quizSchema>;

export default function QuizGeneratorPage() {
  const navigate = useNavigate();
  const [materials, setMaterials] = useState<StudyMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<QuizFormData>({
    resolver: zodResolver(quizSchema),
    defaultValues: {
      count: 10,
      difficulty: 'medium',
    },
  });

  useEffect(() => {
    loadMaterials();
  }, []);

  const loadMaterials = async () => {
    try {
      setLoading(true);
      const data = await api.getMaterials();
      setMaterials(data);
    } catch (err) {
      setError('Failed to load materials');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data: QuizFormData) => {
    try {
      setError('');
      setGenerating(true);

      const result = await api.generateQuiz({
        materialId: data.materialId,
        count: data.count,
        difficulty: data.difficulty,
      });

      // Navigate to quiz taking page with generated questions
      navigate('/quiz/take', {
        state: {
          questions: result.questions,
          materialId: data.materialId,
          difficulty: data.difficulty,
        }
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to generate quiz');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading materials...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 mb-4">
          <Sparkles className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Generate Quiz</h1>
        <p className="text-gray-600 mt-2">
          Create an AI-powered quiz from your study materials
        </p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {materials.length === 0 ? (
        <div className="card text-center py-12">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No study materials found</h3>
          <p className="text-gray-600 mb-6">
            You need to add study materials before generating a quiz
          </p>
          <button
            onClick={() => navigate('/materials')}
            className="btn-primary inline-block"
          >
            Add Study Material
          </button>
        </div>
      ) : (
        <div className="card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Material Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <BookOpen className="w-4 h-4 inline mr-2" />
                Select Study Material
              </label>
              <select {...register('materialId')} className="input">
                <option value="">Choose a material...</option>
                {materials.map((material) => (
                  <option key={material.id} value={material.id}>
                    {material.title} ({material.subject})
                  </option>
                ))}
              </select>
              {errors.materialId && (
                <p className="mt-1 text-sm text-red-600">{errors.materialId.message}</p>
              )}
            </div>

            {/* Number of Questions */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Settings className="w-4 h-4 inline mr-2" />
                Number of Questions
              </label>
              <input
                {...register('count', { valueAsNumber: true })}
                type="number"
                min="1"
                max="50"
                className="input"
                placeholder="10"
              />
              {errors.count && (
                <p className="mt-1 text-sm text-red-600">{errors.count.message}</p>
              )}
              <p className="mt-1 text-xs text-gray-500">Choose between 1-50 questions</p>
            </div>

            {/* Difficulty Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Difficulty Level
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-primary-300 transition-colors has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                  <input
                    {...register('difficulty')}
                    type="radio"
                    value="easy"
                    className="mr-3"
                  />
                  <div>
                    <div className="font-medium text-gray-900">Easy</div>
                    <div className="text-xs text-gray-500">Basic concepts</div>
                  </div>
                </label>

                <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-primary-300 transition-colors has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                  <input
                    {...register('difficulty')}
                    type="radio"
                    value="medium"
                    className="mr-3"
                  />
                  <div>
                    <div className="font-medium text-gray-900">Medium</div>
                    <div className="text-xs text-gray-500">Moderate challenge</div>
                  </div>
                </label>

                <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-primary-300 transition-colors has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                  <input
                    {...register('difficulty')}
                    type="radio"
                    value="hard"
                    className="mr-3"
                  />
                  <div>
                    <div className="font-medium text-gray-900">Hard</div>
                    <div className="text-xs text-gray-500">Advanced topics</div>
                  </div>
                </label>

                <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-primary-300 transition-colors has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                  <input
                    {...register('difficulty')}
                    type="radio"
                    value="bloom-remember"
                    className="mr-3"
                  />
                  <div>
                    <div className="font-medium text-gray-900">Bloom: Remember</div>
                    <div className="text-xs text-gray-500">Recall facts</div>
                  </div>
                </label>

                <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-primary-300 transition-colors has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                  <input
                    {...register('difficulty')}
                    type="radio"
                    value="bloom-apply"
                    className="mr-3"
                  />
                  <div>
                    <div className="font-medium text-gray-900">Bloom: Apply</div>
                    <div className="text-xs text-gray-500">Use knowledge</div>
                  </div>
                </label>

                <label className="flex items-center p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-primary-300 transition-colors has-[:checked]:border-primary-500 has-[:checked]:bg-primary-50">
                  <input
                    {...register('difficulty')}
                    type="radio"
                    value="bloom-analyze"
                    className="mr-3"
                  />
                  <div>
                    <div className="font-medium text-gray-900">Bloom: Analyze</div>
                    <div className="text-xs text-gray-500">Critical thinking</div>
                  </div>
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={generating}
              className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {generating ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Generating Quiz...
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  Generate Quiz
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Info Box */}
      <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-primary-900">
            <p className="font-medium mb-2">How it works:</p>
            <ul className="list-disc list-inside space-y-1 text-primary-800">
              <li>AI analyzes your study material content</li>
              <li>Generates unique MCQ questions based on difficulty</li>
              <li>Provides detailed explanations for each answer</li>
              <li>Earn XP and track your progress</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
