import { apiService } from '@/services';
import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Static user for demo
const DEMO_USER = {
  id: '1',
  name: 'John Doe',
  email: 'demo@example.com',
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(apiService.isAuthenticated());
  const navigate = useNavigate();

  // Check for existing token on mount
  useEffect(() => {
    const token = apiService.getToken();
    if (token && !user) {
      // If token exists but no user, restore user from localStorage or set demo user
      const savedUser = localStorage.getItem('user');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      } else {
        setUser(DEMO_USER);
      }
      setIsAuthenticated(true);
    }
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    // Static authentication - any email/password works
    if (email && password) {
      try {
        const response = await apiService.post<{ token: string; refreshToken?: string; user?: User }>('/login', {
          email,
          password,
        });

        console.log(`Logging in with email: ${email} and password: ${password}`);
        
        // Save tokens
        if (response.token) {
          apiService.saveToken(response.token, response.refreshToken);
        }

        // Set user data
        const userData = response.user || { ...DEMO_USER, email };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        setIsAuthenticated(true);
        
        return true;
      } catch (error) {
        console.error('Login error:', error);
        return false;
      }
    }
    return false;
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    // Static registration
    if (name && email && password) {
      try {
        const response = await apiService.post<{ token: string; refreshToken?: string; user?: User }>('/register', {
          name,
          email,
          password,
        });

        // Save tokens
        if (response.token) {
          apiService.saveToken(response.token, response.refreshToken);
        }

        // Set user data
        const userData = response.user || { ...DEMO_USER, name, email };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        setIsAuthenticated(true);
        
        return true;
      } catch (error) {
        console.error('Registration error:', error);
        return false;
      }
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    apiService.clearTokens();
    localStorage.removeItem('user');
    navigate('/');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated }}>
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
