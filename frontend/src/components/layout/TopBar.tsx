import { Link } from 'react-router-dom';
import { User, Trophy, Flame, LogOut } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function TopBar() {
  const { user, logout } = useAuth();

  const getInitial = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  const getXPProgress = () => {
    if (!user) return 0;
    const xpForNextLevel = user.level * 1000;
    const xpInCurrentLevel = user.xp % 1000;
    return (xpInCurrentLevel / xpForNextLevel) * 100;
  };

  return (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-500" />
          <span className="text-sm font-medium text-gray-700">
            {user?.streakDays || 0} day streak
          </span>
        </div>
      </div>

      <div className="flex items-center gap-6">
        {/* XP Progress */}
        <div className="flex items-center gap-3">
          <Trophy className="w-5 h-5 text-yellow-500" />
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">
                Level {user?.level || 1}
              </span>
              <span className="text-xs text-gray-500">{user?.xp || 0} XP</span>
            </div>
            <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 transition-all duration-300"
                style={{ width: `${getXPProgress()}%` }}
              />
            </div>
          </div>
        </div>

        {/* User Menu */}
        <div className="flex items-center gap-3 pl-6 border-l border-gray-200">
          <Link
            to="/profile"
            className="flex items-center gap-3 hover:bg-gray-50 rounded-lg px-3 py-2 transition-colors"
          >
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-bold">
              {user?.name ? getInitial(user.name) : 'U'}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-medium text-gray-900">{user?.name || 'User'}</span>
              <span className="text-xs text-gray-500">{user?.email || ''}</span>
            </div>
          </Link>

          <button
            onClick={logout}
            className="p-2 hover:bg-gray-50 rounded-lg transition-colors group"
            title="Logout"
          >
            <LogOut className="w-5 h-5 text-gray-500 group-hover:text-red-600" />
          </button>
        </div>
      </div>
    </header>
  );
}
