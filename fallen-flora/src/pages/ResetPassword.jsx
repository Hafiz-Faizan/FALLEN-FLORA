import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { authService } from '../services/apiService';
import '../styles/fonts.css';

export default function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState('idle'); // idle, loading, success, error
  const [error, setError] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('loading');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setStatus('error');
      return;
    }

    try {
      const token = searchParams.get('token');
      if (!token) {
        throw new Error('Invalid reset link');
      }

      await authService.resetPassword(token, password);

      setStatus('success');
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err) {
      setStatus('error');
      setError(err.message);
    }
  };

  return (
    <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-['HachiMaruPop']">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-['Miltonian'] text-[#4A5D41] tracking-wide">
          Set New Password
        </h1>
        <p className="mt-3 text-lg text-[#8B9D7D]">
          Enter your new password below
        </p>
      </div>

      <div className="max-w-md mx-auto bg-[#E5E1D6] rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 md:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 bg-red-100 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            {status === 'success' && (
              <div className="p-3 bg-green-100 text-green-700 rounded-lg text-sm">
                Password reset successful! Redirecting to login...
              </div>
            )}

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[#4A5D41] mb-1">
                New Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                         focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none"
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-[#4A5D41] mb-1">
                Confirm New Password
              </label>
              <input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                         focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none"
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={status === 'loading' || status === 'success'}
                className={`w-full py-2 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] 
                         transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 
                         focus:ring-offset-2 focus:ring-[#8B9D7D] ${(status === 'loading' || status === 'success') ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {status === 'loading' ? 'Resetting...' : 'Reset Password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
} 