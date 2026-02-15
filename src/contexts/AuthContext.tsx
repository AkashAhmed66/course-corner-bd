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
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (name: string, email: string, password: string) => Promise<{ success: boolean; error?: string }>;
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

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    // Static authentication - any email/password works
    if (email && password) {
      try {
        const response = await apiService.post<{ token: string; refreshToken?: string; user?: User }>('/login', {
          email,
          password,
        });

        console.log(`Logging in with email: ${email} and password: ${password}`);
        console.log('FULL LOGIN RESPONSE:', response);

        // Save tokens
        if (response.token) {
          apiService.saveToken(response.token, response.refreshToken);
        }

        // Set user data
        // Prefer user data from response, then try to construct it, finally fallback to DEMO_USER
        const userData = response.user || { ...DEMO_USER, email };

        // If the API returns a user object with a name, use it. 
        // Otherwise, if we have an email but no name, we might want to prompt for it or just use email part.
        // For now, trust response.user if it exists.

        if (response.user) {
          console.log("Setting user from API response:", response.user);
          setUser(response.user);
          localStorage.setItem('user', JSON.stringify(response.user));
        } else {
          // Fallback for when API doesn't return user object (shouldn't happen with correct API)
          console.warn("API did not return user object, falling back to basic info");
          const fallbackUser = { ...DEMO_USER, email };
          setUser(fallbackUser);
          localStorage.setItem('user', JSON.stringify(fallbackUser));
        }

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
    // Static registration
    if (name && email && password) {
      try {
        const response = await apiService.post<{ token: string; refreshToken?: string; user?: User }>('/register', {
          name,
          email,
          password,
        });

        // Do not save tokens or set user on registration
        // Just return success so the UI can redirect to login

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
