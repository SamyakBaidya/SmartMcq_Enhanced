import { Response } from 'express';
import { z } from 'zod';
import path from 'path';
import prisma from '../db/client';
import { AuthRequest } from '../middleware/auth';
import { generateChatResponse, explainCode, analyzeImage } from '../services/aiService';
import { cleanupFile } from '../services/fileService';

const chatSchema = z.object({
  message: z.string().min(1, 'Message is required'),
  sessionId: z.string().optional().default('default'),
});

const codeExplainSchema = z.object({
  code: z.string().min(1, 'Code is required'),
  language: z.string().min(1, 'Language is required'),
});

export async function sendMessage(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const validated = chatSchema.parse(req.body);
    const imageFile = req.file;

    let imageUrl: string | undefined;
    let hasImage = false;

    // Handle image upload
    if (imageFile) {
      imageUrl = `/uploads/${imageFile.filename}`;
      hasImage = true;

      // Optionally analyze image with AI
      try {
        const imageAnalysis = await analyzeImage(imageFile.path);
        // Append image analysis to message context
        validated.message += `\n\n[Image Analysis: ${imageAnalysis}]`;
      } catch (error) {
        console.error('Image analysis error:', error);
      }
    }

    // Save user message
    const userMessage = await prisma.aiChatMessage.create({
      data: {
        userId: req.userId,
        role: 'user',
        text: validated.message,
        imageUrl,
        sessionId: validated.sessionId,
      },
    });

    // Generate AI response
    const aiResponseText = await generateChatResponse(validated.message, hasImage);

    // Save AI response
    const aiMessage = await prisma.aiChatMessage.create({
      data: {
        userId: req.userId,
        role: 'assistant',
        text: aiResponseText,
        sessionId: validated.sessionId,
      },
    });

    res.json({
      message: aiResponseText,
      messageId: aiMessage.id,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Send message error:', error);
    res.status(500).json({ error: 'Failed to send message' });
  }
}

export async function getChatHistory(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { sessionId = 'default' } = req.query;

    const messages = await prisma.aiChatMessage.findMany({
      where: {
        userId: req.userId,
        sessionId: sessionId as string,
      },
      orderBy: { createdAt: 'asc' },
      take: 100,
    });

    res.json(messages.map(m => ({
      id: m.id,
      userId: m.userId,
      role: m.role,
      text: m.text,
      imageUrl: m.imageUrl,
      sessionId: m.sessionId,
      createdAt: m.createdAt.toISOString(),
    })));
  } catch (error) {
    console.error('Get chat history error:', error);
    res.status(500).json({ error: 'Failed to get chat history' });
  }
}

export async function clearChatHistory(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { sessionId = 'default' } = req.query;

    await prisma.aiChatMessage.deleteMany({
      where: {
        userId: req.userId,
        sessionId: sessionId as string,
      },
    });

    res.json({ message: 'Chat history cleared' });
  } catch (error) {
    console.error('Clear chat history error:', error);
    res.status(500).json({ error: 'Failed to clear chat history' });
  }
}

export async function explainCodeHandler(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const validated = codeExplainSchema.parse(req.body);

    const explanation = await explainCode(validated.code, validated.language);

    res.json(explanation);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Explain code error:', error);
    res.status(500).json({ error: 'Failed to explain code' });
  }
}
