import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/fonts.css';

export default function BotanistSignUp() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    
    // Basic validation
    if (!name || !email || !password || !confirmPassword || !inviteCode) {
      setError('Please fill in all fields');
      setIsLoading(false);
      return;
    }
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setIsLoading(false);
      return;
    }
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      setIsLoading(false);
      return;
    }
    
    try {
      // Make API call to backend
      const response = await fetch('http://localhost:5000/api/auth/register-botanist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          password,
          inviteCode
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      // Redirect to verification page
      navigate('/verify-email', { 
        state: { 
          email,
          isNewRegistration: data.isNewUser,
          isBotanist: true
        } 
      });
    } catch (err) {
      setError(err.message || 'Registration failed');
      setIsLoading(false);
    }
  };

  return (
    <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-['HachiMaruPop']">
      {/* Page title */}
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-['Miltonian'] text-[#4A5D41] tracking-wide">
          Join as a Botanist Expert
        </h1>
        <p className="mt-3 text-lg text-[#8B9D7D]">
          Share your expertise and help identify plants for the community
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
            
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-[#4A5D41] mb-1">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                         focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none"
                placeholder="Dr. Jane Smith"
              />
            </div>
            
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
                placeholder="botanist@example.com"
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
            
            <div>
              <label htmlFor="confirm-password" className="block text-sm font-medium text-[#4A5D41] mb-1">
                Confirm Password
              </label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                         focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none"
                placeholder="••••••••"
              />
            </div>
            
            <div>
              <label htmlFor="invite-code" className="block text-sm font-medium text-[#4A5D41] mb-1">
                Botanist Invite Code
              </label>
              <input
                id="invite-code"
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                className="w-full rounded-lg border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                         focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none"
                placeholder="Enter your invite code"
              />
              <p className="mt-1 text-xs text-[#8B9D7D]">
                *Required. Please contact the admin if you don't have an invite code.
              </p>
            </div>
            
            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D]
                         transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#8B9D7D]"
              >
                {isLoading ? 'Processing...' : 'Register as Botanist'}
              </button>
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