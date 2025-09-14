import { useState, useEffect, useRef } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import trilliumImg from '../assets/trillium.jpg';
import japaneseMapleImg from '../assets/japanese maple.jpg';
import cattailImg from '../assets/cattail.jpg';
import '../styles/fonts.css';

export default function Dashboard() {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(
    // Use 'pending' tab if coming from submit pages, otherwise default to 'profile'
    location.state?.activeTab || 'profile'
  );
  const [isLoaded, setIsLoaded] = useState(false);
  const contributionsRef = useRef(null);
  const pendingSubmissionsRef = useRef(null);
  const { isLoggedIn, user, hasRole, setAdminRole, setBotanistRole } = useAuth();
  
  // Redirect if not logged in
  if (!isLoggedIn) {
    return <Navigate to="/login" />;
  }
  
  // Add animations and simulate loading
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      
      @keyframes slideUp {
        from { transform: translateY(20px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
      
      @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
      }
      
      @keyframes glow {
        0% { filter: brightness(1); }
        50% { filter: brightness(1.2); }
        100% { filter: brightness(1); }
      }
      
      @keyframes float {
        0% { transform: translateY(0px); }
        50% { transform: translateY(-8px); }
        100% { transform: translateY(0px); }
      }
      
      @keyframes rotateIn {
        from { transform: rotateY(-30deg) translateX(-30px); opacity: 0; }
        to { transform: rotateY(0) translateX(0); opacity: 1; }
      }
    `;
    document.head.appendChild(style);
    
    // Simulate loading
    setTimeout(() => {
      setIsLoaded(true);
    }, 500);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);
  
  // Animation for contributions
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('opacity-100');
            entry.target.classList.remove('opacity-0', 'translate-y-4');
          }
        });
      },
      { threshold: 0.1 }
    );
    
    // For contributions
    const contributionsContainer = contributionsRef.current;
    if (contributionsContainer) {
      const items = contributionsContainer.querySelectorAll('.contribution-item');
      items.forEach((item, index) => {
        item.style.transitionDelay = `${index * 100}ms`;
        observer.observe(item);
      });
    }
    
    // For pending submissions
    const pendingContainer = pendingSubmissionsRef.current;
    if (pendingContainer) {
      const items = pendingContainer.querySelectorAll('.pending-item');
      items.forEach((item, index) => {
        item.style.transitionDelay = `${index * 100}ms`;
        observer.observe(item);
      });
    }
    
    return () => {
      // Clean up contributions
      if (contributionsContainer) {
        const items = contributionsContainer.querySelectorAll('.contribution-item');
        items.forEach(item => {
          observer.unobserve(item);
        });
      }
      
      // Clean up pending submissions
      if (pendingContainer) {
        const items = pendingContainer.querySelectorAll('.pending-item');
        items.forEach(item => {
          observer.unobserve(item);
        });
      }
    };
  }, [activeTab]);
  
  // Dummy data
  const savedPlants = [
    {
      id: 1,
      name: 'Trillium',
      image: trilliumImg,
      status: 'Identified',
      date: '2023-06-15',
      href: '/library/trillium'
    },
    {
      id: 2,
      name: 'Japanese Maple',
      image: japaneseMapleImg,
      status: 'Saved',
      date: '2023-07-22',
      href: '/library/japanese-maple'
    },
    {
      id: 3,
      name: 'Cattail',
      image: cattailImg,
      status: 'Identified',
      date: '2023-08-30',
      href: '/library/cattail'
    }
  ];
  
  const userContributions = [
    { 
      id: 1, 
      type: 'Plant',
      title: 'Western Trillium',
      plant: 'Trillium',
      scientificName: 'Trillium ovatum',
      image: trilliumImg,
      date: '2023-09-12',
      status: 'Approved',
      description: 'Found this beautiful wildflower in a shaded forest area.'
    },
    { 
      id: 2, 
      type: 'Location',
      title: 'Cedar Grove Forest',
      plant: 'Japanese Maple',
      plantType: 'Japanese Maple',
      coordinates: { lat: '45.5231', lng: '-122.6765' },
      image: japaneseMapleImg,
      date: '2023-10-05',
      status: 'Approved',
      description: 'Great spot to find Japanese Maples in the fall. Beautiful colors!'
    },
    {
      id: 3,
      type: 'Plant',
      title: 'Sword Fern',
      plant: 'Sword Fern',
      scientificName: 'Polystichum munitum',
      image: cattailImg,
      date: '2023-10-22',
      status: 'Pending',
      description: 'Common understory plant in Pacific Northwest forests.'
    }
  ];
  
  // Dummy data for pending submissions
  const pendingSubmissions = [
    {
      id: 1,
      title: 'Unknown Wildflower',
      image: trilliumImg,
      status: 'Under Review',
      submissionDate: '2023-10-15',
      description: 'Found this flower in a meadow. Can anyone help identify it?',
      location: 'Sunny Meadows Trail'
    },
    {
      id: 2,
      title: 'Strange Tree Fungus',
      image: japaneseMapleImg,
      status: 'Awaiting Expert',
      submissionDate: '2023-10-20',
      description: 'Growing on a fallen tree in the forest. Has unusual coloration.',
      location: 'Cedar Grove Forest'
    },
    {
      id: 3,
      title: 'Sword Fern',
      image: cattailImg,
      status: 'Under Review',
      submissionDate: '2023-10-22',
      description: 'Common understory plant in Pacific Northwest forests.',
      location: 'Waterfall Gorge'
    }
  ];
  
  // Function to handle card hover effects
  const handleMouseEnter = (e) => {
    const card = e.currentTarget;
    card.style.animation = 'pulse 0.5s ease-in-out';
    
    // Add glow effect to the card's image
    const img = card.querySelector('img');
    if (img) {
      img.style.animation = 'glow 1.5s ease-in-out';
    }
    
    setTimeout(() => {
      card.style.animation = '';
      if (img) {
        img.style.animation = '';
      }
    }, 1500);
  };

  return (
    <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-['HachiMaruPop']">
      {/* Page title */}
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-['Miltonian'] text-[#4A5D41] tracking-wide">
          {user.name}'s Dashboard
        </h1>
        <p className="mt-3 text-lg text-[#8B9D7D]">
          Manage your plants, contributions, and profile
        </p>
      </div>
      
      {/* Main content */}
      <div 
        className="bg-[#E5E1D6] rounded-2xl shadow-sm overflow-hidden transform transition-all duration-500 hover:shadow-lg"
        style={{ animation: 'fadeIn 0.8s ease-out forwards' }}
      >
        <div className="p-6 md:p-8">
          {/* Tabs navigation */}
          <div className="border-b border-[#A3B899] mb-6">
            <div className="flex space-x-8">
              <button
                onClick={() => setActiveTab('profile')}
                className={`py-2 px-1 font-['Mansalva'] transition-all duration-300 border-b-2 ${
                  activeTab === 'profile' 
                    ? 'border-[#8B9D7D] text-[#4A5D41]' 
                    : 'border-transparent text-[#A3B899] hover:text-[#8B9D7D]'
                }`}
              >
                My Profile
              </button>
              <button
                onClick={() => setActiveTab('plants')}
                className={`py-2 px-1 font-['Mansalva'] transition-all duration-300 border-b-2 ${
                  activeTab === 'plants' 
                    ? 'border-[#8B9D7D] text-[#4A5D41]' 
                    : 'border-transparent text-[#A3B899] hover:text-[#8B9D7D]'
                }`}
              >
                Saved Plants
              </button>
              <button
                onClick={() => setActiveTab('pending')}
                className={`py-2 px-1 font-['Mansalva'] transition-all duration-300 border-b-2 ${
                  activeTab === 'pending' 
                    ? 'border-[#8B9D7D] text-[#4A5D41]' 
                    : 'border-transparent text-[#A3B899] hover:text-[#8B9D7D]'
                }`}
              >
                Your Identified Plants
              </button>
              <button
                onClick={() => setActiveTab('contributions')}
                className={`py-2 px-1 font-['Mansalva'] transition-all duration-300 border-b-2 ${
                  activeTab === 'contributions' 
                    ? 'border-[#8B9D7D] text-[#4A5D41]' 
                    : 'border-transparent text-[#A3B899] hover:text-[#8B9D7D]'
                }`}
              >
                Contributions
              </button>
            </div>
          </div>
          
          {/* Profile tab */}
          {activeTab === 'profile' && (
            <div style={{ animation: 'fadeIn 0.5s ease-out forwards' }}>
              <div className="flex flex-col md:flex-row gap-8">
                {/* Profile picture and stats */}
                <div className="w-full md:w-1/3">
                  <div className="bg-[#F5F2EA] rounded-2xl p-6 shadow-sm">
                    <div className="flex flex-col items-center">
                      <div className="w-32 h-32 rounded-full bg-[#A4B58C] overflow-hidden mb-4 border-4 border-[#A4B58C] shadow-md">
                        <div className="w-full h-full bg-[#8B9D7D] flex items-center justify-center">
                          <span className="text-4xl text-[#F5F2EA]">{user.avatar}</span>
                        </div>
                      </div>
                      <h2 className="text-xl font-['Mansalva'] text-[#4A5D41]">{user.name}</h2>
                      <p className="text-sm text-[#8B9D7D] mt-1">@{user.username}</p>
                      <div className="mt-4 w-full">
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-[#4A5D41]">Plants Identified:</span>
                          <span className="font-bold text-[#4A5D41]">24</span>
                        </div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-[#4A5D41]">Locations Added:</span>
                          <span className="font-bold text-[#4A5D41]">12</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-[#4A5D41]">Comments:</span>
                          <span className="font-bold text-[#4A5D41]">36</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Profile details */}
                <div className="w-full md:w-2/3">
                  <div className="bg-[#F5F2EA] rounded-2xl p-6 shadow-sm h-full">
                    <h3 className="text-lg font-['Mansalva'] text-[#4A5D41] mb-4">Profile Information</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-[#8B9D7D] mb-1">Full Name</label>
                        <input
                          type="text"
                          defaultValue={user.name}
                          className="w-full rounded-lg border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                                   focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#8B9D7D] mb-1">Email</label>
                        <input
                          type="email"
                          defaultValue={user.email}
                          className="w-full rounded-lg border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                                   focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#8B9D7D] mb-1">Location</label>
                        <input
                          type="text"
                          defaultValue="Portland, Oregon"
                          className="w-full rounded-lg border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                                   focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-[#8B9D7D] mb-1">Bio</label>
                        <textarea
                          rows="3"
                          className="w-full rounded-lg border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                                   focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none"
                          defaultValue="Plant enthusiast and amateur botanist. I love exploring forests and wetlands to discover new plant species."
                        />
                      </div>
                      <div className="mt-6">
                        <button
                          className="px-6 py-2 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] 
                                   transition-all duration-300 transform hover:scale-105 mr-4"
                        >
                          Update Profile
                        </button>
                        <button
                          className="px-6 py-2 bg-[#D68285] text-[#F3F1EC] rounded-full hover:bg-[#C5676A] 
                                   transition-all duration-300 transform hover:scale-105"
                        >
                          Delete Account
                        </button>
                      </div>
                      
                      {/* Add link to Botanist Dashboard if user has botanist role */}
                      {hasRole('botanist') && (
                        <div className="mt-4">
                          <Link
                            to="/botanist"
                            className="flex items-center text-[#4A5D41] hover:text-[#8B9D7D] transition-colors duration-300"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                            </svg>
                            <span className="font-['Mansalva']">Go to Botanist Dashboard</span>
                          </Link>
                        </div>
                      )}
                      
                      {/* Add link to Admin Dashboard if user has admin role */}
                      {hasRole('admin') && (
                        <div className="mt-4">
                          <Link
                            to="/admin"
                            className="flex items-center text-[#4A5D41] hover:text-[#8B9D7D] transition-colors duration-300"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span className="font-['Mansalva']">Go to Admin Dashboard</span>
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Saved Plants tab */}
          {activeTab === 'plants' && (
            <div style={{ animation: 'fadeIn 0.5s ease-out forwards' }}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedPlants.map((plant) => (
                  <div 
                    key={plant.id} 
                    className="plant-card opacity-100 transition-all duration-500 transform hover:-translate-y-2"
                  >
                    <div className="bg-[#A4B58C] rounded-xl overflow-hidden shadow-sm group hover:shadow-xl transition-all duration-500 transform hover:rotate-1 border border-[#8B9D7D]/20 h-full flex flex-col">
                      <div className="overflow-hidden h-48 relative">
                        <img 
                          src={plant.image} 
                          alt={plant.name}
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 rounded-xl brightness-95 group-hover:brightness-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#4A5D41]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <div className="absolute top-3 right-3">
                          <span className="text-xs text-white px-3 py-1 rounded-full bg-opacity-80 bg-[#4A5D41] whitespace-nowrap flex-shrink-0 transform group-hover:scale-105 transition-all duration-300">
                            {plant.status}
                          </span>
                        </div>
                      </div>
                      <div className="p-4 flex-grow flex flex-col justify-between bg-[#A4B58C] relative z-10">
                        <div>
                          <h3 className="font-['Mansalva'] text-lg text-[#4C3931] group-hover:text-[#4C3931] transition-all duration-300 line-clamp-1">
                            {plant.name}
                          </h3>
                          <div className="flex items-center text-xs text-[#4C3931]/80 mt-2 group-hover:text-[#4C3931] transition-all duration-300">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span>Saved: {plant.date}</span>
                          </div>
                        </div>
                        <div className="mt-4 flex justify-end">
                          <Link 
                            to={plant.href}
                            className="text-[#4C3931] group-hover:text-[#F3F1EC] bg-transparent group-hover:bg-[#4C3931]/70 px-3 py-1 rounded-full text-xs transition-all duration-300 flex items-center"
                          >
                            <span>View Details</span>
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 ml-1" viewBox="0 0 20 20" fill="currentColor">
                              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                            </svg>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              {savedPlants.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-[#4A5D41] font-['Mansalva'] text-lg mb-4">
                    You haven't saved any plants yet.
                  </p>
                  <Link
                    to="/identify"
                    className="px-6 py-2 inline-block bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] 
                             transition-all duration-300 transform hover:scale-105"
                  >
                    Identify Your First Plant
                  </Link>
                </div>
              )}
            </div>
          )}
          
          {/* Contributions tab */}
          {activeTab === 'contributions' && (
            <div 
              ref={contributionsRef}
              style={{ animation: 'fadeIn 0.5s ease-out forwards' }}
            >
              <div className="space-y-6">
                {userContributions.map((contribution) => (
                  <div 
                    key={contribution.id} 
                    className="contribution-item opacity-0 translate-y-4 transition-all duration-500"
                    onMouseEnter={handleMouseEnter}
                  >
                    <div className="flex flex-col md:flex-row bg-[#A4B58C] rounded-xl overflow-hidden shadow-sm group hover:shadow-xl transition-all duration-500 border border-[#8B9D7D]/20">
                      <div className="w-full md:w-1/4 h-48 md:h-auto overflow-hidden relative">
                        <img 
                          src={contribution.image} 
                          alt={contribution.plant}
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 brightness-95 group-hover:brightness-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#4A5D41]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      </div>
                      <div className="p-4 flex-1 bg-[#A4B58C]">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className={`inline-block text-[#F5F2EA] text-xs px-3 py-1 rounded-full mb-2 ${
                              contribution.status === 'Approved' 
                                ? 'bg-[#5E7F4D]' 
                                : contribution.status === 'Pending' 
                                ? 'bg-[#D9A566]'
                                : 'bg-[#4A5D41]'
                            }`}>
                              {contribution.type}
                              {contribution.status && ` • ${contribution.status}`}
                            </div>
                            <h3 className="font-['Mansalva'] text-lg text-[#4C3931] group-hover:text-[#4C3931] transition-all duration-300">
                              {contribution.title || contribution.plant}
                            </h3>
                          </div>
                          <div className="text-xs text-[#4C3931]/80 group-hover:text-[#4C3931]">
                            {contribution.date}
                          </div>
                        </div>
                        
                        {contribution.description && (
                          <div className="mt-2 text-[#4C3931]/90 text-sm">
                            {contribution.description}
                          </div>
                        )}
                        
                        <div className="mt-2 text-sm flex flex-wrap gap-y-2">
                          {contribution.type === 'Plant' && contribution.scientificName && (
                            <div className="mr-4 text-[#4C3931]/80 group-hover:text-[#4C3931] flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              <span>Scientific: {contribution.scientificName}</span>
                            </div>
                          )}
                          
                          {contribution.type === 'Location' && (
                            <>
                              {contribution.coordinates && (
                                <div className="mr-4 text-[#4C3931]/80 group-hover:text-[#4C3931] flex items-center">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                  </svg>
                                  <span>Coordinates: {contribution.coordinates.lat}, {contribution.coordinates.lng}</span>
                                </div>
                              )}
                              
                              {contribution.plantType && (
                                <div className="mr-4 text-[#4C3931]/80 group-hover:text-[#4C3931] flex items-center">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                                  </svg>
                                  <span>Plant type: {contribution.plantType}</span>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                        
                        <div className="mt-4 flex justify-end items-center">
                          {contribution.status === 'Approved' && (
                            <div className="text-xs text-[#5E7F4D] flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <span>Approved by botanist</span>
                            </div>
                          )}
                          
                          {contribution.status === 'Pending' && (
                            <div className="text-xs text-[#D9A566] flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                              <span>Awaiting approval</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Add new contribution CTA */}
                <div className="contribution-item opacity-0 translate-y-4 transition-all duration-500 bg-[#A4B58C]/30 rounded-xl overflow-hidden shadow-sm border-2 border-dashed border-[#A4B58C] p-6 text-center">
                  <p className="text-[#4A5D41] font-['Mansalva'] text-lg mb-4">
                    Share your plant discoveries with the community!
                  </p>
                  <div className="flex justify-center space-x-4">
                    <Link
                      to="/submit-plant"
                      className="px-6 py-2 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] 
                               transition-all duration-300 transform hover:scale-105"
                    >
                      Submit New Plant
                    </Link>
                    <Link
                      to="/submit-location"
                      className="px-6 py-2 bg-[#A4B58C] text-[#F3F1EC] rounded-full hover:bg-[#93A57B] 
                               transition-all duration-300 transform hover:scale-105"
                    >
                      Add Foraging Location
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Pending Submissions tab */}
          {activeTab === 'pending' && (
            <div 
              ref={pendingSubmissionsRef}
              style={{ animation: 'fadeIn 0.5s ease-out forwards' }}
            >
              <div className="space-y-6">
                {/* Combine user identified plants - include both pending and approved */}
                {[...pendingSubmissions, ...userContributions.filter(c => c.type === 'Plant')].map((item) => (
                  <div 
                    key={item.id} 
                    className="pending-item opacity-0 translate-y-4 transition-all duration-500"
                    onMouseEnter={handleMouseEnter}
                  >
                    <div className="flex flex-col md:flex-row bg-[#A4B58C] rounded-xl overflow-hidden shadow-sm group hover:shadow-xl transition-all duration-500 border border-[#8B9D7D]/20">
                      <div className="w-full md:w-1/4 h-48 md:h-auto overflow-hidden relative">
                        <img 
                          src={item.image} 
                          alt={item.title}
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 brightness-95 group-hover:brightness-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#4A5D41]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      </div>
                      <div className="p-4 flex-1 bg-[#A4B58C]">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className={`inline-block text-[#F5F2EA] text-xs px-3 py-1 rounded-full mb-2 ${
                              (item.status === 'Under Review' || item.status === 'Pending')
                                ? 'bg-[#D9A566]' 
                                : item.status === 'Approved'
                                ? 'bg-[#5E7F4D]'
                                : 'bg-[#7A8B6D]'
                            }`}>
                              {item.status === 'Pending' ? 'Under Review' : item.status}
                            </div>
                            <h3 className="font-['Mansalva'] text-lg text-[#4C3931] group-hover:text-[#4C3931] transition-all duration-300">
                              {item.title}
                            </h3>
                          </div>
                          <div className="text-xs text-[#4C3931]/80 group-hover:text-[#4C3931]">
                            Submitted: {item.submissionDate || item.date}
                          </div>
                        </div>
                        
                        <div className="mt-2 text-[#4C3931]/90 text-sm">
                          {item.description}
                        </div>
                        
                        {item.scientificName && (
                          <div className="mt-2 text-sm text-[#4C3931]/80 group-hover:text-[#4C3931] flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            <span>Scientific name: {item.scientificName}</span>
                          </div>
                        )}
                        
                        {item.location && (
                          <div className="mt-2 text-sm text-[#4C3931]/80 group-hover:text-[#4C3931] flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span>{item.location}</span>
                          </div>
                        )}
                        
                        <div className="mt-4 flex justify-between items-center">
                          {(item.status === 'Under Review' || item.status === 'Pending') && (
                            <>
                              <div className="text-sm text-[#4C3931]/70">
                                Expected response within 48 hours
                              </div>
                              <div className="flex space-x-2">
                                <button className="px-3 py-1 text-xs bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] transition-all duration-300">
                                  Edit
                                </button>
                                <button className="px-3 py-1 text-xs border border-[#D9A566] text-[#D9A566] rounded-full hover:bg-[#D9A566] hover:text-[#F3F1EC] transition-all duration-300">
                                  Cancel
                                </button>
                              </div>
                            </>
                          )}
                          
                          {item.status === 'Approved' && (
                            <>
                              <div className="text-sm text-[#4C3931]/70">
                                {/* Empty div to maintain flex layout */}
                              </div>
                              <div className="text-xs text-[#5E7F4D] flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <span>Verified by botanist</span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {/* Add new submission CTA */}
                <div className="pending-item opacity-0 translate-y-4 transition-all duration-500 bg-[#A4B58C]/30 rounded-xl overflow-hidden shadow-sm border-2 border-dashed border-[#A4B58C] p-6 text-center">
                  <p className="text-[#4A5D41] font-['Mansalva'] text-lg mb-4">
                    Want to identify more plants?
                  </p>
                  <div className="flex justify-center">
                    <Link
                      to="/submit-plant"
                      className="px-6 py-2 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] 
                               transition-all duration-300 transform hover:scale-105"
                    >
                      Submit New Plant
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Footer - consistent with other pages */}
      <div className="bg-[#E5E1D6] rounded-2xl shadow-sm overflow-hidden">
        <div className="p-8 text-center">
          <p className="text-[#4A5D41] font-['Miltonian'] transform transition-all duration-500 hover:scale-105">FALLEN FLORA — root your journey in nature</p>
          <div className="flex justify-center space-x-4 mt-4">
            <a href="#" className="text-[#8B9D7D] hover:text-[#7A8B6D] transition-colors duration-300 
                                transform hover:scale-110 hover:rotate-6">
              <span className="sr-only">Instagram</span>
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
              </svg>
            </a>
            <a href="#" className="text-[#8B9D7D] hover:text-[#7A8B6D] transition-colors duration-300 
                                transform hover:scale-110 hover:rotate-6">
              <span className="sr-only">Facebook</span>
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
              </svg>
            </a>
          </div>
          
          <div className="mt-6 flex justify-center space-x-6">
            <Link to="/" className="text-sm text-[#8B9D7D] hover:text-[#7A8B6D]">Home</Link>
            <Link to="/identify" className="text-sm text-[#8B9D7D] hover:text-[#7A8B6D]">Identify</Link>
            <Link to="/map" className="text-sm text-[#8B9D7D] hover:text-[#7A8B6D]">Map</Link>
            <Link to="/plants" className="text-sm text-[#8B9D7D] hover:text-[#7A8B6D]">Plants Library</Link>
          </div>
          
          <p className="mt-6 text-xs text-[#8B9D7D]">
            © {new Date().getFullYear()} Fallen Flora. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
} 