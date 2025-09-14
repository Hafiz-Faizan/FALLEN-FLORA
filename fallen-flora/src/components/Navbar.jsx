import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/fonts.css';

export default function Navbar() {
  const { isLoggedIn, user, logout } = useAuth();
  const navigate = useNavigate();
  
  const handleLogout = () => {
    logout();
    navigate('/login'); // Redirect to login page after logout
  };
  
  return (
    <nav className="bg-[#E5E1D6] py-4 font-['HachiMaruPop']">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <div className="flex-shrink-0">
            <Link to="/" className="font-['Miltonian'] text-2xl text-[#4A5D41]">
              Fallen Flora
            </Link>
          </div>
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-[#A3B899] hover:text-[#8B9D7D] transition-colors duration-300">
              Home
            </Link>
            <Link to="/identify" className="text-[#A3B899] hover:text-[#8B9D7D] transition-colors duration-300">
              Identify
            </Link>
            <Link to="/map" className="text-[#A3B899] hover:text-[#8B9D7D] transition-colors duration-300">
              Map
            </Link>
            <div className="relative group">
              <button className="text-[#A3B899] hover:text-[#8B9D7D] transition-colors duration-300 inline-flex items-center">
                More
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <div className="absolute left-0 mt-2 w-48 rounded-xl bg-[#F5F2EA] shadow-lg opacity-0 invisible 
                            group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
                <div className="py-2 px-4">
                  <Link to="/plants" className="block py-2 text-[#A3B899] hover:text-[#8B9D7D] transition-colors duration-300">
                    Plants Library
                  </Link>
                  {isLoggedIn && (
                    <>
                      <Link to="/submit-plant" className="block py-2 text-[#A3B899] hover:text-[#8B9D7D] transition-colors duration-300">
                        Submit New Plant
                      </Link>
                      <Link to="/submit-location" className="block py-2 text-[#A3B899] hover:text-[#8B9D7D] transition-colors duration-300">
                        Share Foraging Spot
                      </Link>
                    </>
                  )}
                  {!isLoggedIn && (
                    <Link to="/botanist-signup" className="block py-2 text-[#A3B899] hover:text-[#8B9D7D] transition-colors duration-300">
                      Join as Botanist
                    </Link>
                  )}
                  <Link to="/about" className="block py-2 text-[#A3B899] hover:text-[#8B9D7D] transition-colors duration-300">
                    About Us
                  </Link>
                  <Link to="/contact" className="block py-2 text-[#A3B899] hover:text-[#8B9D7D] transition-colors duration-300">
                    Contact
                  </Link>
                </div>
              </div>
            </div>
            
            {/* Display different buttons based on authentication status */}
            {isLoggedIn ? (
              <>
                {user?.isAdmin ? (
                  <Link to="/admin" className="px-6 py-2 bg-[#A4B58C] text-[#F3F1EC] rounded-full hover:bg-[#93A57B] 
                         transition-all duration-300 transform hover:scale-105">
                    Admin Dashboard
                  </Link>
                ) : user?.isBotanist ? (
                  <Link to="/botanist" className="px-6 py-2 bg-[#A4B58C] text-[#F3F1EC] rounded-full hover:bg-[#93A57B] 
                         transition-all duration-300 transform hover:scale-105">
                    Botanist Dashboard
                  </Link>
                ) : (
                  <Link to="/dashboard" className="px-6 py-2 bg-[#A4B58C] text-[#F3F1EC] rounded-full hover:bg-[#93A57B] 
                         transition-all duration-300 transform hover:scale-105">
                    My Dashboard
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="px-6 py-2 border border-[#8B9D7D] text-[#8B9D7D] rounded-full hover:bg-[#8B9D7D] hover:text-[#F3F1EC] 
                           transition-all duration-300 transform hover:scale-105"
                >
                  Log Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="px-6 py-2 border border-[#8B9D7D] text-[#8B9D7D] rounded-full hover:bg-[#8B9D7D] hover:text-[#F3F1EC] 
                         transition-all duration-300 transform hover:scale-105">
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="px-6 py-2 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] 
                           transition-all duration-300 transform hover:scale-105"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
} 