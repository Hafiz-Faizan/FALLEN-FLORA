import { createContext, useState, useContext, useEffect } from 'react';

// Create auth context
const AuthContext = createContext();

// Auth provider component
export function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  
  // Check for saved login state on component mount
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedToken = localStorage.getItem('token');
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser));
      setToken(savedToken);
      setIsLoggedIn(true);
    }
  }, []);

  // Login function
  const login = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    setIsLoggedIn(true);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', authToken);
  };

  // Logout function
  const logout = () => {
    setUser(null);
    setToken(null);
    setIsLoggedIn(false);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };
  
  // Set user as botanist
  const setBotanistRole = (isEnabled = true) => {
    if (user) {
      const updatedUser = {
        ...user,
        isBotanist: isEnabled
      };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  // Set user as admin
  const setAdminRole = (isEnabled = true) => {
    if (user) {
      const updatedUser = {
        ...user,
        isAdmin: isEnabled
      };
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    }
  };

  // Check if user has a specific role
  const hasRole = (role) => {
    if (!isLoggedIn || !user) return false;
    return user.role === role;
  };

  // Context value
  const value = {
    isLoggedIn,
    user,
    token,
    login,
    logout,
    setBotanistRole,
    setAdminRole,
    isBotanist: () => hasRole('botanist'),
    isAdmin: () => hasRole('admin'),
    hasRole
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook to use auth context
export function useAuth() {
  return useContext(AuthContext);
} 