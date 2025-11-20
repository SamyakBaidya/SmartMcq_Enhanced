import { Response } from 'express';
import prisma from '../db/client';
import { AuthRequest } from '../middleware/auth';
import { AnalyticsStats } from '../../../shared/types';

export async function getAnalytics(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { subject, days } = req.query;

    // Build query filter
    const where: any = { userId: req.userId };

    if (subject && typeof subject === 'string') {
      where.subject = subject;
    }

    if (days && typeof days === 'string') {
      const daysAgo = parseInt(days, 10);
      if (!isNaN(daysAgo)) {
        const dateThreshold = new Date();
        dateThreshold.setDate(dateThreshold.getDate() - daysAgo);
        where.completedAt = {
          gte: dateThreshold,
        };
      }
    }

    // Get all quiz sessions
    const sessions = await prisma.quizSession.findMany({
      where,
      orderBy: { completedAt: 'desc' },
    });

    if (sessions.length === 0) {
      res.json({
        averageScore: 0,
        averageScoreBySubject: {},
        totalQuizzes: 0,
        xpOverTime: [],
        recentScores: [],
        strongestSubject: 'None',
        mostImprovedSubject: 'None',
      });
      return;
    }

    // Calculate average score
    const totalScore = sessions.reduce((sum, s) => sum + s.score, 0);
    const averageScore = totalScore / sessions.length;

    // Calculate average score by subject
    const scoresBySubject: Record<string, number[]> = {};
    for (const session of sessions) {
      if (!scoresBySubject[session.subject]) {
        scoresBySubject[session.subject] = [];
      }
      scoresBySubject[session.subject].push(session.score);
    }

    const averageScoreBySubject: Record<string, number> = {};
    for (const [subj, scores] of Object.entries(scoresBySubject)) {
      averageScoreBySubject[subj] = scores.reduce((sum, s) => sum + s, 0) / scores.length;
    }

    // Get user for XP tracking
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { xp: true },
    });

    // Calculate XP over time (approximation based on quiz scores)
    const xpOverTime = sessions.slice(0, 20).reverse().map((s, idx) => {
      // Approximate XP accumulation
      const estimatedXP = Math.floor((s.score / 2) * (idx + 1));
      return {
        date: s.completedAt.toISOString().split('T')[0],
        xp: estimatedXP,
      };
    });

    // Recent scores for chart
    const recentScores = sessions.slice(0, 10).reverse().map(s => ({
      date: s.completedAt.toISOString().split('T')[0],
      score: s.score,
      subject: s.subject,
    }));

    // Find strongest subject (highest average)
    let strongestSubject = 'None';
    let highestAvg = 0;
    for (const [subj, avg] of Object.entries(averageScoreBySubject)) {
      if (avg > highestAvg) {
        highestAvg = avg;
        strongestSubject = subj;
      }
    }

    // Find most improved subject (simple heuristic: compare first half vs second half)
    let mostImprovedSubject = 'None';
    let maxImprovement = 0;

    for (const [subj, scores] of Object.entries(scoresBySubject)) {
      if (scores.length >= 4) {
        const halfPoint = Math.floor(scores.length / 2);
        const firstHalf = scores.slice(0, halfPoint);
        const secondHalf = scores.slice(halfPoint);

        const firstAvg = firstHalf.reduce((sum, s) => sum + s, 0) / firstHalf.length;
        const secondAvg = secondHalf.reduce((sum, s) => sum + s, 0) / secondHalf.length;
        const improvement = secondAvg - firstAvg;

        if (improvement > maxImprovement) {
          maxImprovement = improvement;
          mostImprovedSubject = subj;
        }
      }
    }

    const analytics: AnalyticsStats = {
      averageScore: Math.round(averageScore * 100) / 100,
      averageScoreBySubject,
      totalQuizzes: sessions.length,
      xpOverTime,
      recentScores,
      strongestSubject,
      mostImprovedSubject: maxImprovement > 0 ? mostImprovedSubject : 'None',
    };

    res.json(analytics);
  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({ error: 'Failed to get analytics' });
  }
}

export async function getSubjects(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    // Get unique subjects from both study materials and quiz sessions
    const materialSubjects = await prisma.studyMaterial.findMany({
      where: { userId: req.userId },
      select: { subject: true },
      distinct: ['subject'],
    });

    const quizSubjects = await prisma.quizSession.findMany({
      where: { userId: req.userId },
      select: { subject: true },
      distinct: ['subject'],
    });

    const subjectsSet = new Set<string>();
    materialSubjects.forEach(m => subjectsSet.add(m.subject));
    quizSubjects.forEach(q => subjectsSet.add(q.subject));

    res.json({ subjects: Array.from(subjectsSet).sort() });
  } catch (error) {
    console.error('Get subjects error:', error);
    res.status(500).json({ error: 'Failed to get subjects' });
  }
}
