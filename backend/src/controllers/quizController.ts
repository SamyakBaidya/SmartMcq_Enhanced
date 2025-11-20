import { Response } from 'express';
import { z } from 'zod';
import prisma from '../db/client';
import { AuthRequest } from '../middleware/auth';
import { generateMCQs } from '../services/aiService';
import { calculateXPFromScore, updateXP, updateStreak, calculateLevel } from '../services/xpService';
import { MCQQuestion } from '../../../shared/types';

const generateQuizSchema = z.object({
  materialId: z.string().uuid('Invalid material ID'),
  count: z.number().int().min(3).max(20),
  difficulty: z.enum(['easy', 'medium', 'hard', 'bloom-remember', 'bloom-apply', 'bloom-analyze']).default('medium'),
  bloomLevel: z.string().optional(),
});

const submitQuizSchema = z.object({
  questions: z.array(z.any()),
  userAnswers: z.record(z.string()),
  materialId: z.string().uuid().optional(),
  title: z.string().min(1),
  subject: z.string().min(1),
  durationSeconds: z.number().int().optional(),
});

export async function generateQuiz(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const validated = generateQuizSchema.parse(req.body);

    // Get study material
    const material = await prisma.studyMaterial.findFirst({
      where: {
        id: validated.materialId,
        userId: req.userId,
      },
    });

    if (!material) {
      res.status(404).json({ error: 'Study material not found' });
      return;
    }

    // Generate questions using AI service
    const questions = await generateMCQs(
      material.content,
      validated.count,
      validated.difficulty,
      material.subject
    );

    res.json({ questions });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Generate quiz error:', error);
    res.status(500).json({ error: 'Failed to generate quiz' });
  }
}

export async function submitQuiz(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const validated = submitQuizSchema.parse(req.body);
    const questions = validated.questions as MCQQuestion[];
    const userAnswers = validated.userAnswers;

    // Calculate score
    let correctAnswers = 0;
    const totalQuestions = questions.length;

    for (const question of questions) {
      const userAnswerId = userAnswers[question.id];
      const correctOption = question.options.find(opt => opt.isCorrect);

      if (correctOption && userAnswerId === correctOption.id) {
        correctAnswers++;
      }
    }

    const score = (correctAnswers / totalQuestions) * 100;

    // Calculate XP and level
    const xpGained = calculateXPFromScore(score);
    const currentUser = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { xp: true, streakDays: true, lastActivity: true },
    });

    if (!currentUser) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const xpUpdate = updateXP(currentUser.xp, xpGained);
    const streakChange = updateStreak(currentUser.lastActivity);

    let newStreakDays = currentUser.streakDays;
    if (streakChange === 1) {
      newStreakDays += 1;
    } else if (streakChange === -1) {
      newStreakDays = 1;
    }

    // Create quiz session
    const quizSession = await prisma.quizSession.create({
      data: {
        userId: req.userId,
        materialId: validated.materialId,
        title: validated.title,
        subject: validated.subject,
        questions: questions as any,
        userAnswers: userAnswers as any,
        score,
        totalQuestions,
        correctAnswers,
        difficulty: questions[0]?.difficulty || 'medium',
        durationSeconds: validated.durationSeconds,
      },
    });

    // Update user XP, level, and streak
    await prisma.user.update({
      where: { id: req.userId },
      data: {
        xp: xpUpdate.newXp,
        level: xpUpdate.newLevel,
        streakDays: newStreakDays,
        lastActivity: new Date(),
      },
    });

    res.json({
      session: {
        id: quizSession.id,
        score,
        correctAnswers,
        totalQuestions,
        xpGained,
        newXp: xpUpdate.newXp,
        newLevel: xpUpdate.newLevel,
        leveledUp: xpUpdate.leveledUp,
        streakDays: newStreakDays,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Submit quiz error:', error);
    res.status(500).json({ error: 'Failed to submit quiz' });
  }
}

export async function getQuizSessions(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const sessions = await prisma.quizSession.findMany({
      where: { userId: req.userId },
      orderBy: { completedAt: 'desc' },
      take: 50,
    });

    res.json(sessions.map(s => ({
      id: s.id,
      userId: s.userId,
      materialId: s.materialId,
      title: s.title,
      subject: s.subject,
      questions: s.questions,
      userAnswers: s.userAnswers,
      score: s.score,
      totalQuestions: s.totalQuestions,
      correctAnswers: s.correctAnswers,
      difficulty: s.difficulty,
      durationSeconds: s.durationSeconds,
      completedAt: s.completedAt.toISOString(),
      createdAt: s.createdAt.toISOString(),
    })));
  } catch (error) {
    console.error('Get quiz sessions error:', error);
    res.status(500).json({ error: 'Failed to get quiz sessions' });
  }
}

export async function getQuizSession(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    const session = await prisma.quizSession.findFirst({
      where: {
        id,
        userId: req.userId,
      },
    });

    if (!session) {
      res.status(404).json({ error: 'Quiz session not found' });
      return;
    }

    res.json({
      id: session.id,
      userId: session.userId,
      materialId: session.materialId,
      title: session.title,
      subject: session.subject,
      questions: session.questions,
      userAnswers: session.userAnswers,
      score: session.score,
      totalQuestions: session.totalQuestions,
      correctAnswers: session.correctAnswers,
      difficulty: session.difficulty,
      durationSeconds: session.durationSeconds,
      completedAt: session.completedAt.toISOString(),
      createdAt: session.createdAt.toISOString(),
    });
  } catch (error) {
    console.error('Get quiz session error:', error);
    res.status(500).json({ error: 'Failed to get quiz session' });
  }
}
