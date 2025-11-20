import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  BarChart3,
  LineChart,
  Gift,
  GraduationCap,
  MessageSquare,
  HelpCircle,
  Code,
  AlertCircle,
} from 'lucide-react';
import { clsx } from 'clsx';

interface NavItem {
  name: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Quiz Generator', path: '/quiz', icon: BookOpen },
  { name: 'Study Materials', path: '/materials', icon: FileText },
  { name: 'Analytics', path: '/analytics', icon: BarChart3 },
  { name: 'Graph Lab', path: '/graph-lab', icon: LineChart },
  { name: 'DC Perks', path: '/dc-perks', icon: Gift },
  { name: 'Learn Hub', path: '/learn-hub', icon: GraduationCap },
  { name: 'AI Chat', path: '/ai-chat', icon: MessageSquare },
  { name: 'Code Explainer', path: '/code-explainer', icon: Code },
  { name: 'Emergency', path: '/emergency', icon: AlertCircle },
  { name: 'Help Center', path: '/help', icon: HelpCircle },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-primary-600">SmartMCQ</h1>
        <p className="text-sm text-gray-500 mt-1">Intelligent Learning</p>
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={clsx(
                'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                isActive
                  ? 'bg-primary-50 text-primary-700 font-medium'
                  : 'text-gray-700 hover:bg-gray-50'
              )}
            >
              <Icon className={clsx('w-5 h-5', isActive ? 'text-primary-700' : 'text-gray-500')} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <div className="bg-gradient-to-r from-primary-500 to-secondary-500 rounded-lg p-4 text-white">
          <p className="text-sm font-medium">Upgrade to Pro</p>
          <p className="text-xs mt-1 opacity-90">Unlock advanced features</p>
          <button className="mt-3 w-full bg-white text-primary-600 px-3 py-1.5 rounded text-sm font-medium hover:bg-gray-100 transition-colors">
            Learn More
          </button>
        </div>
      </div>
    </aside>
  );
}
