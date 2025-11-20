import { Response } from 'express';
import { z } from 'zod';
import prisma from '../db/client';
import { AuthRequest } from '../middleware/auth';

export async function getCourses(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { subject, level, search } = req.query;

    const where: any = {};

    if (subject && typeof subject === 'string') {
      where.subject = subject;
    }

    if (level && typeof level === 'string') {
      where.level = level;
    }

    if (search && typeof search === 'string') {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const courses = await prisma.course.findMany({
      where,
      include: {
        lessons: {
          orderBy: { order: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(courses.map(c => ({
      id: c.id,
      subject: c.subject,
      title: c.title,
      level: c.level,
      description: c.description,
      lessons: c.lessons.map(l => ({
        id: l.id,
        courseId: l.courseId,
        title: l.title,
        summary: l.summary,
        content: l.content,
        resources: l.resources,
        order: l.order,
        createdAt: l.createdAt.toISOString(),
        updatedAt: l.updatedAt.toISOString(),
      })),
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    })));
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ error: 'Failed to get courses' });
  }
}

export async function getCourse(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        lessons: {
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!course) {
      res.status(404).json({ error: 'Course not found' });
      return;
    }

    res.json({
      id: course.id,
      subject: course.subject,
      title: course.title,
      level: course.level,
      description: course.description,
      lessons: course.lessons.map(l => ({
        id: l.id,
        courseId: l.courseId,
        title: l.title,
        summary: l.summary,
        content: l.content,
        resources: l.resources,
        order: l.order,
        createdAt: l.createdAt.toISOString(),
        updatedAt: l.updatedAt.toISOString(),
      })),
      createdAt: course.createdAt.toISOString(),
      updatedAt: course.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ error: 'Failed to get course' });
  }
}

export async function getLesson(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const lesson = await prisma.lesson.findUnique({
      where: { id },
    });

    if (!lesson) {
      res.status(404).json({ error: 'Lesson not found' });
      return;
    }

    res.json({
      id: lesson.id,
      courseId: lesson.courseId,
      title: lesson.title,
      summary: lesson.summary,
      content: lesson.content,
      resources: lesson.resources,
      order: lesson.order,
      createdAt: lesson.createdAt.toISOString(),
      updatedAt: lesson.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error('Get lesson error:', error);
    res.status(500).json({ error: 'Failed to get lesson' });
  }
}

export async function markLessonComplete(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { lessonId } = req.params;

    // Get lesson to find course
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { courseId: true },
    });

    if (!lesson) {
      res.status(404).json({ error: 'Lesson not found' });
      return;
    }

    // Get or create course progress
    let courseProgress = await prisma.courseProgress.findUnique({
      where: {
        userId_courseId: {
          userId: req.userId,
          courseId: lesson.courseId,
        },
      },
    });

    if (!courseProgress) {
      courseProgress = await prisma.courseProgress.create({
        data: {
          userId: req.userId,
          courseId: lesson.courseId,
        },
      });
    }

    // Create or update lesson progress
    const lessonProgress = await prisma.lessonProgress.upsert({
      where: {
        courseProgressId_lessonId: {
          courseProgressId: courseProgress.id,
          lessonId,
        },
      },
      update: {
        completed: true,
        completedAt: new Date(),
      },
      create: {
        courseProgressId: courseProgress.id,
        lessonId,
        completed: true,
        completedAt: new Date(),
      },
    });

    res.json({
      message: 'Lesson marked as complete',
      lessonProgress: {
        id: lessonProgress.id,
        lessonId: lessonProgress.lessonId,
        completed: lessonProgress.completed,
        completedAt: lessonProgress.completedAt?.toISOString(),
      },
    });
  } catch (error) {
    console.error('Mark lesson complete error:', error);
    res.status(500).json({ error: 'Failed to mark lesson complete' });
  }
}

export async function getCourseProgress(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { courseId } = req.params;

    const courseProgress = await prisma.courseProgress.findUnique({
      where: {
        userId_courseId: {
          userId: req.userId,
          courseId,
        },
      },
      include: {
        lessonProgress: true,
        course: {
          include: {
            lessons: true,
          },
        },
      },
    });

    if (!courseProgress) {
      res.json({
        completedLessons: [],
        totalLessons: 0,
        progressPercentage: 0,
      });
      return;
    }

    const completedLessons = courseProgress.lessonProgress.filter(lp => lp.completed);
    const totalLessons = courseProgress.course.lessons.length;
    const progressPercentage = totalLessons > 0 ? (completedLessons.length / totalLessons) * 100 : 0;

    res.json({
      completedLessons: completedLessons.map(lp => lp.lessonId),
      totalLessons,
      progressPercentage: Math.round(progressPercentage),
    });
  } catch (error) {
    console.error('Get course progress error:', error);
    res.status(500).json({ error: 'Failed to get course progress' });
  }
}
