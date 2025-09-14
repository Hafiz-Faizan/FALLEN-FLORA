import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import { authService } from '../services/apiService';
import '../styles/fonts.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isBotanistLogin, setIsBotanistLogin] = useState(false);
  const [isAdminLogin, setIsAdminLogin] = useState(false);
  const [showAdminFields, setShowAdminFields] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    // Basic validation
    if (!email || !password) {
      setError('Please fill in all fields');
      setIsLoading(false);
      return;
    }
    
    try {
      // Make API call to backend for all users (including admin)
      const response = await authService.login(email, password);
      
      // Check if user is a botanist but didn't check the botanist checkbox
      if (response.user.role === 'botanist' && !isBotanistLogin) {
        setError('You are registered as a botanist. Please check the "Login as Botanist Expert" checkbox.');
        setIsLoading(false);
        return;
      }

      // Check if user checked botanist checkbox but isn't a botanist
      if (isBotanistLogin && response.user.role !== 'botanist') {
        setError('You are not registered as a botanist. Please uncheck the "Login as Botanist Expert" checkbox.');
        setIsLoading(false);
        return;
      }

      // Update auth context with user data and token
      login(response.user, response.token);
      
      // Redirect to appropriate dashboard based on role
      if (response.user.role === 'botanist') {
        navigate('/botanist');
      } else if (response.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Login failed. Please check your credentials.');
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setError('');
      setIsLoading(true);

      const data = await authService.googleLogin(credentialResponse.credential);

      // Update auth context with user data and token
      login(data.user, data.token);

      // Redirect to appropriate dashboard based on role
      if (data.user.role === 'botanist') {
        navigate('/botanist');
      } else if (data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Google authentication failed');
      setIsLoading(false);
    }
  };

  const handleGoogleError = () => {
    setError('Google sign-in failed. Please try again.');
  };

  const toggleAdminLogin = () => {
    setShowAdminFields(!showAdminFields);
    setIsAdminLogin(!isAdminLogin);
    
    // Reset botanist option when switching to admin login
    if (!isAdminLogin) {
      setIsBotanistLogin(false);
    }
  };

  return (
    <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-['HachiMaruPop']">
      {/* Page title */}
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-['Miltonian'] text-[#4A5D41] tracking-wide">
          Login to Fallen Flora
        </h1>
        <p className="mt-3 text-lg text-[#8B9D7D]">
          Access your dashboard and personalized plant experiences
        </p>
      </div>
      
      {/* Login form */}
      <div 
        className="max-w-md mx-auto bg-[#E5E1D6] rounded-2xl shadow-sm overflow-hidden transform transition-all duration-500 hover:shadow-lg"
        style={{ animation: 'fadeIn 0.8s ease-out forwards' }}
      >
        <div className="p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#4A5D41] mb-1">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                         focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none"
                placeholder={isAdminLogin ? "admin@fallenflora.com" : "your@email.com"}
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#4A5D41] mb-1">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                         focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none"
                placeholder="••••••••"
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-[#8B9D7D] border-[#A3B899] rounded focus:ring-[#8B9D7D] focus:ring-offset-0"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-[#4A5D41]">
                  Remember me
                </label>
              </div>
              
              <div className="text-sm">
                <Link to="/forgot-password" className="text-[#8B9D7D] hover:text-[#4A5D41]">
                  Forgot password?
                </Link>
              </div>
            </div>
            
            {/* Login type options */}
            {!isAdminLogin && (
              <div className="flex items-center p-3 bg-[#F3F1EC] rounded-lg border border-[#A3B899]">
                <input
                  id="botanist-login"
                  type="checkbox"
                  checked={isBotanistLogin}
                  onChange={(e) => setIsBotanistLogin(e.target.checked)}
                  className="h-4 w-4 text-[#8B9D7D] border-[#A3B899] rounded focus:ring-[#8B9D7D] focus:ring-offset-0"
                  disabled={isAdminLogin}
                />
                <label htmlFor="botanist-login" className="ml-2 block text-sm font-medium text-[#4A5D41]">
                  Login as Botanist Expert
                </label>
                <div className="ml-1 group relative">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-[#8B9D7D]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="hidden group-hover:block absolute z-10 w-48 p-2 -top-2 left-6 bg-white rounded-lg shadow-lg text-xs text-[#4A5D41]">
                    Botanist experts must check this box to access their botanist dashboard.
                  </div>
                </div>
              </div>
            )}
            
            {/* Admin login toggle and message */}
            <div className="mt-4">
              {showAdminFields && (
                <div className="p-3 bg-[#FADBD7] border border-[#e8b4ac] rounded-lg mb-3">
                  <p className="text-sm text-[#854a44] font-medium">Admin Area</p>
                  <p className="text-xs text-[#854a44] mt-1">
                    This area is restricted to authorized administrators only. 
                    Unauthorized access attempts are logged and monitored.
                  </p>
                </div>
              )}
              
              <div className="flex items-center justify-between pt-2 border-t border-[#A3B899]/30">
                <button 
                  type="button"
                  onClick={toggleAdminLogin}
                  className="text-xs text-[#4A5D41] hover:text-[#8B9D7D] transition-colors font-medium flex items-center"
                >
                  {showAdminFields ? (
                    <>
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      Return to Regular Login
                    </>
                  ) : (
                    <>
                      Administrator Access
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </>
                  )}
                </button>
              </div>
            </div>
            
            <div>
              <button
                type="submit"
                className={`w-full py-2 text-[#F3F1EC] rounded-full transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#8B9D7D] ${
                  isAdminLogin 
                    ? 'bg-[#4C3931] hover:bg-[#3A2C25]' 
                    : 'bg-[#8B9D7D] hover:bg-[#7A8B6D]'
                }`}
              >
                {isAdminLogin ? "Admin Login" : "Login"}
              </button>
            </div>

            {!isAdminLogin && (
              <>
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#A3B899]"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-[#E5E1D6] text-[#8B9D7D]">Or continue with</span>
                  </div>
                </div>

                <div className="flex justify-center">
                  <GoogleLogin
                    onSuccess={handleGoogleSuccess}
                    onError={handleGoogleError}
                    useOneTap
                    theme="outline"
                    shape="circle"
                    text="continue_with"
                    size="large"
                    width="100%"
                    logo_alignment="center"
                    locale="en"
                  />
                </div>
              </>
            )}
            
            {!isAdminLogin && (
              <div className="text-center mt-4">
                <p className="text-sm text-[#4A5D41]">
                  Don't have an account?{' '}
                  <Link to="/signup" className="text-[#8B9D7D] hover:text-[#4A5D41]">
                    Sign up
                  </Link>
                </p>
              </div>
            )}
          </form>
        </div>
      </div>
      
      {/* Footer */}
      <div className="bg-[#E5E1D6] rounded-2xl shadow-sm overflow-hidden mt-8">
        <div className="p-8 text-center">
          <p className="text-[#4A5D41] font-['Miltonian'] transform transition-all duration-500 hover:scale-105">
            FALLEN FLORA — root your journey in nature
          </p>
          <p className="mt-6 text-xs text-[#8B9D7D]">
            © {new Date().getFullYear()} Fallen Flora. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
} 