import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeftIcon } from '@heroicons/react/24/outline';
import plantService from '../services/plantService';
import '../styles/fonts.css';

// Plant data will be fetched from API

export default function PlantLibrary() {
  // Add animation style to the document
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
      }
      
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      
      @keyframes slideUp {
        from { transform: translateY(20px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
      
      @keyframes floatUp {
        0% { transform: translateY(0); }
        50% { transform: translateY(-10px); }
        100% { transform: translateY(0); }
      }
      
      @keyframes shimmer {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }
      
      @keyframes glow {
        0% { box-shadow: 0 0 5px rgba(74, 93, 65, 0.2); }
        50% { box-shadow: 0 0 20px rgba(74, 93, 65, 0.4); }
        100% { box-shadow: 0 0 5px rgba(74, 93, 65, 0.2); }
      }
      
      @keyframes rotateIn {
        from { transform: rotateY(-30deg) translateX(-30px); opacity: 0; }
        to { transform: rotateY(0) translateX(0); opacity: 1; }
      }
      
      @keyframes float {
        0% { transform: translateY(0px); }
        50% { transform: translateY(-8px); }
        100% { transform: translateY(0px); }
      }
      
      .page-transition-enter {
        animation: fadeIn 0.8s ease forwards, slideUp 0.8s ease forwards;
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 0,
    totalItems: 0,
    pageSize: 9
  });
  const [sortBy, setSortBy] = useState('relevance');
  const itemsPerPage = 9;
  const plantsContainerRef = useRef(null);
  const headerRef = useRef(null);
  const searchRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  // Fetch plants from API
  const fetchPlants = async (page = 1, query = '') => {
    try {
      setLoading(true);
      setError(null);
      
      let result;
      if (query.trim()) {
        result = await plantService.searchPlants(query, page, itemsPerPage);
      } else {
        result = await plantService.getPlants(page, itemsPerPage);
      }
      
      if (result.error) {
        setError(result.error);
        setPlants([]);
        setPagination({
          currentPage: 1,
          totalPages: 0,
          totalItems: 0,
          pageSize: itemsPerPage
        });
      } else {
        setPlants(result.plants);
        setPagination(result.pagination);
      }
    } catch (err) {
      console.error('Error fetching plants:', err);
      setError('Failed to load plants. Please try again.');
      setPlants([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle search with debouncing
  const handleSearch = (query) => {
    setSearchQuery(query);
    setCurrentPage(1);
    
    // Clear existing timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    // Set new timeout for debounced search
    searchTimeoutRef.current = setTimeout(() => {
      fetchPlants(1, query);
    }, 500);
  };

  // Handle page change
  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchPlants(page, searchQuery);
  };

  const currentPlants = plants;
  const totalPages = pagination.totalPages;

  // Load initial data
  useEffect(() => {
    fetchPlants(1, '');
  }, []);

  // Animate header on load
  useEffect(() => {
    if (headerRef.current) {
      headerRef.current.classList.add('page-transition-enter');
    }
    
    if (searchRef.current) {
      setTimeout(() => {
        searchRef.current.classList.add('page-transition-enter');
      }, 200);
    }
  }, []);

  // Cleanup search timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  // Scroll animation for plants
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, idx) => {
          if (entry.isIntersecting) {
            // Add random delay for more natural appearance
            const delay = 100 + Math.random() * 300;
            setTimeout(() => {
              entry.target.classList.add('opacity-100', 'transform-none');
              entry.target.classList.remove('opacity-0', 'translate-y-4');
            }, delay);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );
    
    const plantsContainer = plantsContainerRef.current;
    if (plantsContainer) {
      const plantCards = plantsContainer.querySelectorAll('.plant-card');
      plantCards.forEach((card, index) => {
        // Stagger the animation
        card.style.transitionDelay = `${index * 100}ms`;
        observer.observe(card);
      });
    }
    
    return () => {
      if (plantsContainer) {
        const plantCards = plantsContainer.querySelectorAll('.plant-card');
        plantCards.forEach(card => {
          observer.unobserve(card);
        });
      }
    };
  }, [currentPlants]);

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
    <div className="bg-[#E5E1D6] min-h-screen pb-8 font-['HachiMaruPop']">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="bg-[#F3F1EC] rounded-xl p-6 shadow-md transition-all duration-500">
          <div ref={headerRef} className="flex items-center mb-6 opacity-0 translate-y-4 transition-all duration-700">
            <Link to="/" className="mr-4 transform transition-transform duration-300 hover:scale-110 hover:rotate-3">
              <ChevronLeftIcon className="h-8 w-8 text-[#4A5D41] bg-[#A3B899] rounded-full p-1 hover:shadow-lg transition-all" />
            </Link>
            <h1 className="text-3xl text-center flex-grow font-['Miltonian'] text-[#4A5D41] animate-pulse-subtle">
              Explore Plant Community
            </h1>
            <Link to="/submit-plant" className="transform transition-transform duration-300 hover:scale-110">
              <button className="bg-[#4A5D41] text-white px-4 py-2 rounded-full font-['Mansalva'] text-sm flex items-center hover:bg-[#3A4D31] transition-all duration-300 shadow-md hover:shadow-lg">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add Plant
              </button>
            </Link>
          </div>
          
          <div ref={searchRef} className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4 opacity-0 translate-y-4 transition-all duration-700">
            <div className="relative flex-grow max-w-md">
              <input
                type="text"
                className="w-full pl-10 pr-3 py-2 rounded-full border border-[#A3B899] focus:outline-none focus:ring-2 focus:ring-[#8B9D7D] focus:border-[#8B9D7D] text-[#4A5D41] placeholder-[#A3B899] transition-all duration-300 hover:shadow-md"
                placeholder="Search by name or family..."
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                disabled={loading}
              />
              <div className="absolute inset-y-0 left-3 flex items-center">
                <svg className="h-5 w-5 text-[#8B9D7D] transition-all duration-300 transform hover:scale-110" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            <div className="flex items-center">
              <span className="mr-2 text-[#4A5D41] font-['Mansalva']">Sort By:</span>
              <select 
                className="bg-transparent border-b border-[#A3B899] focus:outline-none text-[#4A5D41] font-['HachiMaruPop'] cursor-pointer transition-all duration-300 hover:border-[#4A5D41]"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                disabled={loading}
              >
                <option value="relevance">Relevance</option>
                <option value="name">Name</option>
                <option value="family">Family</option>
              </select>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-[#4A5D41] mb-6 font-['Mansalva'] relative inline-block after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-[#A3B899] after:transform after:scale-x-0 after:transition-transform after:duration-300 hover:after:scale-x-100">
            Plants Library {pagination.totalItems > 0 && `(${pagination.totalItems} plants)`}
          </h2>

          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#4A5D41]"></div>
              <span className="ml-3 text-[#4A5D41] font-['Mansalva']">Loading plants...</span>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-6">
              <div className="flex items-center">
                <svg className="h-6 w-6 text-red-500 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <h3 className="text-red-800 font-['Mansalva'] font-semibold">Error Loading Plants</h3>
                  <p className="text-red-600 font-['HachiMaruPop'] text-sm mt-1">{error}</p>
                  <button 
                    onClick={() => fetchPlants(currentPage, searchQuery)}
                    className="mt-3 bg-red-600 text-white px-4 py-2 rounded-full text-sm hover:bg-red-700 transition-colors duration-300 font-['Mansalva']"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* No Results State */}
          {!loading && !error && plants.length === 0 && (
            <div className="text-center py-12">
              <svg className="mx-auto h-16 w-16 text-[#A3B899] mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <h3 className="text-[#4A5D41] font-['Mansalva'] text-lg mb-2">
                {searchQuery ? `No plants found for "${searchQuery}"` : 'No plants available'}
              </h3>
              <p className="text-[#8B9D7D] font-['HachiMaruPop'] text-sm">
                {searchQuery ? 'Try adjusting your search terms' : 'Please check back later'}
              </p>
              {searchQuery && (
                <button 
                  onClick={() => {
                    setSearchQuery('');
                    fetchPlants(1, '');
                  }}
                  className="mt-4 bg-[#4A5D41] text-white px-6 py-2 rounded-full text-sm hover:bg-[#3A4D31] transition-colors duration-300 font-['Mansalva']"
                >
                  Clear Search
                </button>
              )}
            </div>
          )}

          {/* Plants Grid */}
          {!loading && !error && plants.length > 0 && (
            <div 
              ref={plantsContainerRef}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr"
            >
              {currentPlants.map((plant, index) => (
              <div 
                key={plant.id} 
                className="plant-card opacity-0 translate-y-4 transition-all duration-700"
                onMouseEnter={handleMouseEnter}
                style={{ transitionDelay: `${index * 100}ms` }}
              >
                <div className="bg-[#A4B58C] rounded-xl overflow-hidden shadow-sm group hover:shadow-xl transition-all duration-500 transform hover:-translate-y-2 hover:rotate-1 border border-[#8B9D7D]/20 h-full flex flex-col">
                  <div className="overflow-hidden h-48 relative">
                    <Link to={`/plants/${plant.id}`}>
                      <img 
                        src={plant.image} 
                        alt={plant.name}
                        className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700 rounded-xl brightness-95 group-hover:brightness-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#4A5D41]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    </Link>
                  </div>
                  <div className="p-4 flex-grow flex flex-col justify-between bg-[#A4B58C] relative z-10">
                    <div className="flex justify-between items-center">
                      <h3 className="font-['Mansalva'] text-lg text-[#4C3931] group-hover:text-[#4C3931] transition-all duration-300 line-clamp-1 mr-2">
                        {plant.name}
                      </h3>
                      <span className="text-xs text-white px-3 py-1 rounded-full bg-opacity-80 bg-[#4A5D41] whitespace-nowrap flex-shrink-0 transform group-hover:scale-105 transition-all duration-300">
                        {plant.status}
                      </span>
                    </div>
                    <div className="flex items-center text-xs text-[#4C3931]/80 mt-2 group-hover:text-[#4C3931] transition-all duration-300">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1 flex-shrink-0 group-hover:scale-110 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="line-clamp-1">{plant.family || 'Unknown Family'}</span>
                    </div>
                    <div className="mt-4 flex justify-end">
                      <Link 
                        to={`/plants/${plant.id}`}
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
          )}

          {/* Pagination */}
          {!loading && !error && plants.length > 0 && pagination.totalPages > 1 && (
            <div className="flex justify-center mt-8 space-x-3">
              <button 
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1 || loading}
                className="px-6 py-2 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] disabled:opacity-50 disabled:hover:bg-[#8B9D7D] transition-all duration-300 font-['Mansalva'] shadow-sm hover:shadow-md transform hover:-translate-y-1 active:translate-y-0"
              >
                prev
              </button>
              {Array.from({ length: Math.min(pagination.totalPages, 5) }, (_, i) => {
                let page;
                if (pagination.totalPages <= 5) {
                  page = i + 1;
                } else if (currentPage <= 3) {
                  page = i + 1;
                } else if (currentPage >= pagination.totalPages - 2) {
                  page = pagination.totalPages - 4 + i;
                } else {
                  page = currentPage - 2 + i;
                }
                return (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    disabled={loading}
                    className={`w-8 h-8 flex items-center justify-center rounded-full transition-all duration-300 transform hover:scale-110 active:scale-95 disabled:opacity-50 ${
                      currentPage === page 
                        ? 'bg-[#4A5D41] text-white shadow-md' 
                        : 'text-[#4A5D41] bg-[#E5E1D6] hover:bg-[#D4CFC0] shadow-sm hover:shadow'
                    } font-['Mansalva']`}
                  >
                    {page}
                  </button>
                );
              })}
              <button 
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === pagination.totalPages || loading}
                className="px-6 py-2 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] disabled:opacity-50 disabled:hover:bg-[#8B9D7D] transition-all duration-300 font-['Mansalva'] shadow-sm hover:shadow-md transform hover:-translate-y-1 active:translate-y-0"
              >
                next
              </button>
            </div>
          )}
        </div>

        {/* Enhanced Footer - styled consistently with Map page */}
        <div 
          className="bg-[#F3F1EC] rounded-xl p-6 shadow-md mt-8 transition-all duration-500 hover:shadow-lg overflow-hidden"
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
    </div>
  );
}