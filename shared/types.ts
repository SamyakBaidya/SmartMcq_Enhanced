// Shared TypeScript types for SmartMCQ

export interface User {
  id: string;
  name: string;
  email: string;
  xp: number;
  level: number;
  streakDays: number;
  createdAt: string;
  updatedAt: string;
}

export interface StudyMaterial {
  id: string;
  userId: string;
  title: string;
  subject: string;
  content: string;
  sourceType: 'manual' | 'file' | 'ocr';
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface MCQOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface MCQQuestion {
  id: string;
  prompt: string;
  options: MCQOption[];
  explanation: string;
  subject: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'bloom-remember' | 'bloom-apply' | 'bloom-analyze';
}

export interface QuizSession {
  id: string;
  userId: string;
  materialId?: string;
  title: string;
  subject: string;
  questions: MCQQuestion[];
  userAnswers: Record<string, string>; // questionId -> selectedOptionId
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  difficulty: string;
  durationSeconds?: number;
  completedAt: string;
  createdAt: string;
}

export interface DataPoint {
  x: number;
  y: number;
}

export interface DataSeries {
  seriesId: string;
  label: string;
  color?: string;
  points: DataPoint[];
}

export interface GraphProblem {
  id: string;
  userId: string;
  title: string;
  description?: string;
  dataSeries: DataSeries[];
  solutionExplanation?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DcPerk {
  id: string;
  title: string;
  type: 'event' | 'freebie' | 'discount' | 'party';
  location?: string;
  description: string;
  dateStart?: string;
  dateEnd?: string;
  tags: string[];
  linkUrl?: string;
  imageUrl?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LessonResource {
  label: string;
  url: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  summary?: string;
  content: string;
  resources: LessonResource[];
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Course {
  id: string;
  subject: string;
  title: string;
  level: 'intro' | 'intermediate' | 'advanced';
  description: string;
  lessons?: Lesson[];
  createdAt: string;
  updatedAt: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  category: 'bug' | 'feature' | 'question';
  title: string;
  description: string;
  status: 'open' | 'in_progress' | 'closed';
  createdAt: string;
  updatedAt: string;
}

export interface EmergencyContact {
  id: string;
  userId: string;
  phoneNumber: string;
  label: string;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AiChatMessage {
  id: string;
  userId: string;
  role: 'user' | 'assistant';
  text: string;
  imageUrl?: string;
  sessionId?: string;
  createdAt: string;
}

// API Request/Response types

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface GenerateQuizRequest {
  materialId: string;
  count: number;
  difficulty: string;
  bloomLevel?: string;
}

export interface SubmitQuizRequest {
  questions: MCQQuestion[];
  userAnswers: Record<string, string>;
  materialId?: string;
  title: string;
  subject: string;
  durationSeconds?: number;
}

export interface ChatRequest {
  message: string;
  imageUrl?: string;
  sessionId?: string;
}

export interface ChatResponse {
  message: string;
  messageId: string;
}

export interface CodeExplainRequest {
  code: string;
  language: string;
}

export interface CodeExplainResponse {
  explanation: string;
  stepByStep: string[];
  improvements: string[];
}

export interface GraphQuestionRequest {
  question: string;
  dataSeries: DataSeries[];
}

export interface GraphQuestionResponse {
  answer: string;
  explanation: string;
}

export interface EmergencyNotifyRequest {
  contactId: string;
  message?: string;
}

export interface FileConversionRequest {
  operation: 'pdf-to-text' | 'text-to-pdf' | 'compress-pdf';
}

export interface AnalyticsStats {
  averageScore: number;
  averageScoreBySubject: Record<string, number>;
  totalQuizzes: number;
  xpOverTime: Array<{ date: string; xp: number }>;
  recentScores: Array<{ date: string; score: number; subject: string }>;
  strongestSubject: string;
  mostImprovedSubject: string;
}
