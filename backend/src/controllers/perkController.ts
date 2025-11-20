import { Response } from 'express';
import prisma from '../db/client';
import { AuthRequest } from '../middleware/auth';

export async function getPerks(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { type, upcoming } = req.query;

    const where: any = { isActive: true };

    if (type && typeof type === 'string') {
      where.type = type;
    }

    if (upcoming === 'true') {
      where.dateStart = {
        gte: new Date(),
      };
    }

    const perks = await prisma.dcPerk.findMany({
      where,
      orderBy: { dateStart: 'asc' },
    });

    res.json(perks.map(p => ({
      id: p.id,
      title: p.title,
      type: p.type,
      location: p.location,
      description: p.description,
      dateStart: p.dateStart?.toISOString(),
      dateEnd: p.dateEnd?.toISOString(),
      tags: p.tags,
      linkUrl: p.linkUrl,
      imageUrl: p.imageUrl,
      isActive: p.isActive,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    })));
  } catch (error) {
    console.error('Get perks error:', error);
    res.status(500).json({ error: 'Failed to get DC perks' });
  }
}

export async function getPerk(req: AuthRequest, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const perk = await prisma.dcPerk.findUnique({
      where: { id },
    });

    if (!perk) {
      res.status(404).json({ error: 'Perk not found' });
      return;
    }

    res.json({
      id: perk.id,
      title: perk.title,
      type: perk.type,
      location: perk.location,
      description: perk.description,
      dateStart: perk.dateStart?.toISOString(),
      dateEnd: perk.dateEnd?.toISOString(),
      tags: perk.tags,
      linkUrl: perk.linkUrl,
      imageUrl: perk.imageUrl,
      isActive: perk.isActive,
      createdAt: perk.createdAt.toISOString(),
      updatedAt: perk.updatedAt.toISOString(),
    });
  } catch (error) {
    console.error('Get perk error:', error);
    res.status(500).json({ error: 'Failed to get perk' });
  }
}
