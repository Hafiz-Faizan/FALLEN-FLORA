import { useState, useRef, useEffect } from 'react';
import { PhotoIcon, MapPinIcon, ViewfinderCircleIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import '../styles/fonts.css';
import identifyBgImage from '../assets/identify plant bg.jpg';

export default function PlantIdentifier() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [showExpertForm, setShowExpertForm] = useState(false);
  const [expertImage, setExpertImage] = useState(null);
  const [animateResult, setAnimateResult] = useState(false);
  const inputRef = useRef(null);
  const expertImageRef = useRef(null);
  const resultRef = useRef(null);

  // Animation effect when results appear
  useEffect(() => {
    if (result) {
      // Delay animation to allow the component to render first
      setTimeout(() => {
        setAnimateResult(true);
      }, 100);
    } else {
      setAnimateResult(false);
    }
  }, [result]);

  // Scroll to results when they appear
  useEffect(() => {
    if (result && resultRef.current) {
      resultRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [result]);

  const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleExpertImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setExpertImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleButtonClick = () => {
    inputRef.current.click();
  };

  const handleExpertImageClick = () => {
    expertImageRef.current.click();
  };

  const handleIdentify = async () => {
    if (!selectedImage) return;

    setIsLoading(true);
    // This is a placeholder for the actual API call
    setTimeout(() => {
      setResult({
        name: 'Dandelion',
        scientificName: 'Taraxacum officinale',
        confidence: 0.92,
        description: 'A member of the daisy family (Asteraceae), dandelion plants feature yellow flowers, notched leaves, and a taproot. The flowers develop into round, white seed heads that children often pick to blow on for recreation. This plant has numerous culinary, medicinal, and ecological uses in addition to being considered a common lawn weed in many regions of the world.',
        location: 'User location to be captured',
      });
      setIsLoading(false);
    }, 2000);
  };

  const handleTryAgain = () => {
    setSelectedImage(null);
    setResult(null);
    setShowExpertForm(false);
  };

  const handleAskExpert = () => {
    setShowExpertForm(true);
  };

  // Location options for the dropdown
  const locations = [
    "Select a location...",
    "Garden",
    "Forest",
    "Meadow",
    "Roadside",
    "Park",
    "Urban area",
    "Wetland",
    "Mountain",
    "Beach",
    "Other"
  ];

  return (
    <div className="container mx-auto px-4 min-h-screen">
      {/* Main content */}
      <div>
        {/* Top section with plant uploader */}
        <div className="relative pt-10 pb-14 rounded-2xl shadow-lg overflow-hidden max-w-6xl mx-auto mb-8 border border-[#A3B899]/30">
          <div className="absolute inset-0">
            <img 
              src={identifyBgImage} 
              alt="Plant identification background" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-[#F5F2EA]/75"></div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#8B9D7D]/20 to-transparent"></div>
          </div>
          <div className="relative z-10 max-w-3xl mx-auto px-4">
            <div className="text-center mb-8 animate-fadeIn">
              <h1 className="text-3xl font-['Miltonian'] text-[#8B9D7D] hover:text-[#7A8B6D] transition-colors duration-300">
                Identity Any Plant Instantly
              </h1>
              <p className="mt-2 text-sm text-[#4A5D41] font-['Mansalva']">
                Upload a clear picture of the plant to find out what it is
              </p>
            </div>

            <div className="max-w-md mx-auto transform hover:scale-[1.01] transition-transform duration-300">
              <div 
                onClick={handleButtonClick}
                className={`flex justify-center px-6 pt-5 pb-5 border-2 ${dragActive ? "border-[#8B9D7D]" : "border-[#4A5D41] border-opacity-30"} border-dashed rounded-2xl bg-white relative shadow-sm cursor-pointer hover:border-[#8B9D7D] hover:shadow-md transition-all duration-300 ${selectedImage ? 'bg-white' : 'bg-[#F5F2EA] bg-opacity-50'}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <div className="space-y-4 text-center w-full">
                  {selectedImage ? (
                    <div className="relative animate-fadeIn">
                      <img
                        src={selectedImage}
                        alt="Selected plant"
                        className="mx-auto h-40 w-auto object-contain rounded-lg shadow-sm"
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedImage(null);
                        }}
                        className="absolute top-0 right-0 -mt-2 -mr-2 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600 transition-colors duration-200"
                      >
                        <svg
                          className="h-4 w-4"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-center">
                        <PhotoIcon className="mx-auto h-12 w-12 text-[#8B9D7D] opacity-60" />
                      </div>
                      <div className="text-sm text-[#4A5D41] font-['Mansalva']">
                        <p className="font-medium text-[#4A5D41]">
                          Click to Upload
                        </p>
                        <input
                          ref={inputRef}
                          id="file-upload"
                          name="file-upload"
                          type="file"
                          className="sr-only"
                          accept="image/*"
                          onChange={handleImageUpload}
                        />
                        <p className="mt-1 text-sm">or Drag an Image</p>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="mt-4 text-center">
                <button
                  onClick={handleIdentify}
                  disabled={!selectedImage || isLoading}
                  className="inline-flex justify-center items-center py-2.5 px-6 border border-transparent rounded-full shadow-sm text-sm font-medium text-white bg-[#8B9D7D] hover:bg-[#7A8B6D] focus:outline-none transition-all duration-300 font-['Mansalva'] disabled:opacity-50 disabled:cursor-not-allowed h-10 hover:shadow-md transform hover:translate-y-[-2px]"
                >
                  {isLoading ? (
                    <span className="flex items-center">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Identifying...
                    </span>
                  ) : 'Identify Plant'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* White divider */}
        <div className="h-6"></div>

        {/* Results section */}
        {result && (
          <div 
            ref={resultRef}
            className={`w-full transform transition-all duration-500 ${animateResult ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
          >
            <div className="max-w-6xl mx-auto px-4 py-6 bg-[#F5F2EA] rounded-2xl shadow-sm overflow-hidden mb-8">
              {/* Plant info section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="relative overflow-hidden transform transition-all duration-500 hover:shadow-lg hover:scale-[1.01]">
                  <div className="relative overflow-hidden rounded-2xl shadow-md">
                    <img
                      src={selectedImage}
                      alt="Selected plant"
                      className="w-full h-auto rounded-2xl object-cover"
                    />
                    <div className="absolute bottom-4 right-4 bg-white rounded-full p-1.5 shadow-md cursor-pointer hover:bg-gray-100 transition-colors duration-200 transform hover:scale-110">
                      <ViewfinderCircleIcon className="h-5 w-5 text-[#8B9D7D]" title="More images" />
                    </div>
                  </div>
                </div>
                <div className="py-2">
                  <div className="space-y-3">
                    <div>
                      <h3 className="text-sm font-medium text-[#4A5D41] font-['Mansalva']">Plant Name:</h3>
                      <p className="mt-1 text-lg font-medium text-[#8B9D7D] font-['Mansalva']">{result.name}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-[#4A5D41] font-['Mansalva']">Description:</h3>
                      <p className="mt-1 text-sm text-[#8B9D7D] font-['Mansalva'] leading-relaxed">{result.description}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-[#4A5D41] font-['Mansalva']">AI Confidence Score:</h3>
                      <div className="mt-1 bg-[#8B9D7D] text-white px-4 py-1 rounded-full inline-block shadow-sm font-['Mansalva']">
                        {(result.confidence * 100).toFixed(0)}%
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Location section */}
              <div className="mb-8">
                <div className="flex items-baseline mb-4">
                  <MapPinIcon className="h-5 w-5 text-red-500 mr-2" />
                  <h3 className="text-md font-medium text-[#8B9D7D] font-['Mansalva']">Where Did You Spot It?</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="md:col-span-1">
                    <Link 
                      to="/submit-location" 
                      state={{ plantName: result.name }}
                      className="w-full md:w-auto inline-flex items-center justify-center px-5 py-2.5 mb-3 border border-transparent text-sm font-medium rounded-full shadow-sm text-white bg-[#8B9D7D] hover:bg-[#7A8B6D] focus:outline-none font-['Mansalva'] h-10"
                    >
                      <MapPinIcon className="h-4 w-4 mr-1" />
                      Add Location
                    </Link>
                    <button className="w-full md:w-auto inline-flex items-center justify-center px-5 py-2.5 border border-transparent text-sm font-medium rounded-full shadow-sm text-white bg-[#8B9D7D] hover:bg-[#7A8B6D] focus:outline-none font-['Mansalva'] h-10">
                      <MagnifyingGlassIcon className="h-4 w-4 mr-1" />
                      Search Nearby
                    </button>
                  </div>
                  <div className="md:col-span-3">
                    <div className="rounded-2xl overflow-hidden h-32 bg-gray-200">
                      {/* Map would go here */}
                      <div className="h-full w-full bg-cover bg-center" style={{ backgroundImage: "url('https://via.placeholder.com/800x250')" }}></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="h-px bg-white my-6"></div>

              {/* Tips section */}
              <div className="mb-8">
                <h3 className="text-lg font-medium text-center text-[#8B9D7D] font-['Mansalva'] mb-5">Tips for Best Results</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="bg-[#A4B58C] rounded-2xl p-4 text-center shadow-sm hover:shadow-md transform transition-all duration-300 hover:translate-y-[-3px]">
                    <div className="mx-auto h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center mb-2">
                      <span className="text-yellow-500 text-lg">☀️</span>
                    </div>
                    <p className="text-xs text-white font-['Mansalva']">Use good light for natural clarity</p>
                  </div>
                  <div className="bg-[#A4B58C] rounded-2xl p-4 text-center shadow-sm hover:shadow-md transform transition-all duration-300 hover:translate-y-[-3px]">
                    <div className="mx-auto h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center mb-2">
                      <span className="text-blue-500 text-lg">🔍</span>
                    </div>
                    <p className="text-xs text-white font-['Mansalva']">Get a closeup view of leaves or flower</p>
                  </div>
                  <div className="bg-[#A4B58C] rounded-2xl p-4 text-center shadow-sm hover:shadow-md transform transition-all duration-300 hover:translate-y-[-3px]">
                    <div className="mx-auto h-10 w-10 rounded-full bg-green-100 flex items-center justify-center mb-2">
                      <span className="text-green-500 text-lg">🌿</span>
                    </div>
                    <p className="text-xs text-white font-['Mansalva']">Try multiple angles if needed</p>
                  </div>
                </div>
              </div>

              {/* Not sure section */}
              <div className="bg-[#E6BCAD] bg-opacity-70 p-6 rounded-2xl mb-8 transform transition-all duration-300 hover:bg-opacity-80 hover:shadow-md">
                <h3 className="text-md font-medium text-[#8B9D7D] font-['Mansalva']">Not sure about your plant?</h3>
                <p className="mt-1 text-sm text-[#4A5D41] font-['Mansalva']">Plugin can sometimes get it wrong.</p>
                <div className="mt-2 flex space-x-3">
                  <button 
                    onClick={handleTryAgain}
                    className="inline-flex items-center justify-center px-4 py-2 text-sm leading-4 font-medium rounded-full shadow-sm text-white bg-[#8B9D7D] hover:bg-[#7A8B6D] focus:outline-none font-['Mansalva'] h-10 transition-all duration-300 hover:shadow-md transform hover:translate-y-[-2px]"
                  >
                    Try Again
                  </button>
                  <button 
                    onClick={handleAskExpert}
                    className="inline-flex items-center justify-center px-4 py-2 text-sm leading-4 font-medium rounded-full shadow-sm text-white bg-[#8B9D7D] hover:bg-[#7A8B6D] focus:outline-none font-['Mansalva'] h-10 transition-all duration-300 hover:shadow-md transform hover:translate-y-[-2px]"
                  >
                    Ask Expert
                  </button>
                </div>
              </div>

              {/* Expert verification section - only shown when Ask Expert is clicked */}
              {showExpertForm && (
                <div className={`bg-white py-6 px-6 rounded-2xl mb-8 shadow-sm animate-fadeIn transform transition-all duration-300 hover:shadow-md`}>
                  <h3 className="text-md font-medium text-[#8B9D7D] font-['Mansalva'] mb-5">Submit This Plant for Expert Verification</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-start">
                    {/* Image Upload Section */}
                    <div className="md:col-span-1">
                      <div 
                        onClick={handleExpertImageClick}
                        className={`h-24 w-full border-2 border-[#4A5D41] border-opacity-30 border-dashed rounded-2xl flex items-center justify-center cursor-pointer hover:border-[#8B9D7D] transition-colors duration-200 ${expertImage ? 'bg-white' : 'bg-[#E5E1D6]'}`}
                      >
                        {expertImage ? (
                          <div className="relative w-full h-full">
                            <img
                              src={expertImage}
                              alt="Plant for expert"
                              className="w-full h-full object-cover rounded-2xl"
                            />
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setExpertImage(null);
                              }}
                              className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 shadow-md"
                            >
                              <svg
                                className="h-3 w-3"
                                fill="none"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            </button>
                          </div>
                        ) : (
                          <PhotoIcon className="h-10 w-10 text-[#8B9D7D] opacity-60" />
                        )}
                        <input
                          ref={expertImageRef}
                          type="file"
                          className="sr-only"
                          accept="image/*"
                          onChange={handleExpertImageUpload}
                        />
                      </div>
                      <p className="text-xs text-center text-[#4A5D41] mt-1 font-['Mansalva']">
                        Click to upload image
                      </p>
                    </div>
                    
                    {/* Form Fields */}
                    <div className="md:col-span-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Description Textarea */}
                        <div className="md:col-span-2">
                          <textarea
                            placeholder="Describe the plant and where you found it..."
                            rows="3"
                            className="w-full px-3 py-2 border border-[#E6BCAD] border-opacity-30 rounded-2xl focus:outline-none focus:ring-1 focus:ring-[#8B9D7D] bg-white shadow-sm font-['Mansalva'] text-sm resize-none"
                          ></textarea>
                        </div>
                        
                        {/* Location Dropdown */}
                        <div>
                          <select
                            className="w-full px-3 py-2 h-10 border border-[#E6BCAD] border-opacity-30 rounded-2xl focus:outline-none focus:ring-1 focus:ring-[#8B9D7D] bg-white shadow-sm font-['Mansalva'] text-sm text-[#4A5D41]"
                          >
                            {locations.map((location, index) => (
                              <option key={index} value={location} className="text-[#4A5D41]">{location}</option>
                            ))}
                          </select>
                        </div>
                        
                        {/* Submit Button */}
                        <div>
                          <button className="w-full inline-flex justify-center items-center py-2.5 px-3 border border-transparent rounded-full shadow-sm text-sm font-medium text-white bg-[#8B9D7D] hover:bg-[#7A8B6D] focus:outline-none font-['Mansalva'] h-10 transition-all duration-300 hover:shadow-md transform hover:translate-y-[-2px]">
                            Submit to Expert
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer */}
        <footer>
          <div 
            className="bg-[#F3F1EC] rounded-xl p-6 shadow-md max-w-6xl mx-auto mb-8 transition-all duration-500 hover:shadow-lg overflow-hidden"
            style={{ animation: 'fadeIn 0.8s ease-out forwards', animationDelay: '0.4s', opacity: 0 }}
          >
            <div className="p-4 text-center font-['HachiMaruPop']">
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
        </footer>
      </div>
    </div>
  );
}

// Add this CSS at the bottom of the file to define animations
const styles = document.createElement('style');
styles.textContent = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
  }
  
  .animate-fadeIn {
    animation: fadeIn 0.5s ease-out forwards;
  }
  
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  
  .animate-spin {
    animation: spin 1s linear infinite;
  }
  
  @keyframes float {
    0% { transform: translateY(0px); }
    50% { transform: translateY(-8px); }
    100% { transform: translateY(0px); }
  }
`;
document.head.appendChild(styles); 