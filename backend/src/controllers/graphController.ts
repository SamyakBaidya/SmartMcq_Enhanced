import { Response } from 'express';
import { z } from 'zod';
import prisma from '../db/client';
import { AuthRequest } from '../middleware/auth';
import { answerGraphQuestion } from '../services/graphService';
import { DataSeries } from '../../../shared/types';

const createGraphSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  dataSeries: z.array(z.any()),
  solutionExplanation: z.string().optional(),
});

const graphQuestionSchema = z.object({
  question: z.string().min(1, 'Question is required'),
  dataSeries: z.array(z.any()),
});

export async function createGraph(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const validated = createGraphSchema.parse(req.body);

    const graph = await prisma.graphProblem.create({
      data: {
        userId: req.userId,
        title: validated.title,
        description: validated.description,
        dataSeries: validated.dataSeries as any,
        solutionExplanation: validated.solutionExplanation,
      },
    });

    res.status(201).json({
      id: graph.id,
      userId: graph.userId,
      title: graph.title,
      description: graph.description,
      dataSeries: graph.dataSeries,
      solutionExplanation: graph.solutionExplanation,
      createdAt: graph.createdAt.toISOString(),
      updatedAt: graph.updatedAt.toISOString(),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Create graph error:', error);
    res.status(500).json({ error: 'Failed to create graph' });
  }
}

export async function getGraphs(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const graphs = await prisma.graphProblem.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
    });

    res.json(graphs.map(g => ({
      id: g.id,
      userId: g.userId,
      title: g.title,
      description: g.description,
      dataSeries: g.dataSeries,
      solutionExplanation: g.solutionExplanation,
      createdAt: g.createdAt.toISOString(),
      updatedAt: g.updatedAt.toISOString(),
    })));
  } catch (error) {
    console.error('Get graphs error:', error);
    res.status(500).json({ error: 'Failed to get graphs' });
  }
}

export async function getGraph(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    const graph = await prisma.graphProblem.findFirst({
      where: {
        id,
        userId: req.userId,
      },
    });

    if (!graph) {
      res.status(404).json({ error: 'Graph not found' });
      return;
    }

    res.json({
      id: graph.id,
      userId: graph.userId,
      title: graph.title,
      description: graph.description,
      dataSeries: graph.dataSeries,
      solutionExplanation: graph.solutionExplanation,
      createdAt: graph.createdAt.toISOString(),
      updatedAt: graph.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error('Get graph error:', error);
    res.status(500).json({ error: 'Failed to get graph' });
  }
}

export async function deleteGraph(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    const graph = await prisma.graphProblem.findFirst({
      where: {
        id,
        userId: req.userId,
      },
    });

    if (!graph) {
      res.status(404).json({ error: 'Graph not found' });
      return;
    }

    await prisma.graphProblem.delete({
      where: { id },
    });

    res.json({ message: 'Graph deleted successfully' });
  } catch (error) {
    console.error('Delete graph error:', error);
    res.status(500).json({ error: 'Failed to delete graph' });
  }
}

export async function answerQuestion(req: AuthRequest, res: Response): Promise<void> {
  try {
    const validated = graphQuestionSchema.parse(req.body);
    const dataSeries = validated.dataSeries as DataSeries[];

    const result = answerGraphQuestion(validated.question, dataSeries);

    res.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Answer graph question error:', error);
    res.status(500).json({ error: 'Failed to answer graph question' });
  }
}
