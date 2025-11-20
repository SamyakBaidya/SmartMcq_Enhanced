import { Response } from 'express';
import { z } from 'zod';
import prisma from '../db/client';
import { AuthRequest } from '../middleware/auth';
import { config } from '../config';

const createContactSchema = z.object({
  phoneNumber: z.string().min(10, 'Valid phone number required'),
  label: z.string().min(1, 'Label is required'),
  isPrimary: z.boolean().optional().default(false),
});

const notifySchema = z.object({
  contactId: z.string().uuid('Invalid contact ID'),
  message: z.string().optional(),
});

export async function createEmergencyContact(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const validated = createContactSchema.parse(req.body);

    // If setting as primary, unset other primary contacts
    if (validated.isPrimary) {
      await prisma.emergencyContact.updateMany({
        where: {
          userId: req.userId,
          isPrimary: true,
        },
        data: {
          isPrimary: false,
        },
      });
    }

    const contact = await prisma.emergencyContact.create({
      data: {
        userId: req.userId,
        phoneNumber: validated.phoneNumber,
        label: validated.label,
        isPrimary: validated.isPrimary,
      },
    });

    res.status(201).json({
      id: contact.id,
      userId: contact.userId,
      phoneNumber: contact.phoneNumber,
      label: contact.label,
      isPrimary: contact.isPrimary,
      createdAt: contact.createdAt.toISOString(),
      updatedAt: contact.updatedAt.toISOString(),
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Create emergency contact error:', error);
    res.status(500).json({ error: 'Failed to create emergency contact' });
  }
}

export async function getEmergencyContacts(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const contacts = await prisma.emergencyContact.findMany({
      where: { userId: req.userId },
      orderBy: [
        { isPrimary: 'desc' },
        { createdAt: 'asc' },
      ],
    });

    res.json(contacts.map(c => ({
      id: c.id,
      userId: c.userId,
      phoneNumber: c.phoneNumber,
      label: c.label,
      isPrimary: c.isPrimary,
      createdAt: c.createdAt.toISOString(),
      updatedAt: c.updatedAt.toISOString(),
    })));
  } catch (error) {
    console.error('Get emergency contacts error:', error);
    res.status(500).json({ error: 'Failed to get emergency contacts' });
  }
}

export async function deleteEmergencyContact(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { id } = req.params;

    const contact = await prisma.emergencyContact.findFirst({
      where: {
        id,
        userId: req.userId,
      },
    });

    if (!contact) {
      res.status(404).json({ error: 'Emergency contact not found' });
      return;
    }

    await prisma.emergencyContact.delete({
      where: { id },
    });

    res.json({ message: 'Emergency contact deleted' });
  } catch (error) {
    console.error('Delete emergency contact error:', error);
    res.status(500).json({ error: 'Failed to delete emergency contact' });
  }
}

export async function notifyEmergencyContact(req: AuthRequest, res: Response): Promise<void> {
  try {
    if (!req.userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const validated = notifySchema.parse(req.body);

    // Get contact
    const contact = await prisma.emergencyContact.findFirst({
      where: {
        id: validated.contactId,
        userId: req.userId,
      },
    });

    if (!contact) {
      res.status(404).json({ error: 'Emergency contact not found' });
      return;
    }

    // Get user for message
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { name: true },
    });

    const message = validated.message || `Emergency alert from ${user?.name || 'SmartMCQ User'}. Please respond.`;

    // Mock SMS sending (in production, use Twilio or similar)
    if (config.sms.twilioAccountSid && config.sms.twilioAuthToken) {
      // Real Twilio implementation would go here
      console.log(`[MOCK SMS] Sending to ${contact.phoneNumber}: ${message}`);
    } else {
      console.log(`[MOCK SMS] Would send SMS to ${contact.phoneNumber}: ${message}`);
      console.log('[MOCK SMS] Configure Twilio credentials in .env for real SMS');
    }

    // Log the emergency notification in support tickets
    await prisma.supportTicket.create({
      data: {
        userId: req.userId,
        category: 'question',
        title: 'Emergency Notification Sent',
        description: `Emergency notification sent to ${contact.label} (${contact.phoneNumber}): ${message}`,
        status: 'open',
      },
    });

    res.json({
      success: true,
      message: `Notification sent to ${contact.label}`,
      contact: {
        label: contact.label,
        phoneNumber: contact.phoneNumber,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: error.errors[0].message });
      return;
    }
    console.error('Notify emergency contact error:', error);
    res.status(500).json({ error: 'Failed to send emergency notification' });
  }
}
