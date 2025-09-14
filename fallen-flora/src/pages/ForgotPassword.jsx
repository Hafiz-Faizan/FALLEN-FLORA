import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/apiService';
import '../styles/fonts.css';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setStatus('loading');

    try {
      await authService.forgotPassword(email);

      setStatus('success');
      setMessage('Verification code has been sent to your email');
      
      // Redirect to reset password page after 2 seconds
      setTimeout(() => {
        navigate('/reset-password', { state: { email } });
      }, 2000);
    } catch (err) {
      setStatus('error');
      setError(err.message);
    }
  };

  return (
    <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-['HachiMaruPop']">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-['Miltonian'] text-[#4A5D41] tracking-wide">
          Reset Your Password
        </h1>
        <p className="mt-3 text-lg text-[#8B9D7D]">
          Enter your email address and we'll send you a verification code to reset your password
        </p>
      </div>

      <div className="max-w-md mx-auto bg-[#E5E1D6] rounded-2xl shadow-sm overflow-hidden transform transition-all duration-500 hover:shadow-lg"
        style={{ animation: 'fadeIn 0.8s ease-out forwards' }}>
        <div className="p-6 md:p-8">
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

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[#4A5D41] mb-1">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                         focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none"
                placeholder="your@email.com"
                required
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={status === 'loading'}
                className={`w-full py-2 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] 
                         transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 
                         focus:ring-offset-2 focus:ring-[#8B9D7D] ${status === 'loading' ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {status === 'loading' ? 'Sending...' : 'Send Verification Code'}
              </button>
            </div>

            <div className="text-center">
              <span className="text-sm text-[#4A5D41]">
                Remember your password?{' '}
                <Link to="/login" className="text-[#8B9D7D] hover:text-[#4A5D41]">
                  Login
                </Link>
              </span>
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