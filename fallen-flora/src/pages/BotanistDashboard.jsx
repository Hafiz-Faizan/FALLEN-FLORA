import { useState, useEffect, useRef } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import trilliumImg from '../assets/trillium.jpg';
import japaneseMapleImg from '../assets/japanese maple.jpg';
import cattailImg from '../assets/cattail.jpg';
import '../styles/fonts.css';

export default function BotanistDashboard() {
  const [activeTab, setActiveTab] = useState('pending');
  const [isLoaded, setIsLoaded] = useState(false);
  const pendingIdentificationsRef = useRef(null);
  const reviewedPlantsRef = useRef(null);
  const submissionsRef = useRef(null);
  const { isLoggedIn, user } = useAuth();
  
  // Redirect if not logged in
  if (!isLoggedIn) {
    return <Navigate to="/login" />;
  }
  
  // Check if user is botanist (example check - implement based on your auth system)
  if (!user?.isBotanist) {
    return <Navigate to="/dashboard" />;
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
  
  // Animation for submissions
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
    
    // For pending identifications
    const pendingContainer = pendingIdentificationsRef.current;
    if (pendingContainer) {
      const items = pendingContainer.querySelectorAll('.pending-item');
      items.forEach((item, index) => {
        item.style.transitionDelay = `${index * 100}ms`;
        observer.observe(item);
      });
    }
    
    // For reviewed plants
    const reviewedContainer = reviewedPlantsRef.current;
    if (reviewedContainer) {
      const items = reviewedContainer.querySelectorAll('.reviewed-item');
      items.forEach((item, index) => {
        item.style.transitionDelay = `${index * 100}ms`;
        observer.observe(item);
      });
    }
    
    // For submissions
    const submissionsContainer = submissionsRef.current;
    if (submissionsContainer) {
      const items = submissionsContainer.querySelectorAll('.submission-item');
      items.forEach((item, index) => {
        item.style.transitionDelay = `${index * 100}ms`;
        observer.observe(item);
      });
    }
    
    return () => {
      // Clean up
      if (pendingContainer) {
        const items = pendingContainer.querySelectorAll('.pending-item');
        items.forEach(item => observer.unobserve(item));
      }
      
      if (reviewedContainer) {
        const items = reviewedContainer.querySelectorAll('.reviewed-item');
        items.forEach(item => observer.unobserve(item));
      }
      
      if (submissionsContainer) {
        const items = submissionsContainer.querySelectorAll('.submission-item');
        items.forEach(item => observer.unobserve(item));
      }
    };
  }, [activeTab]);
  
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

  // Dummy data for pending identifications
  const pendingIdentifications = [
    {
      id: 1,
      title: 'Unknown Wildflower',
      image: trilliumImg,
      status: 'Awaiting Review',
      submissionDate: '2023-10-15',
      description: 'Found this flower in a meadow. Can anyone help identify it?',
      location: 'Sunny Meadows Trail',
      submittedBy: 'Alex Johnson'
    },
    {
      id: 2,
      title: 'Strange Tree Fungus',
      image: japaneseMapleImg,
      status: 'Awaiting Review',
      submissionDate: '2023-10-20',
      description: 'Growing on a fallen tree in the forest. Has unusual coloration.',
      location: 'Cedar Grove Forest',
      submittedBy: 'Taylor Smith'
    },
    {
      id: 3,
      title: 'Possible Rare Fern',
      image: cattailImg,
      status: 'Awaiting Review',
      submissionDate: '2023-10-22',
      description: 'This fern looks different from the common types in the area.',
      location: 'Waterfall Gorge',
      submittedBy: 'Morgan Davis'
    }
  ];
  
  // Dummy data for reviewed plants
  const reviewedPlants = [
    {
      id: 1,
      name: 'Western Trillium',
      scientificName: 'Trillium ovatum',
      image: trilliumImg,
      reviewDate: '2023-09-12',
      submittedBy: 'Robin Lee',
      notes: 'Confirmed native species, healthy specimen.'
    },
    {
      id: 2,
      name: 'Japanese Maple',
      scientificName: 'Acer palmatum',
      image: japaneseMapleImg,
      reviewDate: '2023-09-25',
      submittedBy: 'Casey Wilson',
      notes: 'Non-native ornamental species, commonly planted in gardens.'
    },
    {
      id: 3,
      name: 'Common Cattail',
      scientificName: 'Typha latifolia',
      image: cattailImg,
      reviewDate: '2023-10-05',
      submittedBy: 'Jordan Miller',
      notes: 'Native wetland species, important for wildlife habitat.'
    }
  ];
  
  // Dummy data for user submissions
  const userSubmissions = [
    {
      id: 1,
      type: 'Plant',
      title: 'California Poppy',
      image: trilliumImg,
      submissionDate: '2023-10-18',
      description: 'Beautiful orange wildflower found in meadows across the state.',
      scientificName: 'Eschscholzia californica',
      family: 'Papaveraceae',
      submittedBy: 'Jamie Smith',
      status: 'Pending'
    },
    {
      id: 2,
      type: 'Location',
      title: 'Hidden Valley Mushroom Spot',
      image: japaneseMapleImg,
      submissionDate: '2023-10-19',
      description: 'Great foraging location for edible mushrooms in the fall.',
      plantType: 'Chanterelle Mushrooms',
      coordinates: { lat: '45.5231', lng: '-122.6765' },
      submittedBy: 'Riley Johnson',
      status: 'Pending'
    },
    {
      id: 3,
      type: 'Plant',
      title: 'Sword Fern',
      image: cattailImg,
      submissionDate: '2023-10-21',
      description: 'Common understory plant in Pacific Northwest forests.',
      scientificName: 'Polystichum munitum',
      family: 'Dryopteridaceae',
      submittedBy: 'Chris Taylor',
      status: 'Pending'
    }
  ];

  return (
    <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-['HachiMaruPop']">
      {/* Page title */}
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-['Miltonian'] text-[#4A5D41] tracking-wide">
          Botanist Dashboard
        </h1>
        <p className="mt-3 text-lg text-[#8B9D7D]">
          Review submissions and manage plant identifications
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
            <div className="flex space-x-8 overflow-x-auto">
              <button
                onClick={() => setActiveTab('pending')}
                className={`py-2 px-1 font-['Mansalva'] transition-all duration-300 border-b-2 ${
                  activeTab === 'pending' 
                    ? 'border-[#8B9D7D] text-[#4A5D41]' 
                    : 'border-transparent text-[#A3B899] hover:text-[#8B9D7D]'
                }`}
              >
                Pending Identifications
              </button>
              <button
                onClick={() => setActiveTab('reviewed')}
                className={`py-2 px-1 font-['Mansalva'] transition-all duration-300 border-b-2 ${
                  activeTab === 'reviewed' 
                    ? 'border-[#8B9D7D] text-[#4A5D41]' 
                    : 'border-transparent text-[#A3B899] hover:text-[#8B9D7D]'
                }`}
              >
                Reviewed Plants
              </button>
              <button
                onClick={() => setActiveTab('submissions')}
                className={`py-2 px-1 font-['Mansalva'] transition-all duration-300 border-b-2 ${
                  activeTab === 'submissions' 
                    ? 'border-[#8B9D7D] text-[#4A5D41]' 
                    : 'border-transparent text-[#A3B899] hover:text-[#8B9D7D]'
                }`}
              >
                User Submissions
              </button>
              <button
                onClick={() => setActiveTab('stats')}
                className={`py-2 px-1 font-['Mansalva'] transition-all duration-300 border-b-2 ${
                  activeTab === 'stats' 
                    ? 'border-[#8B9D7D] text-[#4A5D41]' 
                    : 'border-transparent text-[#A3B899] hover:text-[#8B9D7D]'
                }`}
              >
                Statistics
              </button>
            </div>
          </div>
          
          {/* Pending Identifications tab */}
          {activeTab === 'pending' && (
            <div 
              ref={pendingIdentificationsRef}
              style={{ animation: 'fadeIn 0.5s ease-out forwards' }}
            >
              <div className="mb-4 flex justify-between items-center">
                <h3 className="text-lg font-['Mansalva'] text-[#4A5D41]">
                  Submissions Awaiting Identification ({pendingIdentifications.length})
                </h3>
                <div className="flex space-x-2">
                  <select 
                    className="rounded-lg border border-[#A3B899] py-1 px-3 bg-white text-[#4A5D41]
                             focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none text-sm"
                  >
                    <option>Sort by Date (Newest)</option>
                    <option>Sort by Date (Oldest)</option>
                    <option>Sort by Location</option>
                  </select>
                  <button 
                    className="px-3 py-1 bg-[#8B9D7D] text-[#F3F1EC] rounded-lg hover:bg-[#7A8B6D] 
                             transition-all duration-300 text-sm flex items-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                    </svg>
                    <span>Filter</span>
                  </button>
                </div>
              </div>
              
              <div className="space-y-6">
                {pendingIdentifications.map((submission) => (
                  <div 
                    key={submission.id} 
                    className="pending-item opacity-0 translate-y-4 transition-all duration-500"
                    onMouseEnter={handleMouseEnter}
                  >
                    <div className="flex flex-col md:flex-row bg-[#A4B58C] rounded-xl overflow-hidden shadow-sm group hover:shadow-xl transition-all duration-500 border border-[#8B9D7D]/20">
                      <div className="w-full md:w-1/4 h-48 md:h-auto overflow-hidden relative">
                        <img 
                          src={submission.image} 
                          alt={submission.title}
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 brightness-95 group-hover:brightness-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#4A5D41]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      </div>
                      <div className="p-4 flex-1 bg-[#A4B58C]">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="inline-block bg-[#D9A566] text-[#F5F2EA] text-xs px-3 py-1 rounded-full mb-2">
                              {submission.status}
                            </div>
                            <h3 className="font-['Mansalva'] text-lg text-[#4C3931] group-hover:text-[#4C3931] transition-all duration-300">
                              {submission.title}
                            </h3>
                          </div>
                          <div className="text-xs text-[#4C3931]/80 group-hover:text-[#4C3931]">
                            Submitted: {submission.submissionDate}
                          </div>
                        </div>
                        
                        <div className="mt-2 text-[#4C3931]/90 text-sm">
                          {submission.description}
                        </div>
                        
                        <div className="mt-2 text-sm flex flex-wrap gap-y-2">
                          <div className="mr-4 text-[#4C3931]/80 group-hover:text-[#4C3931] flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span>{submission.location}</span>
                          </div>
                          <div className="text-[#4C3931]/80 group-hover:text-[#4C3931] flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            <span>Submitted by: {submission.submittedBy}</span>
                          </div>
                        </div>
                        
                        <div className="mt-4 flex justify-end space-x-2">
                          <Link to={`/review/${submission.id}`} className="px-3 py-1 text-xs border border-[#4C3931] text-[#4C3931] rounded-full hover:bg-[#4C3931] hover:text-[#F3F1EC] transition-all duration-300 flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <span>Review</span>
                          </Link>
                          <button className="px-3 py-1 text-xs bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] transition-all duration-300">
                            Identify Plant
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {pendingIdentifications.length === 0 && (
                  <div className="text-center py-8 bg-[#A4B58C]/30 rounded-xl">
                    <p className="text-[#4A5D41] font-['Mansalva'] text-lg mb-4">
                      No pending identifications at the moment.
                    </p>
                    <p className="text-[#8B9D7D]">
                      All plant submissions have been reviewed. Great job!
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* Reviewed Plants tab */}
          {activeTab === 'reviewed' && (
            <div 
              ref={reviewedPlantsRef}
              style={{ animation: 'fadeIn 0.5s ease-out forwards' }}
            >
              <div className="mb-4 flex justify-between items-center">
                <h3 className="text-lg font-['Mansalva'] text-[#4A5D41]">
                  Recently Reviewed Plants ({reviewedPlants.length})
                </h3>
                <div className="flex space-x-2">
                  <select 
                    className="rounded-lg border border-[#A3B899] py-1 px-3 bg-white text-[#4A5D41]
                             focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none text-sm"
                  >
                    <option>Sort by Date (Newest)</option>
                    <option>Sort by Date (Oldest)</option>
                    <option>Sort by Species</option>
                  </select>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {reviewedPlants.map((plant) => (
                  <div 
                    key={plant.id} 
                    className="reviewed-item opacity-0 translate-y-4 transition-all duration-500"
                    onMouseEnter={handleMouseEnter}
                  >
                    <div className="bg-[#A4B58C] rounded-xl overflow-hidden shadow-sm group hover:shadow-xl transition-all duration-500 border border-[#8B9D7D]/20 h-full flex flex-col">
                      <div className="overflow-hidden h-40 relative">
                        <img 
                          src={plant.image} 
                          alt={plant.name}
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 brightness-95 group-hover:brightness-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#4A5D41]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      </div>
                      <div className="p-4 flex-grow flex flex-col justify-between">
                        <div>
                          <div className="inline-block bg-[#4A5D41] text-[#F5F2EA] text-xs px-3 py-1 rounded-full mb-2">
                            Identified
                          </div>
                          <h3 className="font-['Mansalva'] text-lg text-[#4C3931] group-hover:text-[#4C3931] transition-all duration-300">
                            {plant.name}
                          </h3>
                          <p className="text-sm italic text-[#4C3931]/70">
                            {plant.scientificName}
                          </p>
                          <div className="mt-2 text-[#4C3931]/90 text-sm">
                            {plant.notes}
                          </div>
                          <div className="flex items-center text-xs text-[#4C3931]/80 mt-3 gap-x-4">
                            <div className="flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                              <span>Reviewed: {plant.reviewDate}</span>
                            </div>
                            <div className="flex items-center">
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                              </svg>
                              <span>From: {plant.submittedBy}</span>
                            </div>
                          </div>
                        </div>
                        <div className="mt-4 flex justify-end">
                          <Link 
                            to={`/plants/${plant.id}`}
                            className="text-[#4C3931] bg-[#4C3931]/10 hover:bg-[#4C3931]/70 hover:text-[#F3F1EC] px-3 py-1 rounded-full text-xs transition-all duration-300 flex items-center"
                          >
                            <span>View Full Details</span>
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
              
              {reviewedPlants.length === 0 && (
                <div className="text-center py-8 bg-[#A4B58C]/30 rounded-xl">
                  <p className="text-[#4A5D41] font-['Mansalva'] text-lg mb-4">
                    No plants have been reviewed yet.
                  </p>
                </div>
              )}
              
              <div className="mt-6 text-center">
                <button 
                  className="px-4 py-2 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D]
                           transition-all duration-300 text-sm"
                >
                  View All Identified Plants
                </button>
              </div>
            </div>
          )}
          
          {/* User Submissions tab */}
          {activeTab === 'submissions' && (
            <div 
              ref={submissionsRef}
              style={{ animation: 'fadeIn 0.5s ease-out forwards' }}
            >
              <div className="mb-4 flex justify-between items-center">
                <h3 className="text-lg font-['Mansalva'] text-[#4A5D41]">
                  New Plant & Location Submissions ({userSubmissions.length})
                </h3>
                <div className="flex space-x-2">
                  <select 
                    className="rounded-lg border border-[#A3B899] py-1 px-3 bg-white text-[#4A5D41]
                             focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none text-sm"
                  >
                    <option>Sort by Date (Newest)</option>
                    <option>Sort by Date (Oldest)</option>
                    <option>Sort by Type</option>
                  </select>
                  <button 
                    className="px-3 py-1 bg-[#8B9D7D] text-[#F3F1EC] rounded-lg hover:bg-[#7A8B6D] 
                             transition-all duration-300 text-sm flex items-center"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                    </svg>
                    <span>Filter</span>
                  </button>
                </div>
              </div>
              
              <div className="space-y-6">
                {userSubmissions.map((submission) => (
                  <div 
                    key={submission.id} 
                    className="submission-item opacity-0 translate-y-4 transition-all duration-500"
                    onMouseEnter={handleMouseEnter}
                  >
                    <div className="flex flex-col md:flex-row bg-[#A4B58C] rounded-xl overflow-hidden shadow-sm group hover:shadow-xl transition-all duration-500 border border-[#8B9D7D]/20">
                      <div className="w-full md:w-1/4 h-48 md:h-auto overflow-hidden relative">
                        <img 
                          src={submission.image} 
                          alt={submission.title}
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 brightness-95 group-hover:brightness-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#4A5D41]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      </div>
                      <div className="p-4 flex-1 bg-[#A4B58C]">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="inline-block bg-[#D9A566] text-[#F5F2EA] text-xs px-3 py-1 rounded-full mb-2">
                              {submission.type} Submission
                            </div>
                            <h3 className="font-['Mansalva'] text-lg text-[#4C3931] group-hover:text-[#4C3931] transition-all duration-300">
                              {submission.title}
                            </h3>
                          </div>
                          <div className="text-xs text-[#4C3931]/80 group-hover:text-[#4C3931]">
                            Submitted: {submission.submissionDate}
                          </div>
                        </div>
                        
                        <div className="mt-2 text-[#4C3931]/90 text-sm">
                          {submission.description}
                        </div>
                        
                        <div className="mt-2 text-sm flex flex-wrap gap-y-2">
                          {submission.type === 'Plant' && (
                            <>
                              <div className="mr-4 text-[#4C3931]/80 group-hover:text-[#4C3931] flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                                <span>Scientific: {submission.scientificName}</span>
                              </div>
                              <div className="mr-4 text-[#4C3931]/80 group-hover:text-[#4C3931] flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                </svg>
                                <span>Family: {submission.family}</span>
                              </div>
                            </>
                          )}
                          
                          {submission.type === 'Location' && (
                            <>
                              <div className="mr-4 text-[#4C3931]/80 group-hover:text-[#4C3931] flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <span>Coordinates: {submission.coordinates.lat}, {submission.coordinates.lng}</span>
                              </div>
                              <div className="mr-4 text-[#4C3931]/80 group-hover:text-[#4C3931] flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                                </svg>
                                <span>Plant type: {submission.plantType}</span>
                              </div>
                            </>
                          )}
                          
                          <div className="text-[#4C3931]/80 group-hover:text-[#4C3931] flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            <span>Submitted by: {submission.submittedBy}</span>
                          </div>
                        </div>
                        
                        <div className="mt-4 flex justify-end space-x-2">
                          <button className="px-3 py-1 text-xs border border-[#4C3931] text-[#4C3931] rounded-full hover:bg-[#4C3931] hover:text-[#F3F1EC] transition-all duration-300 flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            <span>View</span>
                          </button>
                          <button className="px-3 py-1 text-xs bg-[#5E7F4D] text-[#F3F1EC] rounded-full hover:bg-[#4A5D41] transition-all duration-300">
                            Approve
                          </button>
                          <button className="px-3 py-1 text-xs bg-[#C74747] text-[#F3F1EC] rounded-full hover:bg-[#A13636] transition-all duration-300">
                            Reject
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {userSubmissions.length === 0 && (
                  <div className="text-center py-8 bg-[#A4B58C]/30 rounded-xl">
                    <p className="text-[#4A5D41] font-['Mansalva'] text-lg mb-4">
                      No pending submissions at the moment.
                    </p>
                    <p className="text-[#8B9D7D]">
                      All plant and location submissions have been reviewed. Great job!
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* Statistics tab */}
          {activeTab === 'stats' && (
            <div style={{ animation: 'fadeIn 0.5s ease-out forwards' }}>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                {/* Total reviews stat card */}
                <div className="bg-[#F5F2EA] rounded-xl p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-[#4A5D41] text-sm">Total Reviews</h4>
                      <p className="text-2xl font-['Mansalva'] text-[#4A5D41] mt-1">128</p>
                    </div>
                    <div className="h-12 w-12 bg-[#A4B58C] rounded-full flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="mt-2 text-sm text-[#8B9D7D]">
                    <span className="text-[#4A5D41] font-semibold">↑ 12%</span> from last month
                  </div>
                </div>
                
                {/* Pending submissions stat card */}
                <div className="bg-[#F5F2EA] rounded-xl p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-[#D9A566] text-sm">Pending Submissions</h4>
                      <p className="text-2xl font-['Mansalva'] text-[#D9A566] mt-1">24</p>
                    </div>
                    <div className="h-12 w-12 bg-[#D9A566] rounded-full flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="mt-2 text-sm text-[#8B9D7D]">
                    <span className="text-[#D9A566] font-semibold">↓ 8%</span> from last week
                  </div>
                </div>
                
                {/* Average response time stat card */}
                <div className="bg-[#F5F2EA] rounded-xl p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-[#4A5D41] text-sm">Avg. Response Time</h4>
                      <p className="text-2xl font-['Mansalva'] text-[#4A5D41] mt-1">18 hrs</p>
                    </div>
                    <div className="h-12 w-12 bg-[#A4B58C] rounded-full flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                  <div className="mt-2 text-sm text-[#8B9D7D]">
                    <span className="text-[#4A5D41] font-semibold">↑ 15%</span> faster than last month
                  </div>
                </div>
              </div>
              
              {/* Activity summary */}
              <div className="bg-[#F5F2EA] rounded-xl p-6 shadow-sm mb-6">
                <h3 className="text-lg font-['Mansalva'] text-[#4A5D41] mb-4">
                  Activity Summary
                </h3>
                
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-[#4A5D41]">Native Species Identified</div>
                    <div className="w-2/3">
                      <div className="w-full bg-[#E5E1D6] rounded-full h-2">
                        <div className="bg-[#A4B58C] h-2 rounded-full" style={{ width: '65%' }}></div>
                      </div>
                      <div className="flex justify-between text-xs text-[#8B9D7D] mt-1">
                        <span>0</span>
                        <span>65 plants</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-[#4A5D41]">Invasive Species Flagged</div>
                    <div className="w-2/3">
                      <div className="w-full bg-[#E5E1D6] rounded-full h-2">
                        <div className="bg-[#D68285] h-2 rounded-full" style={{ width: '24%' }}></div>
                      </div>
                      <div className="flex justify-between text-xs text-[#8B9D7D] mt-1">
                        <span>0</span>
                        <span>24 plants</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <div className="text-sm text-[#4A5D41]">Rare Species Documented</div>
                    <div className="w-2/3">
                      <div className="w-full bg-[#E5E1D6] rounded-full h-2">
                        <div className="bg-[#D9A566] h-2 rounded-full" style={{ width: '12%' }}></div>
                      </div>
                      <div className="flex justify-between text-xs text-[#8B9D7D] mt-1">
                        <span>0</span>
                        <span>12 plants</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-sm text-[#8B9D7D]">This Week</div>
                    <div className="text-lg font-semibold text-[#4A5D41]">18</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-[#8B9D7D]">This Month</div>
                    <div className="text-lg font-semibold text-[#4A5D41]">62</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-[#8B9D7D]">User Thank Yous</div>
                    <div className="text-lg font-semibold text-[#4A5D41]">108</div>
                  </div>
                  <div className="text-center">
                    <div className="text-sm text-[#8B9D7D]">Expertise Level</div>
                    <div className="text-lg font-semibold text-[#4A5D41]">Expert</div>
                  </div>
                </div>
              </div>
              
              {/* Upcoming tasks */}
              <div className="bg-[#F5F2EA] rounded-xl p-6 shadow-sm">
                <h3 className="text-lg font-['Mansalva'] text-[#4A5D41] mb-4">
                  Upcoming Tasks
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-center p-3 bg-[#A4B58C]/20 rounded-lg">
                    <div className="h-10 w-10 bg-[#D9A566] rounded-full flex-shrink-0 flex items-center justify-center text-white">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-[#4A5D41] font-medium">Urgent Identifications</h4>
                      <p className="text-xs text-[#8B9D7D]">5 submissions waiting over 48 hours</p>
                    </div>
                    <button className="ml-auto bg-[#A4B58C] text-white text-xs px-3 py-1 rounded-full">
                      Review Now
                    </button>
                  </div>
                  
                  <div className="flex items-center p-3 bg-[#A4B58C]/20 rounded-lg">
                    <div className="h-10 w-10 bg-[#4A5D41] rounded-full flex-shrink-0 flex items-center justify-center text-white">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-[#4A5D41] font-medium">Monthly Report</h4>
                      <p className="text-xs text-[#8B9D7D]">Due in 3 days</p>
                    </div>
                    <button className="ml-auto bg-[#A4B58C] text-white text-xs px-3 py-1 rounded-full">
                      Start Report
                    </button>
                  </div>
                  
                  <div className="flex items-center p-3 bg-[#A4B58C]/20 rounded-lg">
                    <div className="h-10 w-10 bg-[#8B9D7D] rounded-full flex-shrink-0 flex items-center justify-center text-white">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                    </div>
                    <div className="ml-4">
                      <h4 className="text-[#4A5D41] font-medium">Plant Database Update</h4>
                      <p className="text-xs text-[#8B9D7D]">15 new species to be added</p>
                    </div>
                    <button className="ml-auto bg-[#A4B58C] text-white text-xs px-3 py-1 rounded-full">
                      Update
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Footer */}
      <div 
        className="bg-[#F3F1EC] rounded-xl p-6 shadow-md transition-all duration-500 hover:shadow-lg overflow-hidden"
        style={{ animation: 'fadeIn 0.8s ease-out forwards', animationDelay: '0.4s', opacity: 0 }}
      >
        <div className="p-4 text-center">
          <p 
            className="text-[#4A5D41] font-['Miltonian'] transform transition-all duration-500 hover:scale-105"
            style={{ animation: 'float 6s infinite ease-in-out' }}
          >
            FALLEN FLORA — root your journey in nature
          </p>
          
          <div className="flex justify-center space-x-6 mt-6">
            <a 
              href="#" 
              className="text-[#8B9D7D] hover:text-[#7A8B6D] transition-colors duration-300 transform hover:scale-125 hover:rotate-6"
              style={{ animation: 'float 4s infinite ease-in-out', animationDelay: '0.1s' }}
            >
              <span className="sr-only">Instagram</span>
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
              </svg>
            </a>
            <a 
              href="#" 
              className="text-[#8B9D7D] hover:text-[#7A8B6D] transition-colors duration-300 transform hover:scale-125 hover:rotate-6"
              style={{ animation: 'float 4s infinite ease-in-out', animationDelay: '0.3s' }}
            >
              <span className="sr-only">Facebook</span>
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
              </svg>
            </a>
            <a 
              href="#" 
              className="text-[#8B9D7D] hover:text-[#7A8B6D] transition-colors duration-300 transform hover:scale-125 hover:rotate-6"
              style={{ animation: 'float 4s infinite ease-in-out', animationDelay: '0.5s' }}
            >
              <span className="sr-only">Twitter</span>
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
              </svg>
            </a>
          </div>
          
          <div className="mt-6 text-[#4A5D41]/70 text-sm flex justify-center items-center space-x-4">
            <span className="hover:text-[#4A5D41] transition-colors duration-300 cursor-pointer">Contact Us</span>
            <span className="w-1 h-1 rounded-full bg-[#4A5D41]/50"></span>
            <span className="hover:text-[#4A5D41] transition-colors duration-300 cursor-pointer">Privacy Policy</span>
            <span className="w-1 h-1 rounded-full bg-[#4A5D41]/50"></span>
            <span className="hover:text-[#4A5D41] transition-colors duration-300 cursor-pointer">Terms of Service</span>
          </div>
          
          <p className="mt-4 text-[#4A5D41]/60 text-xs">
            © {new Date().getFullYear()} Fallen Flora. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
} 