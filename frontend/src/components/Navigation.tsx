import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Users,
  BookOpen,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  FileText,
  UserCheck,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import ModernaDallasLogo from './ModernaDallasLogo';

interface NavigationItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  requiredLevel?: 1 | 2 | 3;
  allowedLevels?: (1 | 2 | 3)[];
}

const navigationItems: NavigationItem[] = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: BarChart3,
  },
  {
    name: 'Exámenes',
    href: '/exams',
    icon: FileText,
    allowedLevels: [1, 2, 3],
  },
  {
    name: 'Supervisión',
    href: '/supervision',
    icon: UserCheck,
    allowedLevels: [2, 3],
  },
  {
    name: 'Reportes',
    href: '/reports',
    icon: BookOpen,
    allowedLevels: [2, 3],
  },
  {
    name: 'Gestión de Usuarios',
    href: '/users',
    icon: Users,
    requiredLevel: 3,
  },
  {
    name: 'Áreas de Belleza',
    href: '/areas',
    icon: MapPin,
    requiredLevel: 3,
  },
];

export function Navigation() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const hasAccess = (item: NavigationItem): boolean => {
    if (!user) return false;

    if (item.requiredLevel !== undefined) {
      return user.accessLevel >= item.requiredLevel;
    }

    if (item.allowedLevels && item.allowedLevels.length > 0) {
      return item.allowedLevels.includes(user.accessLevel);
    }

    return true;
  };

  const filteredNavItems = navigationItems.filter(hasAccess);

  const getUserLevelLabel = (level: 1 | 2 | 3): string => {
    switch (level) {
      case 1:
        return 'Profesor';
      case 2:
        return 'Supervisor';
      case 3:
        return 'Director';
      default:
        return 'Usuario';
    }
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0">
        <div className="flex flex-col flex-grow bg-white border-r border-gray-200 pt-5 pb-4 overflow-y-auto">
          {/* Logo */}
          <div className="flex items-center flex-shrink-0 px-4">
            <ModernaDallasLogo size="lg" />
            <span className="ml-3 text-lg font-semibold text-gray-900">
              MODERNA DALLAS
            </span>
          </div>

          {/* User Info */}
          {user && (
            <div className="mt-6 px-4">
              <div className="bg-brand-50 rounded-lg p-3">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {user.name}
                </p>
                <p className="text-xs text-gray-600 truncate">{user.email}</p>
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-brand-100 text-brand-800 mt-2">
                  {getUserLevelLabel(user.accessLevel)} (Nivel{' '}
                  {user.accessLevel})
                </span>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className="mt-6 flex-1 px-2 space-y-1">
            {/* Main Navigation */}
            <div className="space-y-1">
              {filteredNavItems.slice(0, 4).map(item => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`
                      group flex items-center px-2 py-2 text-sm font-medium rounded-md
                      ${
                        isActive
                          ? 'bg-brand-100 text-brand-900'
                          : 'text-gray-600 hover:bg-brand-50 hover:text-gray-900'
                      }
                    `}
                  >
                    <item.icon
                      className={`
                        mr-3 flex-shrink-0 h-5 w-5
                        ${isActive ? 'text-brand-800' : 'text-gray-400 group-hover:text-gray-500'}
                      `}
                    />
                    {item.name}
                  </Link>
                );
              })}
            </div>

            {/* Administration Section for Level 3 */}
            {user && user.accessLevel >= 3 && filteredNavItems.length > 4 && (
              <>
                <div className="pt-4 pb-2">
                  <h3 className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Administración
                  </h3>
                </div>
                <div className="space-y-1">
                  {filteredNavItems.slice(4).map(item => {
                    const isActive = location.pathname === item.href;
                    return (
                      <Link
                        key={item.name}
                        to={item.href}
                        className={`
                          group flex items-center px-2 py-2 text-sm font-medium rounded-md
                          ${
                            isActive
                              ? 'bg-brand-100 text-brand-900'
                              : 'text-gray-600 hover:bg-brand-50 hover:text-gray-900'
                          }
                        `}
                      >
                        <item.icon
                          className={`
                            mr-3 flex-shrink-0 h-5 w-5
                            ${isActive ? 'text-brand-800' : 'text-gray-400 group-hover:text-gray-500'}
                          `}
                        />
                        {item.name}
                      </Link>
                    );
                  })}
                </div>
              </>
            )}
          </nav>

          {/* Logout Button */}
          <div className="flex-shrink-0 px-2 pb-2">
            <button
              onClick={handleLogout}
              className="group flex items-center w-full px-2 py-2 text-sm font-medium text-gray-600 rounded-md hover:bg-brand-50 hover:text-gray-900"
            >
              <LogOut className="mr-3 flex-shrink-0 h-5 w-5 text-gray-400 group-hover:text-gray-500" />
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="lg:hidden">
        {/* Mobile Header */}
        <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center">
            <ModernaDallasLogo size="md" />
            <span className="ml-3 text-lg font-semibold text-gray-900">
              MODERNA DALLAS
            </span>
          </div>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="bg-white border-b border-gray-200">
            {/* User Info */}
            {user && (
              <div className="px-4 py-3 border-b border-gray-200">
                <div className="bg-brand-50 rounded-lg p-3">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-600 truncate">{user.email}</p>
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-brand-100 text-brand-800 mt-2">
                    {getUserLevelLabel(user.accessLevel)} (Nivel{' '}
                    {user.accessLevel})
                  </span>
                </div>
              </div>
            )}

            {/* Navigation Items */}
            <nav className="px-2 py-3 space-y-1">
              {/* Main Navigation */}
              <div className="space-y-1">
                {filteredNavItems.slice(0, 4).map(item => {
                  const isActive = location.pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      to={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`
                        group flex items-center px-2 py-2 text-sm font-medium rounded-md
                        ${
                          isActive
                            ? 'bg-brand-100 text-brand-900'
                            : 'text-gray-600 hover:bg-brand-50 hover:text-gray-900'
                        }
                      `}
                    >
                      <item.icon
                        className={`
                          mr-3 flex-shrink-0 h-5 w-5
                          ${isActive ? 'text-brand-800' : 'text-gray-400 group-hover:text-gray-500'}
                        `}
                      />
                      {item.name}
                    </Link>
                  );
                })}
              </div>

              {/* Administration Section for Level 3 */}
              {user && user.accessLevel >= 3 && filteredNavItems.length > 4 && (
                <>
                  <div className="pt-4 pb-2">
                    <h3 className="px-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Administración
                    </h3>
                  </div>
                  <div className="space-y-1">
                    {filteredNavItems.slice(4).map(item => {
                      const isActive = location.pathname === item.href;
                      return (
                        <Link
                          key={item.name}
                          to={item.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={`
                            group flex items-center px-2 py-2 text-sm font-medium rounded-md
                            ${
                              isActive
                                ? 'bg-brand-100 text-brand-900'
                                : 'text-gray-600 hover:bg-brand-50 hover:text-gray-900'
                            }
                          `}
                        >
                          <item.icon
                            className={`
                              mr-3 flex-shrink-0 h-5 w-5
                              ${isActive ? 'text-brand-800' : 'text-gray-400 group-hover:text-gray-500'}
                            `}
                          />
                          {item.name}
                        </Link>
                      );
                    })}
                  </div>
                </>
              )}

              {/* Mobile Logout */}
              <div className="pt-4 border-t border-gray-200">
                <button
                  onClick={handleLogout}
                  className="group flex items-center w-full px-2 py-2 text-sm font-medium text-gray-600 rounded-md hover:bg-brand-50 hover:text-gray-900"
                >
                  <LogOut className="mr-3 flex-shrink-0 h-5 w-5 text-gray-400 group-hover:text-gray-500" />
                  Cerrar Sesión
                </button>
              </div>
            </nav>
          </div>
        )}
      </div>
    </>
  );
}

export default Navigation;
