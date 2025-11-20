import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import MaterialsPage from './pages/MaterialsPage';
import QuizGeneratorPage from './pages/QuizGeneratorPage';
import QuizTakePage from './pages/QuizTakePage';
import QuizResultsPage from './pages/QuizResultsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import GraphLabPage from './pages/GraphLabPage';
import DCPerksPage from './pages/DCPerksPage';
import LearnHubPage from './pages/LearnHubPage';
import CoursePage from './pages/CoursePage';
import LessonPage from './pages/LessonPage';
import AIChatPage from './pages/AIChatPage';
import CodeExplainerPage from './pages/CodeExplainerPage';
import EmergencyPage from './pages/EmergencyPage';
import HelpCenterPage from './pages/HelpCenterPage';
import ProfilePage from './pages/ProfilePage';

// Layout
import AppLayout from './components/layout/AppLayout';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/materials" element={<MaterialsPage />} />
                <Route path="/quiz" element={<QuizGeneratorPage />} />
                <Route path="/quiz/take" element={<QuizTakePage />} />
                <Route path="/quiz/results/:id" element={<QuizResultsPage />} />
                <Route path="/analytics" element={<AnalyticsPage />} />
                <Route path="/graph-lab" element={<GraphLabPage />} />
                <Route path="/dc-perks" element={<DCPerksPage />} />
                <Route path="/learn-hub" element={<LearnHubPage />} />
                <Route path="/courses/:id" element={<CoursePage />} />
                <Route path="/lessons/:id" element={<LessonPage />} />
                <Route path="/ai-chat" element={<AIChatPage />} />
                <Route path="/code-explainer" element={<CodeExplainerPage />} />
                <Route path="/emergency" element={<EmergencyPage />} />
                <Route path="/help" element={<HelpCenterPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Routes>
            </AppLayout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
