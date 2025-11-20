import { Response } from 'express';
import { z } from 'zod';
import path from 'path';
import prisma from '../db/client';
import { AuthRequest } from '../middleware/auth';
import { parsePDF, parseTextFile, performOCR, textToPDF, compressPDF, cleanupFile } from '../services/fileService';
import { config } from '../config';

const createMaterialSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  subject: z.string().min(1, 'Subject is required'),
  content: z.string().min(1, 'Content is required'),
  tags: z.array(z.string()).optional().default([]),
});

export async function createMaterial(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const validated = createMaterialSchema.parse(req.body);

    const material = await prisma.studyMaterial.create({
      data: {
        userId: req.userId,
        title: validated.title,
        subject: validated.subject,
        content: validated.content,
        tags: validated.tags,
        sourceType: 'manual',
      },
    });

    res.status(201).json({
      id: material.id,
      userId: material.userId,
      title: material.title,
      subject: material.subject,
      content: material.content,
      sourceType: material.sourceType,
      tags: material.tags,
      createdAt: material.createdAt.toISOString(),
      updatedAt: material.updatedAt.toISOString(),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Create material error:', error);
    res.status(500).json({ error: 'Failed to create study material' });
  }
}

export async function getMaterials(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const materials = await prisma.studyMaterial.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
    });

    res.json(materials.map(m => ({
      id: m.id,
      userId: m.userId,
      title: m.title,
      subject: m.subject,
      content: m.content,
      sourceType: m.sourceType,
      tags: m.tags,
      createdAt: m.createdAt.toISOString(),
      updatedAt: m.updatedAt.toISOString(),
    })));
  } catch (error) {
    console.error('Get materials error:', error);
    res.status(500).json({ error: 'Failed to get study materials' });
  }
}

export async function getMaterial(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    const material = await prisma.studyMaterial.findFirst({
      where: {
        id,
        userId: req.userId,
      },
    });

    if (!material) {
      res.status(404).json({ error: 'Study material not found' });
      return;
    }

    res.json({
      id: material.id,
      userId: material.userId,
      title: material.title,
      subject: material.subject,
      content: material.content,
      sourceType: material.sourceType,
      tags: material.tags,
      createdAt: material.createdAt.toISOString(),
      updatedAt: material.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error('Get material error:', error);
    res.status(500).json({ error: 'Failed to get study material' });
  }
}

export async function deleteMaterial(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    const material = await prisma.studyMaterial.findFirst({
      where: {
        id,
        userId: req.userId,
      },
    });

    if (!material) {
      res.status(404).json({ error: 'Study material not found' });
      return;
    }

    await prisma.studyMaterial.delete({
      where: { id },
    });

    res.json({ message: 'Study material deleted successfully' });
  } catch (error) {
    console.error('Delete material error:', error);
    res.status(500).json({ error: 'Failed to delete study material' });
  }
}

export async function uploadFile(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const { title, subject } = req.body;

    if (!title || !subject) {
      res.status(400).json({ error: 'Title and subject are required' });
      return;
    }

    const filePath = req.file.path;
    const fileExt = path.extname(req.file.originalname).toLowerCase();

    let parsedContent: { text: string; sourceType: string };

    try {
      if (fileExt === '.pdf') {
        const result = await parsePDF(filePath);
        parsedContent = { text: result.text, sourceType: 'file' };
      } else if (fileExt === '.txt') {
        const result = await parseTextFile(filePath);
        parsedContent = { text: result.text, sourceType: 'file' };
      } else if (['.jpg', '.jpeg', '.png'].includes(fileExt)) {
        const result = await performOCR(filePath);
        parsedContent = { text: result.text, sourceType: 'ocr' };
      } else {
        res.status(400).json({ error: 'Unsupported file type. Please upload PDF, TXT, JPG, or PNG files.' });
        return;
      }

      const material = await prisma.studyMaterial.create({
        data: {
          userId: req.userId,
          title,
          subject,
          content: parsedContent.text,
          sourceType: parsedContent.sourceType,
          tags: [],
        },
      });

      res.status(201).json({
        id: material.id,
        userId: material.userId,
        title: material.title,
        subject: material.subject,
        content: material.content,
        sourceType: material.sourceType,
        tags: material.tags,
        createdAt: material.createdAt.toISOString(),
        updatedAt: material.updatedAt.toISOString(),
      });
    } finally {
      // Cleanup uploaded file
      await cleanupFile(filePath);
    }
  } catch (error) {
    console.error('Upload file error:', error);
    res.status(500).json({ error: 'Failed to process uploaded file' });
  }
}

export async function convertPdfToText(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const filePath = req.file.path;

    try {
      const result = await parsePDF(filePath);
      res.setHeader('Content-Type', 'text/plain');
      res.setHeader('Content-Disposition', `attachment; filename="${path.parse(req.file.originalname).name}.txt"`);
      res.send(result.text);
    } finally {
      await cleanupFile(filePath);
    }
  } catch (error) {
    console.error('Convert PDF to text error:', error);
    res.status(500).json({ error: 'Failed to convert PDF to text' });
  }
}

export async function convertTextToPdf(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { text } = req.body;

    if (!text) {
      res.status(400).json({ error: 'Text content is required' });
      return;
    }

    const outputPath = path.join(config.upload.tempDir, `converted-${Date.now()}.pdf`);

    try {
      await textToPDF(text, outputPath);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="converted.pdf"`);
      res.sendFile(outputPath, async (err) => {
        if (err) {
          console.error('Error sending file:', err);
        }
        await cleanupFile(outputPath);
      });
    } catch (error) {
      await cleanupFile(outputPath);
      throw error;
    }
  } catch (error) {
    console.error('Convert text to PDF error:', error);
    res.status(500).json({ error: 'Failed to convert text to PDF' });
  }
}

export async function compressPdfFile(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const inputPath = req.file.path;
    const outputPath = path.join(config.upload.tempDir, `compressed-${Date.now()}.pdf`);

    try {
      await compressPDF(inputPath, outputPath);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="compressed-${req.file.originalname}"`);
      res.sendFile(outputPath, async (err) => {
        if (err) {
          console.error('Error sending file:', err);
        }
        await cleanupFile(inputPath);
        await cleanupFile(outputPath);
      });
    } catch (error) {
      await cleanupFile(inputPath);
      await cleanupFile(outputPath);
      throw error;
    }
  } catch (error) {
    console.error('Compress PDF error:', error);
    res.status(500).json({ error: 'Failed to compress PDF' });
  }
}
