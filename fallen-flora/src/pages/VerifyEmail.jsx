import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authService } from '../services/apiService';
import { useAuth } from '../context/AuthContext';
import '../styles/fonts.css';

export default function VerifyEmail() {
  const [verificationCode, setVerificationCode] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const email = location.state?.email || '';
  const isNewRegistration = location.state?.isNewRegistration || false;
  const isBotanist = location.state?.isBotanist || false;

  useEffect(() => {
    // If no email is provided, redirect to signup
    if (!email) {
      navigate('/signup');
    }
    
    // Set initial message
    if (isNewRegistration) {
      if (isBotanist) {
        setMessage('Please enter the verification code sent to your email to complete botanist registration.');
      } else {
        setMessage('Please enter the verification code sent to your email to complete registration.');
      }
    }
  }, [email, isNewRegistration, isBotanist, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setStatus('verifying');

    if (!email) {
      setError('Email not provided. Please go back to sign up.');
      setStatus('error');
      return;
    }

    if (!verificationCode || verificationCode.length !== 6) {
      setError('Please enter the 6-digit verification code');
      setStatus('error');
      return;
    }

    try {
      const data = await authService.verifyEmail(email, verificationCode, isBotanist);

      // Update auth context with user data and token
      login(data.user, data.token);
      
      setStatus('success');
      setMessage('Email verified successfully! Your account is now active.');
      
      // Determine which dashboard to redirect to based on user role
      let redirectPath = '/dashboard';
      if (data.user.isBotanist) {
        redirectPath = '/botanist';
      } else if (data.user.isAdmin) {
        redirectPath = '/admin';
      }
      
      // Redirect to appropriate dashboard after 3 seconds
      setTimeout(() => {
        navigate(redirectPath);
      }, 3000);
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  };

  const handleResendCode = async () => {
    setError('');
    setMessage('');
    setStatus('resending');

    try {
      await authService.resendVerification(email);

      setMessage('A new verification code has been sent to your email');
      setStatus('idle');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  };

  return (
    <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-['HachiMaruPop']">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-['Miltonian'] text-[#4A5D41] tracking-wide">
          Email Verification
        </h1>
        {isNewRegistration && (
          <p className="mt-3 text-lg text-[#8B9D7D]">
            {isBotanist 
              ? 'Complete your botanist registration by verifying your email'
              : 'Complete your registration by verifying your email'}
          </p>
        )}
      </div>

      <div className="max-w-md mx-auto bg-[#E5E1D6] rounded-2xl shadow-sm overflow-hidden transform transition-all duration-500 hover:shadow-lg"
        style={{ animation: 'fadeIn 0.8s ease-out forwards' }}>
        <div className="p-8">
          {status === 'success' ? (
            <div className="text-center space-y-6 py-4">
              <div className="relative mx-auto w-24 h-24 flex items-center justify-center">
                {/* Outer circle with animation */}
                <div className="absolute inset-0 rounded-full border-4 border-green-500 opacity-30 animate-pulse"></div>
                
                {/* Inner circle */}
                <div className="absolute inset-2 bg-green-100 rounded-full flex items-center justify-center shadow-inner">
                  {/* Check mark with animation */}
                  <svg className="w-12 h-12 text-green-500 transform transition-transform duration-700 ease-out animate-[bounceIn_0.5s_ease-out]" 
                       xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </div>
              </div>
              
              <div>
                <h3 className="text-2xl font-medium text-green-700 mb-2">{message}</h3>
                <p className="text-[#8B9D7D]">Redirecting to dashboard...</p>
              </div>
              
              <div className="w-16 h-1 mx-auto bg-[#A3B899] animate-pulse rounded-full"></div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm">
                  {error}
                </div>
              )}

              {message && (
                <div className="p-3 bg-green-100 text-green-700 rounded-lg text-sm">
                  {message}
                </div>
              )}

              <div className="text-center mb-6">
                <p className="text-[#4A5D41]">
                  We've sent a 6-digit verification code to{' '}
                  <span className="font-semibold">{email}</span>
                </p>
                <p className="text-sm text-[#8B9D7D] mt-2">
                  {isNewRegistration 
                    ? 'Enter this code to activate your account' 
                    : 'Enter this code to verify your email'}
                </p>
              </div>

              <div>
                <label htmlFor="code" className="block text-sm font-medium text-[#4A5D41] mb-1">
                  Verification Code
                </label>
                <input
                  id="code"
                  type="text"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                  className="w-full rounded-lg border border-[#A3B899] py-2 px-3 text-center text-xl tracking-widest bg-white text-[#4A5D41]
                           focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none"
                  placeholder="000000"
                  maxLength={6}
                />
              </div>

              <div>
                <button
                  type="submit"
                  disabled={status === 'verifying' || status === 'resending'}
                  className={`w-full py-2 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] 
                           transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 
                           focus:ring-offset-2 focus:ring-[#8B9D7D] ${
                             (status === 'verifying' || status === 'resending') ? 'opacity-50 cursor-not-allowed' : ''
                           }`}
                >
                  {status === 'verifying' ? 'Verifying...' : 'Verify Email'}
                </button>
              </div>

              {/* Resend and Login links styled as in the provided image */}
              <div className="mt-8 space-y-4">
                <div className="text-center">
                  <span className="text-[#8B9D7D] text-base md:text-lg">
                    Didn't receive a code?{' '}
                    <button
                      type="button"
                      onClick={handleResendCode}
                      disabled={status === 'verifying' || status === 'resending' || !email}
                      className={`underline ${
                        (status === 'verifying' || status === 'resending' || !email)
                          ? 'opacity-50 cursor-not-allowed'
                          : 'hover:text-[#4A5D41]'
                      }`}
                      style={{ fontFamily: 'HachiMaruPop' }}
                    >
                      Send again
                    </button>
                  </span>
                </div>
                <div className="text-center">
                  <span className="text-[#4A5D41] text-base md:text-lg">
                    Already verified?{' '}
                    <button
                      type="button"
                      onClick={() => navigate('/login')}
                      className="text-[#8B9D7D] underline hover:text-[#4A5D41]"
                      style={{ fontFamily: 'HachiMaruPop' }}
                    >
                      Login
                    </button>
                  </span>
                </div>
              </div>
            </form>
          )}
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