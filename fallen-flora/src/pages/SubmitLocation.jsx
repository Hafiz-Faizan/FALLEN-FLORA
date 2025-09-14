import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeftIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import '../styles/fonts.css';

export default function SubmitLocation() {
  const { isLoggedIn, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const formRef = useRef(null);
  const formFieldsRef = useRef([]);
  
  // Form state
  const [formData, setFormData] = useState({
    locationName: '',
    plantType: '',
    coordinates: { lat: '', lng: '' },
    accessNotes: '',
    abundanceLevel: 'MEDIUM',
    seasonalAvailability: [],
    publicLocation: true,
    images: []
  });
  
  // Check if plant info was passed from the identifier page
  useEffect(() => {
    if (location.state && location.state.plantName) {
      setFormData(prev => ({
        ...prev,
        plantType: location.state.plantName
      }));
    }
  }, [location.state]);
  
  // Seasons selection
  const seasons = ['Spring', 'Summer', 'Fall', 'Winter'];
  
  // Image previews
  const [imagePreviews, setImagePreviews] = useState([]);
  
  // Animation effect on component mount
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
      
      @keyframes popIn {
        0% { transform: scale(0.8); opacity: 0; }
        70% { transform: scale(1.05); }
        100% { transform: scale(1); opacity: 1; }
      }
      
      @keyframes shimmer {
        0% { background-position: -100% 0; }
        100% { background-position: 200% 0; }
      }
      
      @keyframes pulse {
        0% { transform: scale(1); }
        50% { transform: scale(1.05); }
        100% { transform: scale(1); }
      }
      
      @keyframes floatIn {
        0% { transform: translateY(10px); opacity: 0; }
        100% { transform: translateY(0); opacity: 1; }
      }
      
      .page-transition-enter {
        animation: fadeIn 0.8s ease forwards, slideUp 0.8s ease forwards;
      }
      
      .field-animation {
        opacity: 0;
        transform: translateY(10px);
      }
      
      .shimmer-button {
        background: linear-gradient(90deg, #4A5D41 0%, #5d7452 50%, #4A5D41 100%);
        background-size: 200% auto;
        transition: all 0.3s;
      }
      
      .shimmer-button:hover {
        background-position: right center;
        animation: shimmer 2s infinite;
      }
      
      .image-preview-animation {
        animation: popIn 0.5s forwards;
      }
    `;
    document.head.appendChild(style);
    
    if (formRef.current) {
      formRef.current.classList.add('page-transition-enter');
      
      // Animate form fields with a staggered delay
      const formFields = formRef.current.querySelectorAll('.field-animation');
      formFields.forEach((field, index) => {
        setTimeout(() => {
          field.style.animation = 'floatIn 0.5s ease forwards';
        }, 100 + (index * 100));
      });
    }
    
    // Redirect if not logged in
    if (!isLoggedIn) {
      setMessage({
        type: 'error',
        text: 'You must be logged in to submit a foraging location'
      });
      
      setTimeout(() => {
        navigate('/login', { state: { from: '/submit-location' } });
      }, 2000);
    }
    
    // Try to get current location
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setFormData(prev => ({
            ...prev,
            coordinates: {
              lat: position.coords.latitude.toFixed(6),
              lng: position.coords.longitude.toFixed(6)
            }
          }));
        },
        (error) => {
          console.log('Geolocation error:', error);
        }
      );
    }
    
    return () => {
      document.head.removeChild(style);
    };
  }, [isLoggedIn, navigate]);
  
  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Handle coordinate changes
  const handleCoordinateChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      coordinates: {
        ...prev.coordinates,
        [name]: value
      }
    }));
  };
  
  // Handle season selection
  const handleSeasonToggle = (season) => {
    setFormData(prev => {
      const seasonalAvailability = [...prev.seasonalAvailability];
      
      if (seasonalAvailability.includes(season)) {
        return {
          ...prev,
          seasonalAvailability: seasonalAvailability.filter(s => s !== season)
        };
      } else {
        return {
          ...prev,
          seasonalAvailability: [...seasonalAvailability, season]
        };
      }
    });
  };
  
  // Handle public location toggle
  const handlePublicToggle = () => {
    setFormData(prev => ({
      ...prev,
      publicLocation: !prev.publicLocation
    }));
  };
  
  // Handle image upload
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) {
      // Update form data with new images
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...files]
      }));
      
      // Generate previews for new images with animation
      files.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreviews(prev => [...prev, reader.result]);
        };
        reader.readAsDataURL(file);
      });
    }
  };
  
  // Remove image
  const removeImage = (index) => {
    // Add remove animation
    const imageElement = document.querySelectorAll('.image-preview-container')[index];
    if (imageElement) {
      const removeAnim = document.createElement('style');
      removeAnim.textContent = `
        @keyframes fadeOut {
          0% { opacity: 1; transform: scale(1); }
          100% { opacity: 0; transform: scale(0.8); }
        }
      `;
      document.head.appendChild(removeAnim);
      imageElement.style.animation = 'fadeOut 0.3s forwards';
      
      setTimeout(() => {
        setFormData(prev => {
          const newImages = [...prev.images];
          newImages.splice(index, 1);
          return { ...prev, images: newImages };
        });
        
        setImagePreviews(prev => {
          const newPreviews = [...prev];
          newPreviews.splice(index, 1);
          return newPreviews;
        });
        
        document.head.removeChild(removeAnim);
      }, 300);
    } else {
      // Fallback if the animation can't be applied
      setFormData(prev => {
        const newImages = [...prev.images];
        newImages.splice(index, 1);
        return { ...prev, images: newImages };
      });
      
      setImagePreviews(prev => {
        const newPreviews = [...prev];
        newPreviews.splice(index, 1);
        return newPreviews;
      });
    }
  };
  
  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Add form submission animation
    const submitAnim = document.createElement('style');
    submitAnim.textContent = `
      @keyframes formSubmit {
        0% { transform: translateY(0); }
        15% { transform: translateY(-10px); }
        30% { transform: translateY(0); }
        100% { transform: translateY(0); }
      }
    `;
    document.head.appendChild(submitAnim);
    
    if (formRef.current) {
      formRef.current.style.animation = 'formSubmit 0.6s ease';
    }
    
    // Simulating a server request
    setTimeout(() => {
      console.log('Submitting location data:', formData);
      setLoading(false);
      setMessage({
        type: 'success',
        text: 'Location submitted successfully! It will be reviewed by our team.'
      });
      
      // Success animation
      const successAnim = document.createElement('style');
      successAnim.textContent = `
        @keyframes successAnimation {
          0% { transform: scale(1); }
          50% { transform: scale(1.03); }
          100% { transform: scale(1); }
        }
      `;
      document.head.appendChild(successAnim);
      
      if (formRef.current) {
        formRef.current.style.animation = 'successAnimation 0.8s ease';
      }
      
      // Reset form after submission
      setFormData({
        locationName: '',
        plantType: '',
        coordinates: { lat: '', lng: '' },
        accessNotes: '',
        abundanceLevel: 'MEDIUM',
        seasonalAvailability: [],
        publicLocation: true,
        images: []
      });
      setImagePreviews([]);
      
      // Clean up animations
      setTimeout(() => {
        document.head.removeChild(submitAnim);
        document.head.removeChild(successAnim);
      }, 800);
      
      // Redirect after submission to contributions tab
      setTimeout(() => {
        navigate('/dashboard', { state: { activeTab: 'contributions' } });
      }, 2000);
    }, 1500);
  };
  
  return (
    <div className="bg-[#E5E1D6] min-h-screen pb-8 font-['HachiMaruPop']">
      <div className="container max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {/* Header section */}
        <div className="flex items-center mb-6">
          <Link to="/map" className="mr-4 transform transition-transform duration-300 hover:scale-110 hover:rotate-3">
            <ChevronLeftIcon className="h-8 w-8 text-[#4A5D41] bg-[#A3B899] rounded-full p-1 hover:shadow-lg transition-all" />
          </Link>
          <h1 className="text-3xl font-['Miltonian'] text-[#4A5D41] hover:text-[#3A4D31] transition-colors duration-300">
            Share a Foraging Location
          </h1>
        </div>
        
        {/* Status message */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'} 
                        animate-[popIn_0.5s_ease-out]`}>
            {message.text}
          </div>
        )}
        
        {/* Main form */}
        <div 
          ref={formRef}
          className="bg-[#F3F1EC] rounded-xl shadow-md overflow-hidden opacity-0 translate-y-4 transition-all duration-700 hover:shadow-lg"
        >
          <div className="p-6 sm:p-8">
            <p className="text-[#8B9D7D] mb-6 field-animation">
              Share your favorite foraging spots with the community. You can choose to keep the location private or make it public for others to discover.
            </p>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left column */}
                <div className="space-y-6">
                  <div className="field-animation">
                    <label htmlFor="locationName" className="block text-sm font-['Mansalva'] text-[#4A5D41] mb-1">
                      Location Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="locationName"
                      name="locationName"
                      required
                      value={formData.locationName}
                      onChange={handleInputChange}
                      className="w-full rounded-full border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41] 
                               focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none
                               transition-all duration-300 hover:border-[#8B9D7D] hover:shadow-sm"
                      placeholder="E.g., Hidden Valley Trail"
                    />
                  </div>
                  
                  <div className="field-animation">
                    <label htmlFor="plantType" className="block text-sm font-['Mansalva'] text-[#4A5D41] mb-1">
                      Plant Type <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="plantType"
                      name="plantType"
                      required
                      value={formData.plantType}
                      onChange={handleInputChange}
                      className="w-full rounded-full border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41] 
                               focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none
                               transition-all duration-300 hover:border-[#8B9D7D] hover:shadow-sm"
                      placeholder="What can be foraged here?"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 field-animation">
                    <div>
                      <label htmlFor="lat" className="block text-sm font-['Mansalva'] text-[#4A5D41] mb-1">
                        Latitude <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="lat"
                        name="lat"
                        required
                        value={formData.coordinates.lat}
                        onChange={handleCoordinateChange}
                        className="w-full rounded-full border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41] 
                                 focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none
                                 transition-all duration-300 hover:border-[#8B9D7D] hover:shadow-sm"
                        placeholder="e.g., 45.5231"
                      />
                    </div>
                    <div>
                      <label htmlFor="lng" className="block text-sm font-['Mansalva'] text-[#4A5D41] mb-1">
                        Longitude <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        id="lng"
                        name="lng"
                        required
                        value={formData.coordinates.lng}
                        onChange={handleCoordinateChange}
                        className="w-full rounded-full border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41] 
                                 focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none
                                 transition-all duration-300 hover:border-[#8B9D7D] hover:shadow-sm"
                        placeholder="e.g., -122.6765"
                      />
                    </div>
                  </div>
                  
                  <div className="field-animation">
                    <label htmlFor="abundanceLevel" className="block text-sm font-['Mansalva'] text-[#4A5D41] mb-1">
                      Abundance Level
                    </label>
                    <select
                      id="abundanceLevel"
                      name="abundanceLevel"
                      value={formData.abundanceLevel}
                      onChange={handleInputChange}
                      className="w-full rounded-full border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41] 
                               focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none
                               appearance-none transition-all duration-300 hover:border-[#8B9D7D] hover:shadow-sm"
                    >
                      <option value="SPARSE">Sparse - Hard to find</option>
                      <option value="MEDIUM">Medium - Somewhat abundant</option>
                      <option value="ABUNDANT">Abundant - Plentiful</option>
                    </select>
                  </div>
                  
                  <div className="field-animation">
                    <span className="block text-sm font-['Mansalva'] text-[#4A5D41] mb-2">
                      Seasonal Availability
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {seasons.map(season => (
                        <button
                          key={season}
                          type="button"
                          onClick={() => handleSeasonToggle(season)}
                          className={`px-4 py-1.5 rounded-full text-sm transition-all duration-300
                                    ${formData.seasonalAvailability.includes(season)
                                      ? 'bg-[#4A5D41] text-white shadow-md transform hover:scale-105'
                                      : 'bg-white text-[#4A5D41] border border-[#A3B899] hover:border-[#8B9D7D] hover:shadow-sm transform hover:scale-105'
                                    }`}
                        >
                          {season}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                
                {/* Right column */}
                <div className="space-y-6">
                  <div className="field-animation">
                    <label htmlFor="accessNotes" className="block text-sm font-['Mansalva'] text-[#4A5D41] mb-1">
                      Access Notes
                    </label>
                    <textarea
                      id="accessNotes"
                      name="accessNotes"
                      value={formData.accessNotes}
                      onChange={handleInputChange}
                      rows="4"
                      placeholder="Describe how to access this location, any challenges, or special instructions"
                      className="w-full rounded-xl border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41] 
                               focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none
                               transition-all duration-300 hover:border-[#8B9D7D] hover:shadow-sm"
                    ></textarea>
                  </div>
                  
                  <div className="field-animation">
                    <label className="relative inline-flex items-center cursor-pointer mb-4">
                      <input 
                        type="checkbox"
                        className="sr-only peer"
                        checked={formData.publicLocation}
                        onChange={handlePublicToggle}
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#8B9D7D] rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4A5D41]"></div>
                      <span className="ms-3 text-sm font-['Mansalva'] text-[#4A5D41]">Make this location public</span>
                    </label>
                    <p className="text-xs text-[#8B9D7D] mb-4">
                      {formData.publicLocation 
                        ? 'This location will be visible to all users on the map.'
                        : 'This location will only be visible to you and moderators.'}
                    </p>
                  </div>
                  
                  <div className="field-animation">
                    <label htmlFor="images" className="block text-sm font-['Mansalva'] text-[#4A5D41] mb-1">
                      Location Images <span className="text-xs text-[#8B9D7D]">(up to 3)</span>
                    </label>
                    <div className="mt-1">
                      <label className="relative cursor-pointer bg-white rounded-lg overflow-hidden border border-[#A3B899] hover:border-[#8B9D7D] transition-all duration-300 w-full flex justify-center">
                        <div className="w-full px-3 py-2 text-sm text-[#4A5D41]">
                          {formData.images.length > 0 ? `${formData.images.length} image(s) selected` : 'Choose images...'}
                        </div>
                        <input 
                          type="file" 
                          id="images"
                          name="images"
                          accept="image/*"
                          multiple
                          onChange={handleImageUpload}
                          className="sr-only"
                          disabled={formData.images.length >= 3}
                        />
                      </label>
                      {formData.images.length >= 3 && (
                        <p className="mt-1 text-xs text-amber-600">Maximum number of images (3) reached.</p>
                      )}
                    </div>
                    
                    {imagePreviews.length > 0 && (
                      <div className={`mt-3 ${imagePreviews.length > 1 ? 'grid grid-cols-2 gap-3' : ''}`}>
                        {imagePreviews.map((preview, index) => (
                          <div key={index} className="relative mb-3">
                            <img 
                              src={preview} 
                              alt={`Preview ${index + 1}`}
                              className="h-40 w-full object-cover rounded-lg border border-[#A3B899]"
                            />
                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              className="absolute top-2 right-2 bg-[#4A5D41] text-white rounded-full p-1 hover:bg-[#8B9D7D] transition-colors duration-300"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="pt-4 border-t border-[#A3B899]/30 flex justify-end field-animation">
                <button
                  type="submit"
                  disabled={loading}
                  className={`px-6 py-2 rounded-full font-['Mansalva'] text-white bg-[#4A5D41] transition-all duration-300 shadow-md hover:shadow-lg
                              transform hover:scale-105 active:scale-95 shimmer-button ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {loading ? (
                    <div className="flex items-center">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      <span>Submitting...</span>
                    </div>
                  ) : 'Share Location'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}