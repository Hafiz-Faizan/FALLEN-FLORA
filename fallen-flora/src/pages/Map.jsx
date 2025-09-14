import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
// Import plant images from assets folder
import trilliumImg from '../assets/trillium.jpg';
import japaneseMapleImg from '../assets/japanese maple.jpg';
import cattailImg from '../assets/cattail.jpg';
import identifyBgImg from '../assets/identify plant bg.jpg';
import emailBgImg from '../assets/email background.jpg';
import { plantData } from '../data/plantData';
import '../styles/fonts.css';

const containerStyle = {
  width: '100%',
  height: '100%',
  borderRadius: '1rem'
};

const center = {
  lat: 31.5204,
  lng: 74.3587
};

const libraries = ['places'];

export default function Map() {
  const [plantType, setPlantType] = useState('');
  const [location, setLocation] = useState('');
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [selectedPlant, setSelectedPlant] = useState(null);
  const plantsContainerRef = useRef(null);
  const mapRef = useRef(null);
  
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries
  });

  const onLoad = useCallback(function callback(map) {
    mapRef.current = map;
    setIsMapLoaded(true);
  }, []);

  const onUnmount = useCallback(function callback() {
    mapRef.current = null;
  }, []);

  // Add a style tag to hide scrollbars and add animations
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      .hide-scrollbar::-webkit-scrollbar {
        display: none;
      }
      .hide-scrollbar {
        -ms-overflow-style: none;
        scrollbar-width: none;
      }
      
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
      
      @keyframes float {
        0% { transform: translateY(0px); }
        50% { transform: translateY(-8px); }
        100% { transform: translateY(0px); }
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);
  
  // Scroll animation for plants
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
    
    const plantsContainer = plantsContainerRef.current;
    if (plantsContainer) {
      const plantCards = plantsContainer.querySelectorAll('.plant-card');
      plantCards.forEach((card, index) => {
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
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    // Handle search functionality
    console.log('Searching for:', { plantType, location });
  };
  
  // Function to handle card hover effects
  const handleMouseEnter = (e) => {
    const card = e.currentTarget;
    card.style.animation = 'pulse 0.5s ease-in-out';
    setTimeout(() => {
      card.style.animation = '';
    }, 500);
  };

  return (
    <div className="container relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-['HachiMaruPop']">
      {/* Page title */}
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-['Miltonian'] text-[#4A5D41] tracking-wide">
          Foraging Map
        </h1>
        <p className="mt-3 text-lg text-[#8B9D7D]">
          Discover and share locations of wild plants in your area
        </p>
        <div className="mt-4">
          <Link to="/submit-location" className="inline-block px-6 py-2.5 bg-[#4A5D41] text-white rounded-full font-['Mansalva'] shadow-md
                 hover:bg-[#3A4D31] transition-all duration-300 transform hover:scale-105 hover:shadow-lg">
            + Share New Foraging Spot
          </Link>
        </div>
      </div>
      
      {/* Main content with search and map */}
      <div 
        className="bg-[#E5E1D6] rounded-2xl shadow-sm overflow-hidden transform transition-all duration-500 hover:shadow-lg"
        style={{ animation: 'fadeIn 0.8s ease-out forwards' }}
      >
        <div className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row gap-6">
            {/* Search section */}
            <div 
              className="bg-[#F5F2EA] rounded-2xl p-6 shadow-sm w-full md:w-1/3 transition-all duration-300 hover:shadow-md"
              style={{ animation: 'slideUp 0.6s ease-out forwards' }}
            >
              <h2 className="text-xl font-['Miltonian'] text-[#4A5D41] mb-4 relative group inline-block">
                Search Foraging Spots
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#8B9D7D] transition-all duration-500 group-hover:w-full"></span>
              </h2>
              
              <form onSubmit={handleSearch}>
                <div className="mb-4 transition-all duration-300 transform hover:translate-x-1">
                  <label htmlFor="plantType" className="block text-sm font-['Mansalva'] text-[#4A5D41] mb-1">
                    Select Plant Type:
                  </label>
                  <div className="relative">
                    <select
                      id="plantType"
                      value={plantType}
                      onChange={(e) => setPlantType(e.target.value)}
                      className="w-full rounded-full border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41] 
                               focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none
                               appearance-none transition-all duration-300 hover:border-[#8B9D7D]"
                    >
                      <option value="">Common edible types</option>
                      <option value="berries">Berries</option>
                      <option value="herbs">Herbs</option>
                      <option value="mushrooms">Mushrooms</option>
                      <option value="nuts">Nuts</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-[#8B9D7D]">
                      <svg className="fill-current h-4 w-4 transition-transform duration-300 ease-in-out transform" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                        <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" fillRule="evenodd"></path>
                      </svg>
                    </div>
                  </div>
                </div>
                
                <div className="mb-4 transition-all duration-300 transform hover:translate-x-1">
                  <label htmlFor="location" className="block text-sm font-['Mansalva'] text-[#4A5D41] mb-1">
                    Enter Location:
                  </label>
                  <input
                    type="text"
                    id="location"
                    placeholder="City, state, or latitude,longitude"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-full border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                             placeholder-[#A3B899] focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none
                             transition-all duration-300 hover:border-[#8B9D7D]"
                  />
                </div>
                
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] 
                           transition-all duration-300 transform hover:scale-105 hover:shadow-md active:scale-95"
                >
                  Search
                </button>
              </form>
            </div>
            
            {/* Map section */}
            <div className="w-full md:w-2/3 h-[500px] rounded-2xl overflow-hidden">
              {!isLoaded ? (
                <div className="w-full h-full bg-gray-200 animate-pulse flex items-center justify-center rounded-2xl">
                  <div className="text-[#8B9D7D] animate-bounce">Loading map...</div>
                </div>
              ) : (
                <GoogleMap
                  mapContainerStyle={containerStyle}
                  center={center}
                  zoom={13}
                  onLoad={onLoad}
                  onUnmount={onUnmount}
                  options={{
                    styles: [
                      {
                        featureType: "poi",
                        elementType: "labels",
                        stylers: [{ visibility: "off" }]
                      }
                    ],
                    disableDefaultUI: false,
                    zoomControl: true,
                    streetViewControl: false,
                    mapTypeControl: false,
                    fullscreenControl: false
                  }}
                >
                  {plantData.map((plant) => (
                    <Marker
                      key={plant.id}
                      position={plant.location}
                      onClick={() => setSelectedPlant(plant)}
                      icon={{
                        url: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
                        scaledSize: new window.google.maps.Size(40, 40)
                      }}
                    />
                  ))}
                  
                  {selectedPlant && (
                    <InfoWindow
                      position={selectedPlant.location}
                      onCloseClick={() => setSelectedPlant(null)}
                    >
                      <div className="p-2 max-w-[200px]">
                        <img 
                          src={selectedPlant.image} 
                          alt={selectedPlant.name}
                          className="w-full h-32 object-cover rounded-lg mb-2"
                        />
                        <h3 className="font-['Mansalva'] text-[#4A5D41] text-lg">{selectedPlant.name}</h3>
                        <p className="text-sm text-[#8B9D7D]">{selectedPlant.description}</p>
                      </div>
                    </InfoWindow>
                  )}
                </GoogleMap>
              )}
            </div>
          </div>
        </div>
      </div>
      
      {/* Nearby plants section */}
      <div 
        className="bg-[#E5E1D6] rounded-2xl shadow-sm overflow-hidden transition-all duration-500 hover:shadow-lg"
        style={{ animation: 'fadeIn 0.8s ease-out forwards', animationDelay: '0.2s', opacity: 0 }}
      >
        <div className="p-6 md:p-8">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-['Miltonian'] text-[#4A5D41] relative group inline-block">
              Nearby Plants
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#8B9D7D] transition-all duration-500 group-hover:w-full"></span>
            </h2>
            
            <Link
              to="/plants"
              className="inline-flex items-center text-[#A3B899] hover:text-[#8B9D7D] transition-colors duration-300"
            >
              View All
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
          
          <div 
            ref={plantsContainerRef}
            className="flex overflow-x-auto gap-6 pb-4 pr-4 relative hide-scrollbar" 
          >
            {plantData.map((plant) => (
              <div 
                key={plant.id} 
                className="flex-none min-w-[200px] plant-card opacity-0 translate-y-4 transition-all duration-500"
                onMouseEnter={handleMouseEnter}
              >
                <div className="bg-[#A4B58C] rounded-2xl overflow-hidden shadow-sm group hover:shadow-md transition-all duration-300 transform hover:-translate-y-1">
                  <div className="rounded-t-2xl overflow-hidden">
                    <img 
                      src={plant.image} 
                      alt={plant.name}
                      className="w-full h-32 object-cover transform group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </div>
                  <div className="p-3">
                    <h3 className="font-['Mansalva'] text-[#4C3931] group-hover:text-[#4C3931] transition-all duration-300">{plant.name}</h3>
                    <div className="flex items-center mt-1">
                      <div className="flex items-center text-xs text-[#4C3931]/80">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span>{plant.distance}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Navigation arrow */}
            <div className="absolute right-0 top-1/2 transform -translate-y-1/2">
              <button 
                className="bg-[#8B9D7D] text-[#F3F1EC] rounded-full w-10 h-10 flex items-center justify-center hover:bg-[#7A8B6D] transition-all duration-300 transform hover:scale-110 shadow-md active:scale-95"
                aria-label="See more plants"
                style={{ animation: 'float 3s infinite ease-in-out' }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Footer - consistent with Home page */}
      <div 
        className="bg-[#F3F1EC] rounded-xl p-6 shadow-md transition-all duration-500 hover:shadow-lg overflow-hidden"
        style={{ animation: 'fadeIn 0.8s ease-out forwards', animationDelay: '0.4s', opacity: 0 }}
      >
        <div className="p-8 text-center">
          <p className="text-[#4A5D41] font-['Miltonian'] transform transition-all duration-500 hover:scale-105">FALLEN FLORA — root your journey in nature</p>
          <div className="flex justify-center space-x-4 mt-4">
            <a 
              href="#" 
              className="text-[#8B9D7D] hover:text-[#7A8B6D] transition-colors duration-300 transform hover:scale-125 hover:rotate-6"
              style={{ animation: 'float 4s infinite ease-in-out' }}
            >
              <span className="sr-only">Instagram</span>
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z" clipRule="evenodd" />
              </svg>
            </a>
            <a 
              href="#" 
              className="text-[#8B9D7D] hover:text-[#7A8B6D] transition-colors duration-300 transform hover:scale-125 hover:rotate-6"
              style={{ animation: 'float 4s infinite ease-in-out', animationDelay: '0.5s' }}
            >
              <span className="sr-only">Facebook</span>
              <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
              </svg>
            </a>
            <a 
              href="#" 
              className="text-[#8B9D7D] hover:text-[#7A8B6D] transition-colors duration-300 transform hover:scale-125 hover:rotate-6"
              style={{ animation: 'float 4s infinite ease-in-out', animationDelay: '1s' }}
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