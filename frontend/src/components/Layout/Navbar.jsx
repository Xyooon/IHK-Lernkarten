// ==================== frontend/src/components/Layout/Navbar.jsx ====================
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogOut, User, Trophy } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="bg-white shadow-md">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center space-x-2">
            <Trophy className="text-primary-600" size={28} />
            <span className="text-xl font-bold text-gray-900">APT-Erfolg</span>
          </Link>
          
          <div className="flex items-center space-x-6">
            <Link to="/" className="text-gray-700 hover:text-primary-600 font-medium">
              Dashboard
            </Link>
            <Link to="/learn" className="text-gray-700 hover:text-primary-600 font-medium">
              Lernen
            </Link>
            <Link to="/boss-fight" className="text-gray-700 hover:text-primary-600 font-medium">
              Boss-Fight
            </Link>
            
            <div className="flex items-center space-x-4 border-l pl-4">
              <div className="text-right">
                <div className="flex items-center space-x-2">
                  <User size={16} />
                  <span className="font-medium">{user.username}</span>
                </div>
                <div className="text-sm text-gray-600">
                  Level {user.currentLevel} • {user.totalXP} XP
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-gray-600 hover:text-red-600 transition"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}





