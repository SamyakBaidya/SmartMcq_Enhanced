import axios, { AxiosError, AxiosInstance } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('smartmcq_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('smartmcq_token');
          localStorage.removeItem('smartmcq_user');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth
  async register(data: { name: string; email: string; password: string }) {
    const response = await this.client.post('/auth/register', data);
    return response.data;
  }

  async login(data: { email: string; password: string }) {
    const response = await this.client.post('/auth/login', data);
    return response.data;
  }

  async getProfile() {
    const response = await this.client.get('/auth/profile');
    return response.data;
  }

  async updateProfile(data: { name?: string; email?: string }) {
    const response = await this.client.put('/auth/profile', data);
    return response.data;
  }

  // Study Materials
  async createMaterial(data: { title: string; subject: string; content: string; tags?: string[] }) {
    const response = await this.client.post('/materials', data);
    return response.data;
  }

  async getMaterials() {
    const response = await this.client.get('/materials');
    return response.data;
  }

  async getMaterial(id: string) {
    const response = await this.client.get(`/materials/${id}`);
    return response.data;
  }

  async deleteMaterial(id: string) {
    const response = await this.client.delete(`/materials/${id}`);
    return response.data;
  }

  async uploadFile(formData: FormData) {
    const response = await this.client.post('/materials/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }

  // File Conversions
  async convertPdfToText(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const response = await this.client.post('/files/pdf-to-text', formData, {
      responseType: 'blob',
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }

  async convertTextToPdf(text: string) {
    const response = await this.client.post('/files/text-to-pdf', { text }, {
      responseType: 'blob',
    });
    return response.data;
  }

  async compressPdf(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const response = await this.client.post('/files/compress-pdf', formData, {
      responseType: 'blob',
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }

  // Quiz
  async generateQuiz(data: { materialId: string; count: number; difficulty: string; bloomLevel?: string }) {
    const response = await this.client.post('/quiz/generate', data);
    return response.data;
  }

  async submitQuiz(data: any) {
    const response = await this.client.post('/quiz/submit', data);
    return response.data;
  }

  async getQuizSessions() {
    const response = await this.client.get('/quiz/sessions');
    return response.data;
  }

  async getQuizSession(id: string) {
    const response = await this.client.get(`/quiz/sessions/${id}`);
    return response.data;
  }

  // Analytics
  async getAnalytics(params?: { subject?: string; days?: number }) {
    const response = await this.client.get('/analytics', { params });
    return response.data;
  }

  async getSubjects() {
    const response = await this.client.get('/analytics/subjects');
    return response.data;
  }

  // Graphs
  async createGraph(data: any) {
    const response = await this.client.post('/graphs', data);
    return response.data;
  }

  async getGraphs() {
    const response = await this.client.get('/graphs');
    return response.data;
  }

  async getGraph(id: string) {
    const response = await this.client.get(`/graphs/${id}`);
    return response.data;
  }

  async deleteGraph(id: string) {
    const response = await this.client.delete(`/graphs/${id}`);
    return response.data;
  }

  async answerGraphQuestion(data: { question: string; dataSeries: any[] }) {
    const response = await this.client.post('/graphs/question', data);
    return response.data;
  }

  // DC Perks
  async getPerks(params?: { type?: string; upcoming?: boolean }) {
    const response = await this.client.get('/perks', { params });
    return response.data;
  }

  async getPerk(id: string) {
    const response = await this.client.get(`/perks/${id}`);
    return response.data;
  }

  // Courses
  async getCourses(params?: { subject?: string; level?: string; search?: string }) {
    const response = await this.client.get('/courses', { params });
    return response.data;
  }

  async getCourse(id: string) {
    const response = await this.client.get(`/courses/${id}`);
    return response.data;
  }

  async getLesson(id: string) {
    const response = await this.client.get(`/lessons/${id}`);
    return response.data;
  }

  async markLessonComplete(lessonId: string) {
    const response = await this.client.post(`/lessons/${lessonId}/complete`);
    return response.data;
  }

  async getCourseProgress(courseId: string) {
    const response = await this.client.get(`/courses/${courseId}/progress`);
    return response.data;
  }

  // AI Chat
  async sendMessage(data: { message: string; sessionId?: string }, image?: File) {
    const formData = new FormData();
    formData.append('message', data.message);
    if (data.sessionId) {
      formData.append('sessionId', data.sessionId);
    }
    if (image) {
      formData.append('image', image);
    }
    const response = await this.client.post('/chat', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  }

  async getChatHistory(sessionId?: string) {
    const response = await this.client.get('/chat/history', {
      params: { sessionId },
    });
    return response.data;
  }

  async clearChatHistory(sessionId?: string) {
    const response = await this.client.delete('/chat/history', {
      params: { sessionId },
    });
    return response.data;
  }

  async explainCode(data: { code: string; language: string }) {
    const response = await this.client.post('/chat/explain-code', data);
    return response.data;
  }

  // Emergency
  async createEmergencyContact(data: { phoneNumber: string; label: string; isPrimary?: boolean }) {
    const response = await this.client.post('/emergency/contacts', data);
    return response.data;
  }

  async getEmergencyContacts() {
    const response = await this.client.get('/emergency/contacts');
    return response.data;
  }

  async deleteEmergencyContact(id: string) {
    const response = await this.client.delete(`/emergency/contacts/${id}`);
    return response.data;
  }

  async notifyEmergencyContact(data: { contactId: string; message?: string }) {
    const response = await this.client.post('/emergency/notify', data);
    return response.data;
  }
}

export const api = new ApiClient();
