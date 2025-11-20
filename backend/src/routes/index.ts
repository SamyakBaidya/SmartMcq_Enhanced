import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { upload } from '../middleware/upload';

// Controllers
import * as authController from '../controllers/authController';
import * as materialController from '../controllers/materialController';
import * as quizController from '../controllers/quizController';
import * as analyticsController from '../controllers/analyticsController';
import * as graphController from '../controllers/graphController';
import * as perkController from '../controllers/perkController';
import * as courseController from '../controllers/courseController';
import * as aiChatController from '../controllers/aiChatController';
import * as emergencyController from '../controllers/emergencyController';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Auth routes
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.get('/auth/profile', authMiddleware, authController.getProfile);
router.put('/auth/profile', authMiddleware, authController.updateProfile);

// Study material routes
router.post('/materials', authMiddleware, materialController.createMaterial);
router.get('/materials', authMiddleware, materialController.getMaterials);
router.get('/materials/:id', authMiddleware, materialController.getMaterial);
router.delete('/materials/:id', authMiddleware, materialController.deleteMaterial);
router.post('/materials/upload', authMiddleware, upload.single('file'), materialController.uploadFile);

// File conversion routes
router.post('/files/pdf-to-text', authMiddleware, upload.single('file'), materialController.convertPdfToText);
router.post('/files/text-to-pdf', authMiddleware, materialController.convertTextToPdf);
router.post('/files/compress-pdf', authMiddleware, upload.single('file'), materialController.compressPdfFile);

// Quiz routes
router.post('/quiz/generate', authMiddleware, quizController.generateQuiz);
router.post('/quiz/submit', authMiddleware, quizController.submitQuiz);
router.get('/quiz/sessions', authMiddleware, quizController.getQuizSessions);
router.get('/quiz/sessions/:id', authMiddleware, quizController.getQuizSession);

// Analytics routes
router.get('/analytics', authMiddleware, analyticsController.getAnalytics);
router.get('/analytics/subjects', authMiddleware, analyticsController.getSubjects);

// Graph routes
router.post('/graphs', authMiddleware, graphController.createGraph);
router.get('/graphs', authMiddleware, graphController.getGraphs);
router.get('/graphs/:id', authMiddleware, graphController.getGraph);
router.delete('/graphs/:id', authMiddleware, graphController.deleteGraph);
router.post('/graphs/question', graphController.answerQuestion);

// DC Perks routes
router.get('/perks', perkController.getPerks);
router.get('/perks/:id', perkController.getPerk);

// Course routes
router.get('/courses', courseController.getCourses);
router.get('/courses/:id', courseController.getCourse);
router.get('/lessons/:id', courseController.getLesson);
router.post('/lessons/:lessonId/complete', authMiddleware, courseController.markLessonComplete);
router.get('/courses/:courseId/progress', authMiddleware, courseController.getCourseProgress);

// AI Chat routes
router.post('/chat', authMiddleware, upload.single('image'), aiChatController.sendMessage);
router.get('/chat/history', authMiddleware, aiChatController.getChatHistory);
router.delete('/chat/history', authMiddleware, aiChatController.clearChatHistory);
router.post('/chat/explain-code', authMiddleware, aiChatController.explainCodeHandler);

// Emergency routes
router.post('/emergency/contacts', authMiddleware, emergencyController.createEmergencyContact);
router.get('/emergency/contacts', authMiddleware, emergencyController.getEmergencyContacts);
router.delete('/emergency/contacts/:id', authMiddleware, emergencyController.deleteEmergencyContact);
router.post('/emergency/notify', authMiddleware, emergencyController.notifyEmergencyContact);

export default router;
