import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeftIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';
import '../styles/fonts.css';

export default function SubmitPlant() {
  const { isLoggedIn, user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const formRef = useRef(null);
  const formFieldsRef = useRef([]);
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    scientificName: '',
    family: '',
    habitat: '',
    description: '',
    uses: '',
    image: null
  });
  
  // Preview state
  const [imagePreview, setImagePreview] = useState(null);
  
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
        text: 'You must be logged in to submit a plant'
      });
      
      setTimeout(() => {
        navigate('/login', { state: { from: '/submit-plant' } });
      }, 2000);
    }
    
    return () => {
      document.head.removeChild(style);
    };
  }, [isLoggedIn, navigate]);
  
  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };
  
  // Handle image upload
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        image: file
      }));
      
      // Create preview URL with animation
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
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
      console.log('Submitting plant data:', formData);
      setLoading(false);
      setMessage({
        type: 'success',
        text: 'Plant submitted successfully! It will be reviewed by our botanists.'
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
        name: '',
        scientificName: '',
        family: '',
        habitat: '',
        description: '',
        uses: '',
        image: null
      });
      setImagePreview(null);
      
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
          <Link to="/dashboard" className="mr-4 transform transition-transform duration-300 hover:scale-110 hover:rotate-3">
            <ChevronLeftIcon className="h-8 w-8 text-[#4A5D41] bg-[#A3B899] rounded-full p-1 hover:shadow-lg transition-all" />
          </Link>
          <h1 className="text-3xl font-['Miltonian'] text-[#4A5D41] hover:text-[#3A4D31] transition-colors duration-300">
            Submit a New Plant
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
              Share your plant knowledge with our community. Our botanist team will review your submission before it's added to our library.
            </p>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left column */}
                <div className="space-y-6">
                  <div className="field-animation">
                    <label htmlFor="name" className="block text-sm font-['Mansalva'] text-[#4A5D41] mb-1">
                      Common Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      className="w-full rounded-full border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41] 
                               focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none
                               transition-all duration-300 hover:border-[#8B9D7D] hover:shadow-sm"
                    />
                  </div>
                  
                  <div className="field-animation">
                    <label htmlFor="scientificName" className="block text-sm font-['Mansalva'] text-[#4A5D41] mb-1">
                      Scientific Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="scientificName"
                      name="scientificName"
                      required
                      value={formData.scientificName}
                      onChange={handleInputChange}
                      className="w-full rounded-full border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41] 
                               focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none
                               transition-all duration-300 hover:border-[#8B9D7D] hover:shadow-sm"
                    />
                  </div>
                  
                  <div className="field-animation">
                    <label htmlFor="family" className="block text-sm font-['Mansalva'] text-[#4A5D41] mb-1">
                      Family
                    </label>
                    <input
                      type="text"
                      id="family"
                      name="family"
                      value={formData.family}
                      onChange={handleInputChange}
                      className="w-full rounded-full border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41] 
                               focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none
                               transition-all duration-300 hover:border-[#8B9D7D] hover:shadow-sm"
                    />
                  </div>
                  
                  <div className="field-animation">
                    <label htmlFor="habitat" className="block text-sm font-['Mansalva'] text-[#4A5D41] mb-1">
                      Habitat <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      id="habitat"
                      name="habitat"
                      required
                      value={formData.habitat}
                      onChange={handleInputChange}
                      className="w-full rounded-full border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41] 
                               focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none
                               transition-all duration-300 hover:border-[#8B9D7D] hover:shadow-sm"
                      placeholder="E.g., forest, wetlands, coastal areas"
                    />
                  </div>
                </div>
                
                {/* Right column */}
                <div className="space-y-6">
                  <div className="field-animation">
                    <label htmlFor="description" className="block text-sm font-['Mansalva'] text-[#4A5D41] mb-1">
                      Description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      required
                      value={formData.description}
                      onChange={handleInputChange}
                      rows="4"
                      className="w-full rounded-xl border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41] 
                               focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none
                               transition-all duration-300 hover:border-[#8B9D7D] hover:shadow-sm"
                      placeholder="Describe the plant's appearance, size, characteristics"
                    ></textarea>
                  </div>
                  
                  <div className="field-animation">
                    <label htmlFor="uses" className="block text-sm font-['Mansalva'] text-[#4A5D41] mb-1">
                      Uses
                    </label>
                    <textarea
                      id="uses"
                      name="uses"
                      value={formData.uses}
                      onChange={handleInputChange}
                      rows="3"
                      className="w-full rounded-xl border border-[#A3B899] py-2 px-3 bg-white text-[#4A5D41] 
                               focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent focus:outline-none
                               transition-all duration-300 hover:border-[#8B9D7D] hover:shadow-sm"
                      placeholder="Any medicinal, culinary, or other uses"
                    ></textarea>
                  </div>
                  
                  <div className="field-animation">
                    <label htmlFor="image" className="block text-sm font-['Mansalva'] text-[#4A5D41] mb-1">
                      Plant Image <span className="text-red-500">*</span>
                    </label>
                    <div className="mt-1 flex items-center">
                      <label className="relative cursor-pointer bg-white rounded-full overflow-hidden border border-[#A3B899] hover:border-[#8B9D7D] transition-all duration-300 hover:shadow-md w-full">
                        <div className="w-full px-3 py-2 text-sm text-[#4A5D41]">
                          {formData.image ? formData.image.name : 'Choose file...'}
                        </div>
                        <input 
                          type="file" 
                          id="image"
                          name="image"
                          accept="image/*"
                          required
                          onChange={handleImageChange}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    {imagePreview && (
                      <div className="mt-3 relative image-preview-animation">
                        <img 
                          src={imagePreview} 
                          alt="Preview" 
                          className="h-40 w-full object-cover rounded-xl border border-[#A3B899] hover:border-[#8B9D7D] transition-all duration-300 hover:shadow-md"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setImagePreview(null);
                            setFormData(prev => ({ ...prev, image: null }));
                          }}
                          className="absolute top-2 right-2 bg-[#4A5D41] text-white rounded-full p-1 hover:bg-[#8B9D7D] transition-colors duration-300 hover:rotate-90 transform"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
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
                  ) : 'Submit Plant'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
} 