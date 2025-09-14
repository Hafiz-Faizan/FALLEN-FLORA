import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import { authService } from '../services/apiService';
import '../styles/fonts.css';

export default function SignUp() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setStatus('loading');

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setStatus('error');
      return;
    }
    
    try {
      await authService.register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
      });

      setStatus('success');
      setMessage('Verification code sent! Please check your email to complete registration.');
      
      // Redirect to verification page after 2 seconds
      setTimeout(() => {
        navigate('/verify-email', { 
          state: { 
            email: formData.email,
            isNewRegistration: true
          } 
        });
      }, 2000);
    } catch (err) {
      setStatus('error');
      setError(err.message);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      setError('');
      setMessage('');
      setStatus('loading');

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
      setStatus('error');
      setError(err.message || 'Google authentication failed');
    }
  };

  const handleGoogleError = () => {
    setError('Google sign-up failed. Please try again.');
  };

  return (
    <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-['HachiMaruPop']">
      {/* Page title */}
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-['Miltonian'] text-[#4A5D41] tracking-wide">
          Join Fallen Flora
        </h1>
        <p className="mt-3 text-lg text-[#8B9D7D]">
          Create your account and start identifying and tracking plants
        </p>
      </div>
      
      {/* Signup form */}
      <div 
        className="max-w-md mx-auto bg-[#E5E1D6] rounded-2xl shadow-sm overflow-hidden transform transition-all duration-500 hover:shadow-lg"
        style={{ animation: 'fadeIn 0.8s ease-out forwards' }}
      >
        <div className="p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}
            
            {message && (
              <div className="p-3 bg-green-100 text-green-700 rounded-lg text-sm">
                {message}
              </div>
            )}
            
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-[#4A5D41] mb-1">
                Full Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                className="w-full rounded-lg border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                         focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none"
                placeholder="Jane Plant-lover"
                required
              />
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#4A5D41] mb-1">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full rounded-lg border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                         focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none"
                placeholder="your@email.com"
                required
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#4A5D41] mb-1">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full rounded-lg border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                         focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none"
                placeholder="••••••••"
                required
              />
            </div>
            
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-[#4A5D41] mb-1">
                Confirm Password
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full rounded-lg border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                         focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none"
                placeholder="••••••••"
                required
              />
            </div>
            
            <div className="text-center p-3 bg-[#F3F1EC] rounded-lg border border-[#A3B899]">
              <p className="text-sm text-[#4A5D41]">
                Are you a botanist?{' '}
                <Link to="/botanist-signup" className="text-[#8B9D7D] font-medium hover:text-[#4A5D41]">
                  Join as an expert
                </Link>
              </p>
            </div>
            
            <div className="flex items-center">
              <input
                id="terms"
                type="checkbox"
                className="h-4 w-4 text-[#8B9D7D] border-[#A3B899] rounded"
                required
              />
              <label htmlFor="terms" className="ml-2 block text-sm text-[#4A5D41]">
                I agree to the <a href="#" className="text-[#8B9D7D] hover:text-[#4A5D41]">Terms and Conditions</a>
              </label>
            </div>
            
            <div>
              <button
                type="submit"
                disabled={status === 'loading' || status === 'success'}
                className={`w-full py-2 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] 
                         transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#8B9D7D]
                         ${(status === 'loading' || status === 'success') ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {status === 'loading' ? 'Signing up...' : 'Sign Up'}
              </button>
            </div>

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
            
            <div className="text-center mt-4">
              <p className="text-sm text-[#4A5D41]">
                Already have an account?{' '}
                <Link to="/login" className="text-[#8B9D7D] hover:text-[#4A5D41]">
                  Sign in
                </Link>
              </p>
            </div>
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