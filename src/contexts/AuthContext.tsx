import { apiService } from '@/services';
import { createContext, useContext, useState, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => boolean;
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
  const navigate = useNavigate();

  const login = async (email: string, password: string): Promise<boolean> => {
    // Static authentication - any email/password works
    if (email && password) {
      const response = await apiService.post('/login', {
        email,
        password,
      });

      console.log(`Logging in with email: ${email} and password: ${password}`);
      setUser({ ...DEMO_USER, email });
      return true;
    }
    return false;
  };

  const register = (name: string, email: string, password: string): boolean => {
    // Static registration
    if (name && email && password) {
      setUser({ ...DEMO_USER, name, email });
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    navigate('/');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isAuthenticated: !!user }}>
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
