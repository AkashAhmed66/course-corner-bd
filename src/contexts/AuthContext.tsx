import { apiService } from '@/services';
import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearAppQueryCache } from '@/lib/queryClient';

interface User {
  id: string | number;
  name: string;
  email: string;
  phone?: string | null;
  bio?: string | null;
  avatar?: string | null;
  avatar_url?: string | null;
  cv_file_path?: string | null;
  cv_file_url?: string | null;
  facebook_url?: string | null;
  twitter_url?: string | null;
  linkedin_url?: string | null;
  github_url?: string | null;
  public_profile_enabled?: boolean;
  show_certificates_public?: boolean;
  show_enrollments_public?: boolean;
  show_courses_public?: boolean;
  show_social_links_public?: boolean;
  show_cv_public?: boolean;
  roles?: { id: number; name: string }[];
  permissions?: { id?: number; name: string }[];
  all_permissions?: Array<{ id?: number; name: string } | string>;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAuthenticated: boolean;
  hasRole: (roleName: string) => boolean;
  hasPermission: (permissionName: string) => boolean;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(apiService.isAuthenticated());
  const navigate = useNavigate();

  const refreshProfile = async () => {
    const profile = await apiService.get<User>('/profile');
    setUser(profile);
    localStorage.setItem('user', JSON.stringify(profile));
    setIsAuthenticated(true);
  };

  // Check for existing token on mount
  useEffect(() => {
    const token = apiService.getToken();
    if (!token || user) return;

    const initializeUser = async () => {
      try {
        await refreshProfile();
      } catch {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
          setUser(JSON.parse(savedUser));
          setIsAuthenticated(true);
          return;
        }

        apiService.clearTokens();
        setUser(null);
        setIsAuthenticated(false);
      }
    };

    initializeUser();
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    if (email && password) {
      try {
        // Ensure every login starts from a clean client cache state.
        clearAppQueryCache();

        const response = await apiService.post<{ token: string; refreshToken?: string; user?: User }>('/login', {
          email,
          password,
        });

        if (response.token) {
          apiService.saveToken(response.token, response.refreshToken);
        }

        const loggedInUser = await apiService.get("/profile");

        setUser(loggedInUser as User);
        localStorage.setItem('user', JSON.stringify(loggedInUser));
        setIsAuthenticated(true);
        return { success: true };
      } catch (error: any) {
        console.error('Login error:', error);
        return { success: false, error: error.message || 'Login failed' };
      }
    }
    return { success: false, error: 'Please check your credentials' };
  };

  const register = async (name: string, email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    if (name && email && password) {
      try {
        clearAppQueryCache();

        const response = await apiService.post<{ token: string; refreshToken?: string; user?: User }>('/register', {
          name,
          email,
          password,
        });

        if (response.token) {
          apiService.saveToken(response.token, response.refreshToken);
        }

        const registeredUser = await apiService.get<User>('/profile');

        setUser(registeredUser);
        localStorage.setItem('user', JSON.stringify(registeredUser));
        setIsAuthenticated(true);

        return { success: true };
      } catch (error: any) {
        console.error('Registration error:', error);
        return { success: false, error: error.message || 'Registration failed' };
      }
    }
    return { success: false, error: 'Please check your information' };
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    apiService.clearTokens();
    localStorage.removeItem('user');
    navigate('/');
  };

  const hasRole = (roleName: string): boolean => {
    if (!user || !user.roles) return false;
    return user.roles.some((role: any) => role.name.toLowerCase() === roleName.toLowerCase());
  };

  const hasPermission = (permissionName: string): boolean => {
    if (!user) return false;

    const normalizedPermission = permissionName.toLowerCase();
    const permissionNames = new Set<string>();

    (user.permissions || []).forEach((permission: any) => {
      if (permission?.name) {
        permissionNames.add(String(permission.name).toLowerCase());
      }
    });

    (user.all_permissions || []).forEach((permission: any) => {
      if (typeof permission === 'string') {
        permissionNames.add(permission.toLowerCase());
      } else if (permission?.name) {
        permissionNames.add(String(permission.name).toLowerCase());
      }
    });

    return permissionNames.has(normalizedPermission);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated, hasRole, hasPermission, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
