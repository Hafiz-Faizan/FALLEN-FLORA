import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ChevronLeftIcon, HeartIcon, ShareIcon, BookmarkIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import plantService from '../services/plantService';
import '../styles/fonts.css';

// Add global styles for animations
const addGlobalStyles = () => {
  const styleId = 'plant-details-animations';
  // Check if styles already exist
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      
      @keyframes slideUp {
        from { transform: translateY(20px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
      }
      
      .animate-fadeIn {
        animation: fadeIn 0.5s ease-in-out forwards;
      }
      
      .animate-pulse-subtle {
        animation: pulse 3s ease-in-out infinite;
      }
      
      @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
      }
      
      @keyframes floatUp {
        0% { transform: translateY(0); }
        50% { transform: translateY(-8px); }
        100% { transform: translateY(0); }
      }
      
      @keyframes shimmer {
        0% { background-position: -80vw 0; }
        100% { background-position: 80vw 0; }
      }
      
      .animate-shimmer {
        background: linear-gradient(100deg, 
          rgba(255, 255, 255, 0) 20%, 
          rgba(255, 255, 255, 0.2) 50%, 
          rgba(255, 255, 255, 0) 80%);
        background-size: 200% 100%;
        background-repeat: no-repeat;
        animation: shimmer 3s infinite;
      }
      
      .hover-float:hover {
        animation: floatUp 2s ease-in-out infinite;
      }
      
      .card-grow {
        transition: transform 0.3s, box-shadow 0.3s;
      }
      
      .card-grow:hover {
        transform: translateY(-5px) scale(1.01);
        box-shadow: 0 10px 20px rgba(0, 0, 0, 0.1);
      }
      
      .characteristic-tag {
        transition: all 0.2s ease;
        position: relative;
        overflow: hidden;
      }
      
      .characteristic-tag:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
      }
      
      .characteristic-tag::after {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
        transform: translateX(-100%);
      }
      
      .characteristic-tag:hover::after {
        transform: translateX(100%);
        transition: transform 0.6s ease;
      }
    `;
    document.head.appendChild(style);
  }
};

export default function PlantDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [plant, setPlant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [isFavorite, setIsFavorite] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const headerRef = useRef(null);
  const contentRef = useRef(null);

  // Fetch plant details from API
  const fetchPlantDetails = async (plantId) => {
    try {
      setLoading(true);
      setError(null);
      
      // Try to get plant details first
      let result = await plantService.getPlantDetails(plantId);
      
      // If no plant found, try species endpoint
      if (!result.plant) {
        result = await plantService.getSpeciesDetails(plantId);
      }
      
      if (result.plant || result.species) {
        setPlant(result.plant || result.species);
      } else {
        setError(result.error || 'Plant not found');
      }
    } catch (err) {
      console.error('Error fetching plant details:', err);
      setError(err.message || 'Failed to load plant details');
    } finally {
      setLoading(false);
    }
  };
  
  // Data will be fetched from Trefle API

  useEffect(() => {
    // Add global animation styles
    addGlobalStyles();
    
    // Fetch plant data from API
    if (id) {
      fetchPlantDetails(id);
    }
    
    // Add scroll event listener
    const handleScroll = () => {
      const elements = document.querySelectorAll('.scroll-animate');
      elements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        const isVisible = rect.top < window.innerHeight - 100;
        if (isVisible) {
          el.classList.add('opacity-100', 'translate-y-0');
          el.classList.remove('opacity-0', 'translate-y-8');
        }
      });
    };
    
    window.addEventListener('scroll', handleScroll);
    setTimeout(handleScroll, 300); // Initial check
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [id]);
  
  // Add animations on load
  useEffect(() => {
    // Check if headerRef and contentRef exist
    if (headerRef.current) {
      headerRef.current.classList.add('opacity-100', 'translate-y-0');
    }
    
    if (contentRef.current) {
      setTimeout(() => {
        contentRef.current.classList.add('opacity-100', 'translate-y-0');
      }, 200);
    }
  }, [plant]);
  
  // Function to handle tab clicks
  const handleTabClick = (tab) => {
    setActiveTab(tab);
  };
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#F3F1EC] to-[#E8E6E1] font-['HachiMaruPop']">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-8 min-h-[60vh] flex items-center justify-center shadow-xl">
            <div className="text-center">
              <div className="w-20 h-20 border-4 border-[#8B9D7D] border-t-transparent rounded-full mx-auto animate-spin mb-6"></div>
              <div className="space-y-2">
                <div className="h-4 bg-[#A4B58C]/30 rounded animate-pulse w-48 mx-auto"></div>
                <div className="h-3 bg-[#A4B58C]/20 rounded animate-pulse w-32 mx-auto"></div>
              </div>
          
          {/* Right column - Detailed information */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-lg transition-all duration-500 hover:shadow-xl overflow-hidden">
              {/* Tabs navigation */}
              <div className="border-b border-[#E5E1D6]">
                <div className="flex px-6 pt-6 space-x-8">
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`py-3 px-1 font-['Mansalva'] text-lg transition-all duration-300 border-b-3 ${
                      activeTab === 'overview' 
                        ? 'border-[#4A5D41] text-[#4A5D41]' 
                        : 'border-transparent text-[#8B9D7D] hover:text-[#4A5D41] hover:border-[#A3B899]'
                    }`}
                  >
                    Overview
                  </button>
                  <button
                    onClick={() => setActiveTab('details')}
                    className={`py-3 px-1 font-['Mansalva'] text-lg transition-all duration-300 border-b-3 ${
                      activeTab === 'details' 
                        ? 'border-[#4A5D41] text-[#4A5D41]' 
                        : 'border-transparent text-[#8B9D7D] hover:text-[#4A5D41] hover:border-[#A3B899]'
                    }`}
                  >
                    Details
                  </button>
                  <button
                    onClick={() => setActiveTab('taxonomy')}
                    className={`py-3 px-1 font-['Mansalva'] text-lg transition-all duration-300 border-b-3 ${
                      activeTab === 'taxonomy' 
                        ? 'border-[#4A5D41] text-[#4A5D41]' 
                        : 'border-transparent text-[#8B9D7D] hover:text-[#4A5D41] hover:border-[#A3B899]'
                    }`}
                  >
                    Taxonomy
                  </button>
                </div>
              </div>
              
              {/* Tab content */}
              <div className="p-8">
                {/* Overview tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-8 animate-fadeIn">
                    {/* Main description */}
                    <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-100">
                      <h2 className="text-2xl font-['Mansalva'] text-[#4A5D41] mb-4 flex items-center">
                        <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        About This Plant
                      </h2>
                      <div className="bg-gradient-to-r from-[#F8F6F0] to-[#F3F1EC] p-6 rounded-xl">
                        <p className="text-[#4C3931] leading-relaxed text-lg">
                          {plant?.main_species?.bibliography || plant?.bibliography || 
                           `${plant?.common_name || 'This plant'} is a member of the ${plant?.family?.name || plant?.main_species?.family?.name || plant?.family || plant?.main_species?.family || 'unknown'} family. ` +
                           `Known scientifically as ${plant?.scientific_name || 'unknown species'}, it represents an important part of our natural biodiversity.`}
                        </p>
                      </div>
                    </div>

                    {/* Key characteristics */}
                    <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-200">
                      <h2 className="text-2xl font-['Mansalva'] text-[#4A5D41] mb-4 flex items-center">
                        <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Key Information
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white border border-[#E5E1D6] rounded-xl p-6 hover:shadow-md transition-shadow duration-300">
                          <h3 className="font-['Mansalva'] text-[#4A5D41] text-lg mb-3">Classification</h3>
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-[#8B9D7D]">Status:</span>
                              <span className="text-[#4C3931] font-medium">{plant?.main_species?.status || plant?.status || 'Unknown'}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-[#8B9D7D]">Rank:</span>
                              <span className="text-[#4C3931] font-medium">{plant?.main_species?.rank || 'Species'}</span>
                            </div>
                            {plant?.slug && (
                              <div className="flex justify-between">
                                <span className="text-[#8B9D7D]">ID:</span>
                                <span className="text-[#4C3931] font-medium font-mono text-sm">{plant?.slug}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="bg-white border border-[#E5E1D6] rounded-xl p-6 hover:shadow-md transition-shadow duration-300">
                          <h3 className="font-['Mansalva'] text-[#4A5D41] text-lg mb-3">Distribution</h3>
                          <div className="space-y-2">
                            {plant?.main_species?.distribution ? (
                              <p className="text-[#4C3931]">{plant?.main_species?.distribution}</p>
                            ) : (
                              <p className="text-[#8B9D7D] italic">Distribution information not available</p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Images gallery */}
                    {plant?.main_species?.images && plant?.main_species?.images.length > 0 && (
                      <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-300">
                        <h2 className="text-2xl font-['Mansalva'] text-[#4A5D41] mb-4 flex items-center">
                          <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          Additional Images
                        </h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          {plant?.main_species?.images.slice(0, 6).map((image, index) => (
                            <div key={index} className="relative group overflow-hidden rounded-lg">
                              <img 
                                src={image.image_url} 
                                alt={`${plant?.common_name} - Image ${index + 1}`}
                                className="w-full h-32 object-cover transition-transform duration-300 group-hover:scale-110"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                {/* Details tab */}
                {activeTab === 'details' && (
                  <div className="space-y-8 animate-fadeIn">
                    {/* Flower information */}
                    {plant?.main_species?.flower && (
                      <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-100">
                        <h2 className="text-2xl font-['Mansalva'] text-[#4A5D41] mb-4 flex items-center">
                          <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                          Flower Details
                        </h2>
                        <div className="bg-gradient-to-r from-[#F8F6F0] to-[#F3F1EC] p-6 rounded-xl">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {Object.entries(plant?.main_species?.flower || {}).map(([key, value]) => (
                              <div key={key} className="">
                                <h4 className="font-['Mansalva'] text-[#4A5D41] capitalize mb-2">{key.replace('_', ' ')}</h4>
                                <p className="text-[#4C3931]">{value || 'Not specified'}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Scientific information */}
                    <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-200">
                      <h2 className="text-2xl font-['Mansalva'] text-[#4A5D41] mb-4 flex items-center">
                        <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        Scientific Information
                      </h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white border border-[#E5E1D6] rounded-xl p-6">
                          <h3 className="font-['Mansalva'] text-[#4A5D41] text-lg mb-4">Publication Details</h3>
                          <div className="space-y-3">
                            {plant?.year && (
                              <div>
                                <span className="text-[#8B9D7D] font-medium">Year: </span>
                                <span className="text-[#4C3931]">{plant?.year}</span>
                              </div>
                            )}
                            {plant?.author && (
                              <div>
                                <span className="text-[#8B9D7D] font-medium">Author: </span>
                                <span className="text-[#4C3931]">{plant?.author}</span>
                              </div>
                            )}
                            {plant?.main_species?.year && plant?.main_species?.year !== plant?.year && (
                              <div>
                                <span className="text-[#8B9D7D] font-medium">Species Year: </span>
                                <span className="text-[#4C3931]">{plant?.main_species?.year}</span>
                              </div>
                            )}
                            {plant?.main_species?.author && plant?.main_species?.author !== plant?.author && (
                              <div>
                                <span className="text-[#8B9D7D] font-medium">Species Author: </span>
                                <span className="text-[#4C3931]">{plant?.main_species?.author}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="bg-white border border-[#E5E1D6] rounded-xl p-6">
                          <h3 className="font-['Mansalva'] text-[#4A5D41] text-lg mb-4">Identifiers</h3>
                          <div className="space-y-3">
                            <div>
                              <span className="text-[#8B9D7D] font-medium">Plant ID: </span>
                              <span className="text-[#4C3931] font-mono text-sm">{plant?.id}</span>
                            </div>
                            {plant?.main_species?.id && (
                              <div>
                                <span className="text-[#8B9D7D] font-medium">Species ID: </span>
                                <span className="text-[#4C3931] font-mono text-sm">{plant?.main_species?.id}</span>
                              </div>
                            )}
                            <div>
                              <span className="text-[#8B9D7D] font-medium">Slug: </span>
                              <span className="text-[#4C3931] font-mono text-sm">{plant?.slug}</span>
                            </div>
                            {plant?.main_species?.slug && plant?.main_species?.slug !== plant?.slug && (
                              <div>
                                <span className="text-[#8B9D7D] font-medium">Species Slug: </span>
                                <span className="text-[#4C3931] font-mono text-sm">{plant?.main_species?.slug}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Bibliography */}
                    {(plant?.bibliography || plant?.main_species?.bibliography) && (
                      <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-300">
                        <h2 className="text-2xl font-['Mansalva'] text-[#4A5D41] mb-4 flex items-center">
                          <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                          Bibliography
                        </h2>
                        <div className="bg-[#F8F6F0] p-6 rounded-xl">
                          <p className="text-[#4C3931] text-sm leading-relaxed font-mono">
                            {plant?.bibliography || plant?.main_species?.bibliography}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                {/* Taxonomy tab */}
                {activeTab === 'taxonomy' && (
                  <div className="space-y-8 animate-fadeIn">
                    <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-100">
                      <h2 className="text-2xl font-['Mansalva'] text-[#4A5D41] mb-6 flex items-center">
                        <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                        Taxonomic Classification
                      </h2>
                      
                      <div className="bg-gradient-to-br from-[#F8F6F0] to-[#F3F1EC] p-8 rounded-2xl">
                        <div className="space-y-6">
                          {[
                            { label: 'Kingdom', value: 'Plantae', level: 1 },
                            { label: 'Family', value: plant?.family?.name || plant?.main_species?.family?.name || plant?.family || plant?.main_species?.family, level: 2 },
                            { label: 'Genus', value: plant?.genus?.name || plant?.main_species?.genus?.name || plant?.genus || plant?.main_species?.genus, level: 3 },
                            { label: 'Species', value: plant?.scientific_name || plant?.main_species?.scientific_name, level: 4 }
                          ].map((item, index) => (
                            item.value && (
                              <div 
                                key={item.label} 
                                className={`flex items-center justify-between p-4 bg-white rounded-xl shadow-sm border-l-4 border-[#A4B58C] transform transition-all duration-500 hover:scale-105`}
                                style={{ animationDelay: `${index * 150}ms` }}
                              >
                                <div className="flex items-center">
                                  <div className={`w-3 h-3 rounded-full bg-[#A4B58C] mr-4 opacity-${100 - (item.level * 15)}`}></div>
                                  <div>
                                    <p className="text-[#8B9D7D] font-medium text-sm uppercase tracking-wide">{item.label}</p>
                                    <p className="text-[#4A5D41] font-['Mansalva'] text-lg">{item.value}</p>
                                  </div>
                                </div>
                                <div className="text-[#A3B899]">
                                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                  </svg>
                                </div>
                              </div>
                            )
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Additional taxonomic information */}
                    <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-200">
                      <h2 className="text-2xl font-['Mansalva'] text-[#4A5D41] mb-4">Additional Information</h2>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white border border-[#E5E1D6] rounded-xl p-6">
                          <h3 className="font-['Mansalva'] text-[#4A5D41] text-lg mb-4">Common Names</h3>
                          <div className="space-y-2">
                            <div className="flex items-center">
                              <span className="w-2 h-2 bg-[#A4B58C] rounded-full mr-3"></span>
                              <span className="text-[#4C3931]">{plant?.common_name || 'Not available'}</span>
                            </div>
                            {plant?.main_species?.common_name && plant?.main_species?.common_name !== plant?.common_name && (
                              <div className="flex items-center">
                                <span className="w-2 h-2 bg-[#8B9D7D] rounded-full mr-3"></span>
                                <span className="text-[#4C3931]">{plant?.main_species?.common_name}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="bg-white border border-[#E5E1D6] rounded-xl p-6">
                          <h3 className="font-['Mansalva'] text-[#4A5D41] text-lg mb-4">Status & Rank</h3>
                          <div className="space-y-3">
                            <div>
                              <span className="text-[#8B9D7D] font-medium">Status: </span>
                              <span className="px-3 py-1 bg-[#A4B58C] text-white rounded-full text-sm">
                                {plant?.main_species?.status || plant?.status || 'Unknown'}
                              </span>
                            </div>
                            <div>
                              <span className="text-[#8B9D7D] font-medium">Rank: </span>
                              <span className="text-[#4C3931]">{plant?.main_species?.rank || 'Species'}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* External links */}
                    {plant?.links && Object.keys(plant?.links).length > 0 && (
                      <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-300">
                        <h2 className="text-2xl font-['Mansalva'] text-[#4A5D41] mb-4">External Resources</h2>
                        <div className="bg-[#F8F6F0] p-6 rounded-xl">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {Object.entries(plant?.links).map(([key, value]) => (
                              <a 
                                key={key}
                                href={value}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center justify-between p-3 bg-white rounded-lg hover:bg-[#A4B58C] hover:text-white transition-all duration-300 group"
                              >
                                <span className="font-['Mansalva'] capitalize">{key.replace('_', ' ')}</span>
                                <svg className="w-4 h-4 transform transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                              </a>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
              <p className="mt-6 text-[#4A5D41] font-['Mansalva'] text-lg">Loading plant information...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  if (error && !loading) {
    return (
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-['HachiMaruPop']">
        <div className="bg-[#F3F1EC] rounded-xl p-8 text-center">
          <div className="flex items-center justify-center mb-4">
            <svg className="h-12 w-12 text-red-500 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-3xl font-['Miltonian'] text-[#4A5D41] mb-4">
            {error === 'Plant not found' ? 'Plant Not Found' : 'Error Loading Plant'}
          </h1>
          <p className="text-[#8B9D7D] mb-6">
            {error === 'Plant not found' 
              ? "We couldn't find the plant you're looking for." 
              : error
            }
          </p>
          <div className="space-x-4">
            <button 
              onClick={() => fetchPlantDetails(id)}
              className="px-6 py-2 bg-[#4A5D41] text-white rounded-full hover:bg-[#3A4D31] transition-all duration-300 font-['Mansalva']"
            >
              Try Again
            </button>
            <Link 
              to="/plants" 
              className="px-6 py-2 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] transition-all duration-300 font-['Mansalva']"
            >
              Return to Plant Library
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!plant && !loading && !error) {
    return (
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-['HachiMaruPop']">
        <div className="bg-[#F3F1EC] rounded-xl p-8 text-center">
          <h1 className="text-3xl font-['Miltonian'] text-[#4A5D41] mb-4">Plant Not Found</h1>
          <p className="text-[#8B9D7D] mb-6">We couldn't find the plant you're looking for.</p>
          <Link to="/plants" className="px-6 py-2 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] transition-all duration-300 font-['Mansalva']">
            Return to Plant Library
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#E5E1D6] min-h-screen pb-8 font-['HachiMaruPop']">
      <div className="w-full px-4 sm:px-6 lg:px-8 pt-6">

        
        {/* Header with action buttons */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate(-1)}
              className="flex items-center text-[#8B9D7D] hover:text-[#4A5D41] transition-colors duration-300 group"
            >
              <ChevronLeftIcon className="h-5 w-5 mr-1 transform transition-transform duration-300 group-hover:-translate-x-1" />
              <span className="font-['Mansalva']">Back</span>
            </button>
          </div>
          <div className="flex items-center space-x-3">
            <button 
              onClick={() => setIsFavorite(!isFavorite)}
              className="p-2 rounded-full bg-white shadow-md hover:shadow-lg transition-all duration-300 group"
            >
              {isFavorite ? (
                <HeartSolidIcon className="h-5 w-5 text-red-500 animate-pulse" />
              ) : (
                <HeartIcon className="h-5 w-5 text-[#8B9D7D] group-hover:text-red-500 transition-colors duration-300" />
              )}
            </button>
            <button className="p-2 rounded-full bg-white shadow-md hover:shadow-lg transition-all duration-300 group">
              <ShareIcon className="h-5 w-5 text-[#8B9D7D] group-hover:text-[#4A5D41] transition-colors duration-300" />
            </button>
            <button className="p-2 rounded-full bg-white shadow-md hover:shadow-lg transition-all duration-300 group">
              <BookmarkIcon className="h-5 w-5 text-[#8B9D7D] group-hover:text-[#4A5D41] transition-colors duration-300" />
            </button>
          </div>
        </div>

        {/* Main content */}
        <div 
          ref={contentRef}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8 opacity-0 translate-y-4 transition-all duration-700"
        >
          {/* Left column - Plant image and key info */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-500 hover:shadow-xl card-grow group sticky top-8">
              {/* Plant image */}
              <div className="relative overflow-hidden">
                {plant?.image_url ? (
                  <img 
                    src={plant?.image_url} 
                    alt={plant?.common_name || plant?.name || 'Plant'}
                    className="w-full h-80 object-cover transition-transform duration-700 group-hover:scale-110"
                    onLoad={() => setImageLoaded(true)}
                  />
                ) : (
                  <div className="w-full h-80 bg-gradient-to-br from-[#F3F1EC] to-[#E8E5DC] flex items-center justify-center">
                    <div className="text-center text-[#8B9D7D]">
                      <svg className="mx-auto h-20 w-20 mb-4 animate-pulse" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <p className="font-['Mansalva'] text-lg">No Image Available</p>
                    </div>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="absolute top-4 right-4">
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/90 text-[#4A5D41] backdrop-blur-sm animate-shimmer">
                    {plant?.main_species?.status || plant?.status || 'Unknown Status'}
                  </span>
                </div>
              </div>
              
              {/* Plant key info */}
              <div className="p-6 space-y-6">
                <div>
                  <h1 className="text-3xl font-['Mansalva'] text-[#4A5D41] mb-2 transform transition-all duration-300 hover:text-[#3E4A3F]">
                    {plant?.common_name || plant?.name || 'Unknown Plant'}
                  </h1>
                  <p className="text-lg italic text-[#8B9D7D] mb-3 transition-all duration-300 hover:text-[#7A8B6D]">
                    {plant?.scientific_name || 'Scientific name not available'}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="bg-[#F8F6F0] p-3 rounded-lg">
                      <p className="text-[#A3B899] font-medium mb-1">Family</p>
                      <p className="text-[#4A5D41] font-['Mansalva']">{plant?.family?.name || plant?.main_species?.family?.name || plant?.family || plant?.main_species?.family || 'Unknown'}</p>
                    </div>
                    <div className="bg-[#F8F6F0] p-3 rounded-lg">
                      <p className="text-[#A3B899] font-medium mb-1">Genus</p>
                      <p className="text-[#4A5D41] font-['Mansalva']">{plant?.genus?.name || plant?.main_species?.genus?.name || plant?.genus || plant?.main_species?.genus || 'Unknown'}</p>
                    </div>
                    {plant?.year && (
                      <div className="bg-[#F8F6F0] p-3 rounded-lg">
                        <p className="text-[#A3B899] font-medium mb-1">Year</p>
                        <p className="text-[#4A5D41] font-['Mansalva']">{plant?.year}</p>
                      </div>
                    )}
                    {plant?.author && (
                      <div className="bg-[#F8F6F0] p-3 rounded-lg">
                        <p className="text-[#A3B899] font-medium mb-1">Author</p>
                        <p className="text-[#4A5D41] font-['Mansalva'] text-xs">{plant?.author}</p>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="border-t border-[#A3B899]/30 pt-4">
                  <h3 className="text-sm font-medium text-[#4A5D41] mb-3 font-['Mansalva']">Quick Actions</h3>
                  <div className="space-y-2">
                    <Link 
                      to="/map" 
                      className="flex items-center justify-between p-3 bg-[#A4B58C] hover:bg-[#96A67F] rounded-lg transition-colors duration-300 group"
                    >
                      <span className="text-white font-['Mansalva']">View on Map</span>
                      <svg className="w-4 h-4 text-white transform transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                    <Link 
                      to="/plants" 
                      className="flex items-center justify-between p-3 bg-[#8B9D7D] hover:bg-[#7A8B6D] rounded-lg transition-colors duration-300 group"
                    >
                      <span className="text-white font-['Mansalva']">Browse Similar</span>
                      <svg className="w-4 h-4 text-white transform transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Right column - Detailed information */}
          <div className="md:col-span-2">
            <div className="bg-[#A4B58C] rounded-xl shadow-md transition-all duration-500 hover:shadow-lg overflow-hidden card-grow">
              {/* Tabs navigation */}
              <div className="border-b border-[#4C3931]/20 mb-4">
                <div className="flex px-6 pt-4 space-x-8">
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`py-2 px-1 font-['Mansalva'] transition-all duration-300 border-b-2 ${
                      activeTab === 'overview' 
                        ? 'border-[#3E4A3F] text-[#3E4A3F]' 
                        : 'border-transparent text-[#3E4A3F]/70 hover:text-[#3E4A3F]'
                    }`}
                  >
                    Overview
                  </button>
                  <button
                    onClick={() => setActiveTab('details')}
                    className={`py-2 px-1 font-['Mansalva'] transition-all duration-300 border-b-2 ${
                      activeTab === 'details' 
                        ? 'border-[#3E4A3F] text-[#3E4A3F]' 
                        : 'border-transparent text-[#3E4A3F]/70 hover:text-[#3E4A3F]'
                    }`}
                  >
                    Details
                  </button>
                  <button
                    onClick={() => setActiveTab('taxonomy')}
                    className={`py-2 px-1 font-['Mansalva'] transition-all duration-300 border-b-2 ${
                      activeTab === 'taxonomy' 
                        ? 'border-[#3E4A3F] text-[#3E4A3F]' 
                        : 'border-transparent text-[#3E4A3F]/70 hover:text-[#3E4A3F]'
                    }`}
                  >
                    Taxonomy
                  </button>
                </div>
              </div>
              
              {/* Tab content */}
              <div className="p-6 pb-8 text-[#4C3931]">
                {/* Overview tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-100">
                      <h2 className="text-xl font-['Mansalva'] text-[#3E4A3F] mb-3">Description</h2>
                      <p className="text-[#4C3931] leading-relaxed">
                        {plant?.description || plant?.observations || 'No description available for this plant.'}
                      </p>
                    </div>
                    
                    {(plant?.edible !== undefined || plant?.vegetable !== undefined || plant?.toxicity) && (
                      <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-200">
                        <h2 className="text-xl font-['Mansalva'] text-[#3E4A3F] mb-3">Key Properties</h2>
                        <div className="flex flex-wrap gap-2">
                          {plant?.edible && (
                            <span className="px-4 py-2 bg-green-100 text-green-800 rounded-full text-sm border border-green-200 font-medium">
                              🌿 Edible
                            </span>
                          )}
                          {plant?.vegetable && (
                            <span className="px-4 py-2 bg-blue-100 text-blue-800 rounded-full text-sm border border-blue-200 font-medium">
                              🥬 Vegetable
                            </span>
                          )}
                          {plant?.toxicity && (
                            <span className="px-4 py-2 bg-red-100 text-red-800 rounded-full text-sm border border-red-200 font-medium">
                              ⚠️ {plant?.toxicity}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {(plant?.duration || plant?.growth_months || plant?.flower_months) && (
                      <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-300">
                        <h2 className="text-xl font-['Mansalva'] text-[#3E4A3F] mb-3">Growth Information</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {plant?.duration && (
                            <div className="bg-[#F8F6F0] p-4 rounded-lg">
                              <h4 className="font-['Mansalva'] text-[#4A5D41] mb-2">Duration</h4>
                              <p className="text-[#4C3931] text-sm">{plant?.duration}</p>
                            </div>
                          )}
                          {plant?.growth_months && (
                            <div className="bg-[#F8F6F0] p-4 rounded-lg">
                              <h4 className="font-['Mansalva'] text-[#4A5D41] mb-2">Growth Period</h4>
                              <p className="text-[#4C3931] text-sm">{plant?.growth_months}</p>
                            </div>
                          )}
                          {plant?.flower_months && (
                            <div className="bg-[#F8F6F0] p-4 rounded-lg">
                              <h4 className="font-['Mansalva'] text-[#4A5D41] mb-2">Flowering Period</h4>
                              <p className="text-[#4C3931] text-sm">{plant?.flower_months}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                {/* Details tab */}
                {activeTab === 'details' && (
                  <div className="space-y-6 animate-fadeIn">
                    {(plant?.complete_data || plant?.main_species) && (
                      <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-100">
                        <h2 className="text-xl font-['Mansalva'] text-[#3E4A3F] mb-3">Detailed Information</h2>
                        <div className="space-y-4">
                          {plant?.complete_data && (
                            <div className="bg-[#F8F6F0] p-4 rounded-lg">
                              <h4 className="font-['Mansalva'] text-[#4A5D41] mb-2">Complete Data Available</h4>
                              <p className="text-[#4C3931] text-sm">This plant has comprehensive data in our database.</p>
                            </div>
                          )}
                          {plant?.main_species && (
                            <div className="bg-[#F8F6F0] p-4 rounded-lg">
                              <h4 className="font-['Mansalva'] text-[#4A5D41] mb-2">Main Species Information</h4>
                              <div className="space-y-2 text-sm">
                                {plant?.main_species?.common_name && (
                                  <p className="text-[#4C3931]"><strong>Common Name:</strong> {plant?.main_species?.common_name}</p>
                                )}
                                {plant?.main_species?.scientific_name && (
                                  <p className="text-[#4C3931]"><strong>Scientific Name:</strong> <em>{plant?.main_species?.scientific_name}</em></p>
                                )}
                                {plant?.main_species?.family && (
                                  <p className="text-[#4C3931]"><strong>Family:</strong> {plant?.main_species?.family?.name || plant?.main_species?.family || 'Unknown'}</p>
                                )}
                                {plant?.main_species?.genus && (
                                  <p className="text-[#4C3931]"><strong>Genus:</strong> {plant?.main_species?.genus?.name || plant?.main_species?.genus || 'Unknown'}</p>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    
                    {(plant?.bibliography || plant?.sources) && (
                      <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-200">
                        <h2 className="text-xl font-['Mansalva'] text-[#3E4A3F] mb-3">Sources & References</h2>
                        <div className="bg-[#F8F6F0] p-4 rounded-lg">
                          {plant?.bibliography && (
                            <div className="mb-3">
                              <h4 className="font-['Mansalva'] text-[#4A5D41] mb-2">Bibliography</h4>
                              <p className="text-[#4C3931] text-sm">{plant?.bibliography}</p>
                            </div>
                          )}
                          {plant?.sources && Array.isArray(plant.sources) && plant.sources.length > 0 && (
                            <div>
                              <h4 className="font-['Mansalva'] text-[#4A5D41] mb-2">Additional Sources</h4>
                              <div className="space-y-2">
                                {plant.sources.map((source, index) => (
                                  <div key={index} className="text-[#4C3931] text-sm">
                                    <strong>{source.name}:</strong>
                                    {source.url ? (
                                      <a href={source.url} target="_blank" rel="noopener noreferrer" className="text-[#8B9D7D] hover:underline ml-1">
                                        {source.citation || 'View Source'}
                                      </a>
                                    ) : (
                                      <span className="ml-1">{source.citation || 'No citation available'}</span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                    
                    <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-300">
                      <h2 className="text-xl font-['Mansalva'] text-[#3E4A3F] mb-3">Data Quality</h2>
                      <div className="bg-[#F8F6F0] p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[#4A5D41] font-medium">Information Completeness</span>
                          <span className="text-[#4C3931] text-sm">
                            {plant?.complete_data ? 'Complete' : 'Partial'}
                          </span>
                        </div>
                        <div className="w-full bg-[#E5E1D6] rounded-full h-2">
                          <div 
                            className="bg-[#A4B58C] h-2 rounded-full transition-all duration-1000" 
                            style={{ width: plant?.complete_data ? '100%' : '60%' }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Taxonomy tab */}
                {activeTab === 'taxonomy' && (
                  <div className="space-y-6 animate-fadeIn">
                    <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-100">
                      <h2 className="text-xl font-['Mansalva'] text-[#3E4A3F] mb-3">Taxonomic Classification</h2>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center p-3 bg-[#F8F6F0] rounded-lg">
                          <span className="font-medium text-[#4A5D41]">Kingdom</span>
                          <span className="text-[#4C3931]">Plantae</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-[#F8F6F0] rounded-lg">
                          <span className="font-medium text-[#4A5D41]">Family</span>
                          <span className="text-[#4C3931]">{plant?.family?.name || plant?.main_species?.family?.name || plant?.family || plant?.main_species?.family || 'Unknown'}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-[#F8F6F0] rounded-lg">
                          <span className="font-medium text-[#4A5D41]">Genus</span>
                          <span className="text-[#4C3931] italic">{plant?.genus?.name || plant?.main_species?.genus?.name || plant?.genus || plant?.main_species?.genus || 'Unknown'}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 bg-[#F8F6F0] rounded-lg">
                          <span className="font-medium text-[#4A5D41]">Species</span>
                          <span className="text-[#4C3931] italic">{plant?.scientific_name || plant?.main_species?.scientific_name || 'Unknown'}</span>
                        </div>
                      </div>
                    </div>
                    
                    {(plant?.year || plant?.author) && (
                      <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-200">
                        <h2 className="text-xl font-['Mansalva'] text-[#3E4A3F] mb-3">Publication Details</h2>
                        <div className="bg-[#F8F6F0] p-4 rounded-lg space-y-2">
                          {plant?.year && (
                            <p className="text-[#4C3931]"><strong>Year Published:</strong> {plant?.year}</p>
                          )}
                          {plant?.author && (
                            <p className="text-[#4C3931]"><strong>Author:</strong> {plant?.author}</p>
                          )}
                        </div>
                      </div>
                    )}
                    
                    <div className="scroll-animate opacity-0 translate-y-8 transition-all duration-700 delay-300">
                      <h2 className="text-xl font-['Mansalva'] text-[#3E4A3F] mb-3">Learn More</h2>
                      <div className="bg-[#F8F6F0] p-4 rounded-lg">
                        <p className="text-[#4C3931] mb-3">Interested in plant taxonomy and classification?</p>
                        <Link 
                          to="/plants" 
                          className="inline-flex items-center text-[#4A5D41] hover:text-[#3A4D31] transition-colors duration-300 group"
                        >
                          <span className="font-['Mansalva']">Explore More Plants</span>
                          <svg className="w-4 h-4 ml-2 transform transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}