import { useState, useEffect } from 'react';
import { useParams, Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import trilliumImg from '../assets/trillium.jpg';
import japaneseMapleImg from '../assets/japanese maple.jpg';
import cattailImg from '../assets/cattail.jpg';
import '../styles/fonts.css';

export default function PlantReview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn, user, hasRole } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [plant, setPlant] = useState(null);
  const [identificationStatus, setIdentificationStatus] = useState('identified');
  const [botanistNotes, setBotanistNotes] = useState('');
  const [commonName, setCommonName] = useState('');
  const [scientificName, setScientificName] = useState('');
  const [plantFamily, setPlantFamily] = useState('');
  const [notification, setNotification] = useState({ type: '', message: '' });
  const [errors, setErrors] = useState({});
  const [animatedImageLoaded, setAnimatedImageLoaded] = useState(false);
  const [formVisible, setFormVisible] = useState(false);

  // Redirect if not logged in or not a botanist
  if (!isLoggedIn) {
    return <Navigate to="/login" />;
  }
  
  if (!hasRole('botanist')) {
    return <Navigate to="/dashboard" />;
  }

  // Mock data - In a real app, you would fetch this from your API
  const mockPlantData = {
    1: {
      id: 1,
      title: "Unknown Wildflower",
      image: trilliumImg,
      status: "Awaiting Review",
      submissionDate: "2023-10-15",
      description: "Found this flower in a meadow. Can anyone help identify it?",
      location: "Sunny Meadows Trail",
      submittedBy: "Alex Johnson",
      coordinates: { lat: 45.5152, lng: -122.6784 },
      additionalPhotos: [trilliumImg, trilliumImg]
    },
    2: {
      id: 2,
      title: "Strange Tree Fungus",
      image: japaneseMapleImg,
      status: "Awaiting Review",
      submissionDate: "2023-10-20",
      description: "Growing on a fallen tree in the forest. Has unusual coloration.",
      location: "Cedar Grove Forest",
      submittedBy: "Taylor Smith",
      coordinates: { lat: 45.5232, lng: -122.6795 },
      additionalPhotos: [japaneseMapleImg]
    },
    3: {
      id: 3,
      title: "Possible Rare Fern",
      image: cattailImg,
      status: "Awaiting Review",
      submissionDate: "2023-10-22",
      description: "This fern looks different from the common types in the area.",
      location: "Waterfall Gorge",
      submittedBy: "Morgan Davis",
      coordinates: { lat: 45.5311, lng: -122.6770 },
      additionalPhotos: [cattailImg, cattailImg]
    }
  };

  useEffect(() => {
    // Simulate API call
    setLoading(true);
    
    setTimeout(() => {
      const plantData = mockPlantData[id];
      if (plantData) {
        setPlant(plantData);
      }
      setLoading(false);
      
      // Trigger animations after data is loaded
      setTimeout(() => {
        setAnimatedImageLoaded(true);
        setTimeout(() => {
          setFormVisible(true);
        }, 400);
      }, 300);
      
    }, 800);
    
    // Add animation styles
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
      
      @keyframes zoomIn {
        from { transform: scale(0.95); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
      }
      
      @keyframes floatIn {
        0% { transform: translateY(10px); opacity: 0; }
        100% { transform: translateY(0); opacity: 1; }
      }
      
      @keyframes shimmer {
        0% { background-position: -200% 0; }
        100% { background-position: 200% 0; }
      }
      
      @keyframes rotate {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      
      @keyframes pulseGlow {
        0% { box-shadow: 0 0 0 0 rgba(164, 181, 140, 0.4); }
        70% { box-shadow: 0 0 0 10px rgba(164, 181, 140, 0); }
        100% { box-shadow: 0 0 0 0 rgba(164, 181, 140, 0); }
      }
      
      .shimmer-bg {
        background: linear-gradient(
          90deg,
          rgba(255, 255, 255, 0),
          rgba(255, 255, 255, 0.3),
          rgba(255, 255, 255, 0)
        );
        background-size: 200% 100%;
        animation: shimmer 2s infinite;
      }
      
      .hover-glow:hover {
        box-shadow: 0 0 15px rgba(164, 181, 140, 0.5);
        transform: translateY(-2px);
      }
    `;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, [id]);

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;
    
    if (!commonName.trim()) {
      newErrors.commonName = 'Common name is required';
      isValid = false;
    }
    
    if (!scientificName.trim()) {
      newErrors.scientificName = 'Scientific name is required';
      isValid = false;
    } else if (!/^[A-Z][a-z]+ [a-z]+$/.test(scientificName)) {
      newErrors.scientificName = 'Scientific name should be in format "Genus species"';
      isValid = false;
    }
    
    if (!botanistNotes.trim()) {
      newErrors.botanistNotes = 'Please provide some identification notes';
      isValid = false;
    }
    
    setErrors(newErrors);
    return isValid;
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    
    // Validate the form
    if (!validateForm()) {
      setNotification({
        type: 'error',
        message: 'Please correct the errors before submitting'
      });
      
      // Auto-clear notification
      setTimeout(() => {
        setNotification({ type: '', message: '' });
      }, 4000);
      
      return;
    }
    
    setSubmitting(true);
    
    // Create the review object
    const review = {
      plantId: plant.id,
      commonName,
      scientificName,
      plantFamily,
      status: identificationStatus,
      notes: botanistNotes,
      reviewedBy: user.name,
      reviewDate: new Date().toISOString().split('T')[0]
    };
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Log the review data (in a real app, you would send this to your API)
      console.log('Submitting review:', review);
      
      // Show success message
      setNotification({
        type: 'success',
        message: 'Plant successfully identified!'
      });
      
      // Redirect after a delay to allow user to see the success message
      setTimeout(() => {
        navigate('/botanist');
      }, 2000);
      
    } catch (error) {
      console.error('Error submitting review:', error);
      setNotification({
        type: 'error',
        message: 'There was an error submitting your review. Please try again.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-['HachiMaruPop']">
        <div className="text-center py-20">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-[#8B9D7D] border-solid border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"></div>
          <p className="mt-4 text-[#4A5D41]">Loading plant details...</p>
        </div>
      </div>
    );
  }

  if (!plant) {
    return (
      <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 font-['HachiMaruPop']">
        <div className="bg-[#E5E1D6] rounded-2xl shadow-sm overflow-hidden p-8 text-center">
          <h1 className="text-3xl font-['Miltonian'] text-[#4A5D41] mb-4">Plant Not Found</h1>
          <p className="text-[#8B9D7D] mb-6">We couldn't find the plant submission you're looking for.</p>
          <Link to="/botanist" className="px-6 py-2 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] transition-all duration-300">
            Return to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-['HachiMaruPop']">
      {/* Notification */}
      {notification.message && (
        <div 
          className={`fixed top-4 right-4 px-6 py-3 rounded-xl shadow-lg max-w-md z-50 transform transition-all duration-500 animate-fade-in-down ${
            notification.type === 'success' ? 'bg-green-100 text-green-700 border-l-4 border-green-500' :
            notification.type === 'error' ? 'bg-red-100 text-red-700 border-l-4 border-red-500' :
            'bg-blue-100 text-blue-700 border-l-4 border-blue-500'
          }`}
        >
          {notification.message}
        </div>
      )}
      
      {/* Page header */}
      <div className="text-center mb-8" style={{ animation: 'fadeIn 0.8s ease-out forwards' }}>
        <h1 className="text-3xl md:text-4xl font-['Miltonian'] text-[#4A5D41] tracking-wide">
          Plant Review
        </h1>
        <p className="mt-3 text-lg text-[#8B9D7D]">
          Review and identify plant submissions
        </p>
      </div>
      
      {/* Main content */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Left column - Plant details */}
        <div className="md:col-span-2" style={{ animation: 'slideUp 0.6s ease-out forwards' }}>
          <div className="bg-[#A4B58C] rounded-2xl shadow-sm overflow-hidden transition-all duration-300 hover:shadow-lg hover-glow">
            <div className="p-6">
              {/* Submission header */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="inline-block bg-[#D9A566] text-[#F5F2EA] text-xs px-3 py-1 rounded-full mb-2 transition-all duration-300 hover:bg-[#c89455] transform hover:scale-105">
                    {plant.status}
                  </div>
                  <h2 className="text-2xl font-['Mansalva'] text-[#4C3931]">{plant.title}</h2>
                </div>
                <div className="text-sm text-[#4C3931]/80">
                  Submitted: {plant.submissionDate}
                </div>
              </div>
              
              {/* Main plant image */}
              <div 
                className={`mb-6 rounded-xl overflow-hidden bg-[#F5F2EA]/40 transition-all duration-700 ${animatedImageLoaded ? 'transform scale-100 opacity-100' : 'transform scale-95 opacity-0'}`}
                style={{ animation: animatedImageLoaded ? 'pulseGlow 2s infinite' : 'none' }}
              >
                <img 
                  src={plant.image} 
                  alt={plant.title}
                  className="w-full h-auto max-h-[400px] object-contain mx-auto transition-all duration-500 hover:brightness-110"
                />
              </div>
              
              {/* Additional images gallery */}
              {plant.additionalPhotos && plant.additionalPhotos.length > 0 && (
                <div className="mb-6" style={{ animation: 'fadeIn 0.8s ease-out forwards' }}>
                  <h3 className="text-sm font-medium font-['Mansalva'] text-[#4C3931] mb-2">Additional Photos</h3>
                  <div className="flex space-x-2 overflow-x-auto pb-2">
                    {plant.additionalPhotos.map((photo, index) => (
                      <div 
                        key={index} 
                        className="flex-shrink-0 w-24 h-24 rounded-xl overflow-hidden transition-all duration-300 transform hover:scale-105"
                        style={{ 
                          animation: `floatIn 0.5s ease-out ${index * 0.15}s forwards`,
                          opacity: 0,
                          transform: 'translateY(10px)'
                        }}
                      >
                        <img src={photo} alt={`Additional view ${index + 1}`} className="w-full h-full object-cover hover:brightness-110 transition-all duration-300" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Plant submission details */}
              <div className="space-y-4 transition-all duration-300">
                <div 
                  className="bg-[#F5F2EA] p-4 rounded-xl transition-all duration-300 hover:bg-[#F9F7F2]"
                  style={{ animation: 'fadeIn 0.8s ease-out forwards' }}
                >
                  <h3 className="text-sm font-medium font-['Mansalva'] text-[#4A5D41] mb-1">Description</h3>
                  <p className="text-[#4C3931]">{plant.description}</p>
                </div>
                
                <div 
                  className="flex flex-wrap gap-4"
                  style={{ animation: 'slideUp 0.8s ease-out forwards' }}
                >
                  <div className="bg-[#F5F2EA] p-4 rounded-xl flex-1 min-w-[200px] transition-all duration-300 hover:bg-[#F9F7F2]">
                    <h3 className="text-sm font-medium font-['Mansalva'] text-[#4A5D41] mb-1">Location</h3>
                    <p className="text-[#4C3931] flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-[#8B9D7D]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {plant.location}
                    </p>
                  </div>
                  
                  <div className="bg-[#F5F2EA] p-4 rounded-xl flex-1 min-w-[200px] transition-all duration-300 hover:bg-[#F9F7F2]">
                    <h3 className="text-sm font-medium font-['Mansalva'] text-[#4A5D41] mb-1">Submitted By</h3>
                    <p className="text-[#4C3931] flex items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1 text-[#8B9D7D]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      {plant.submittedBy}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Right column - Botanist review form */}
        <div className="md:col-span-1">
          <div 
            className={`bg-[#E5E1D6] rounded-2xl shadow-sm overflow-hidden sticky top-4 transition-all duration-500 hover:shadow-lg hover-glow ${formVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
          >
            <div className="p-6">
              <h2 className="text-xl font-['Mansalva'] text-[#4A5D41] mb-4">Identification & Review</h2>
              
              <form onSubmit={handleSubmitReview} className="space-y-4">
                {/* Common name */}
                <div>
                  <label htmlFor="common-name" className="block text-sm font-medium font-['Mansalva'] text-[#4A5D41] mb-1">
                    Common Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="common-name"
                    type="text"
                    value={commonName}
                    onChange={(e) => setCommonName(e.target.value)}
                    className={`w-full rounded-xl border ${errors.commonName ? 'border-red-500' : 'border-[#A3B899]'} py-2 px-3 bg-white text-[#4A5D41]
                             focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none transition-all duration-300`}
                    placeholder="e.g., Western Trillium"
                  />
                  {errors.commonName && (
                    <p className="mt-1 text-xs text-red-500">{errors.commonName}</p>
                  )}
                </div>
                
                {/* Scientific name */}
                <div>
                  <label htmlFor="scientific-name" className="block text-sm font-medium font-['Mansalva'] text-[#4A5D41] mb-1">
                    Scientific Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="scientific-name"
                    type="text"
                    value={scientificName}
                    onChange={(e) => setScientificName(e.target.value)}
                    className={`w-full rounded-xl border ${errors.scientificName ? 'border-red-500' : 'border-[#A3B899]'} py-2 px-3 bg-white text-[#4A5D41]
                             focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none transition-all duration-300`}
                    placeholder="e.g., Trillium ovatum"
                  />
                  {errors.scientificName && (
                    <p className="mt-1 text-xs text-red-500">{errors.scientificName}</p>
                  )}
                </div>
                
                {/* Plant family */}
                <div>
                  <label htmlFor="plant-family" className="block text-sm font-medium font-['Mansalva'] text-[#4A5D41] mb-1">
                    Plant Family
                  </label>
                  <input
                    id="plant-family"
                    type="text"
                    value={plantFamily}
                    onChange={(e) => setPlantFamily(e.target.value)}
                    className="w-full rounded-xl border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                             focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none transition-all duration-300"
                    placeholder="e.g., Liliaceae"
                  />
                </div>
                
                {/* Status selection */}
                <div>
                  <label htmlFor="status" className="block text-sm font-medium font-['Mansalva'] text-[#4A5D41] mb-1">
                    Status
                  </label>
                  <select
                    id="status"
                    value={identificationStatus}
                    onChange={(e) => setIdentificationStatus(e.target.value)}
                    className="w-full rounded-xl border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41]
                             focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none transition-all duration-300"
                  >
                    <option value="identified">Identified</option>
                    <option value="uncertain">Uncertain (Best Guess)</option>
                    <option value="needs-more-info">Needs More Information</option>
                    <option value="cannot-identify">Cannot Identify</option>
                  </select>
                </div>
                
                {/* Notes */}
                <div>
                  <label htmlFor="botanist-notes" className="block text-sm font-medium font-['Mansalva'] text-[#4A5D41] mb-1">
                    Identification Notes <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    id="botanist-notes"
                    value={botanistNotes}
                    onChange={(e) => setBotanistNotes(e.target.value)}
                    className={`w-full rounded-xl border ${errors.botanistNotes ? 'border-red-500' : 'border-[#A3B899]'} py-2 px-3 bg-white text-[#4A5D41]
                             focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none h-24 transition-all duration-300`}
                    placeholder="Add detailed notes about this plant identification..."
                  ></textarea>
                  {errors.botanistNotes && (
                    <p className="mt-1 text-xs text-red-500">{errors.botanistNotes}</p>
                  )}
                </div>
                
                {/* Action buttons */}
                <div className="flex flex-col space-y-2 pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className={`w-full py-2 ${
                      submitting 
                        ? 'bg-[#A3B899] cursor-not-allowed'
                        : 'bg-[#8B9D7D] hover:bg-[#7A8B6D]'
                    } text-[#F3F1EC] rounded-full transition-all duration-300 transform hover:scale-105 focus:outline-none shadow-sm hover:shadow-md font-['Mansalva']`}
                  >
                    {submitting ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Submitting...
                      </span>
                    ) : (
                      'Submit Identification'
                    )}
                  </button>
                  
                  <Link 
                    to="/botanist" 
                    className="w-full text-center py-2 text-[#8B9D7D] rounded-full hover:bg-[#8B9D7D]/5 transition-all duration-300 font-['Mansalva']"
                  >
                    Cancel
                  </Link>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
      
      {/* Navigation footer */}
      <div className="flex justify-between mt-8" style={{ animation: 'fadeIn 1s ease-out forwards' }}>
        <Link 
          to="/botanist" 
          className="flex items-center text-[#8B9D7D] hover:text-[#4A5D41] transition-all duration-300 transform hover:translate-x-[-4px] font-['Mansalva']"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Back to Dashboard
        </Link>
        
        {/* If you want to navigate between plant submissions */}
        <div className="flex space-x-4">
          <Link
            to={`/review/${parseInt(id) - 1}`}
            className={`flex items-center ${parseInt(id) <= 1 ? 'text-[#8B9D7D]/40 cursor-not-allowed' : 'text-[#8B9D7D] hover:text-[#4A5D41]'} transition-all duration-300 transform hover:translate-x-[-4px] font-['Mansalva']`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            Previous Plant
          </Link>
          <Link
            to={`/review/${parseInt(id) + 1}`}
            className="flex items-center text-[#8B9D7D] hover:text-[#4A5D41] transition-all duration-300 transform hover:translate-x-[4px] font-['Mansalva']"
          >
            Next Plant
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-1" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
} 