import { Link } from 'react-router-dom';
import { CameraIcon, MapPinIcon, BookOpenIcon } from '@heroicons/react/24/outline';
import { useEffect } from 'react';
import newBackgroundImg from '../assets/ellen-volkova-wyw-aSEz2-s-unsplash.jpg';
import trilliumImg from '../assets/trillium.jpg';
import japaneseMapleImg from '../assets/japanese maple.jpg';
import cattailImg from '../assets/cattail.jpg';
import emailBg from '../assets/email background.jpg';
import '../styles/fonts.css';

const howItWorks = [
  {
    icon: CameraIcon,
    description: 'Upload or Take a Photo of the wild plant in question'
  },
  {
    icon: BookOpenIcon,
    description: 'AI identifies & finds the exact classification for you'
  },
  {
    icon: MapPinIcon,
    description: 'Find out where to forage for these plants'
  }
];

const featuredPlants = [
  {
    name: 'Trillium',
    image: trilliumImg,
    href: '/library/trillium',
    status: 'Learn More'
  },
  {
    name: 'Japanese Maple',
    image: japaneseMapleImg,
    href: '/library/japanese-maple',
    status: 'Learn More'
  },
  {
    name: 'Cattail',
    image: cattailImg,
    href: '/library/cattail',
    status: 'Learn More'
  }
];

export default function Home() {
  useEffect(() => {
    // Add additional keyframes for animations
    const style = document.createElement('style');
    style.textContent = `
      @keyframes float {
        0% { transform: translateY(0px); }
        50% { transform: translateY(-8px); }
        100% { transform: translateY(0px); }
      }
      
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
    `;
    document.head.appendChild(style);
    
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-slide-up', 'opacity-100');
          entry.target.classList.remove('opacity-0', 'translate-y-10');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.animate-on-scroll').forEach((el) => {
      el.classList.add('opacity-0', 'translate-y-10');
      observer.observe(el);
    });

    return () => {
      observer.disconnect();
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div className="container relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-['HachiMaruPop']">
      {/* Hero section */}
      <div className="relative h-[600px] group rounded-2xl overflow-hidden shadow-sm">
        <div className="absolute inset-0">
          <img
            src={newBackgroundImg}
            alt="Close-up of dark green plant with weathered leaves"
            className="w-full h-full object-cover transform scale-105 group-hover:scale-100 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/40"></div>
        </div>
        <div className="relative z-10 flex flex-col items-center justify-center h-full text-center text-white p-8">
          <h1 className="text-5xl md:text-7xl font-['Miltonian'] tracking-wide animate-fade-in">
            <span className="block text-[#A3B899] transition-colors duration-300">Discover.</span>
            <span className="block mt-2 text-[#A3B899] transition-colors duration-300">Identify.</span>
            <span className="block mt-2 text-[#A3B899] transition-colors duration-300">Forage.</span>
          </h1>
          <p className="mt-8 max-w-lg mx-auto text-lg text-[#A3B899] animate-slide-up">
            AI-powered wild plant identification and foraging made beautifully simple.
          </p>
          <Link
            to="/identify"
            className="mt-8 px-8 py-3 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] 
                     transition-all duration-300 transform hover:scale-105 hover:shadow-lg
                     animate-bounce-subtle"
          >
            Get Started
          </Link>
        </div>
      </div>

      {/* How It Works section */}
      <div className="bg-[#E5E1D6] rounded-2xl shadow-sm overflow-hidden">
        <div className="p-8">
          <h2 className="text-3xl font-['Miltonian'] text-center text-[#4A5D41] mb-12 animate-on-scroll">
            How It Works
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {howItWorks.map((step, index) => (
              <div 
                key={index} 
                className="animate-on-scroll flex flex-col items-center p-8 bg-[#F5F2EA] rounded-xl shadow-sm
                         hover:shadow-md transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="h-16 w-16 bg-[#E5E1D6] rounded-full flex items-center justify-center mb-4
                              animate-float">
                  <step.icon className="h-8 w-8 text-[#8B9D7D]" />
                </div>
                <p className="text-center text-[#4A5D41]">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Plants Library Preview */}
      <div className="bg-[#E5E1D6] rounded-2xl shadow-sm overflow-hidden">
        <div className="p-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-['Miltonian'] text-[#4A5D41] animate-on-scroll">Plants Library</h2>
            <Link
              to="/library"
              className="inline-flex items-center text-[#A3B899] hover:text-[#8B9D7D] transition-colors duration-300 animate-on-scroll"
            >
              Show More
              <svg className="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredPlants.map((plant) => (
              <div key={plant.name} className="group relative animate-on-scroll overflow-hidden rounded-xl bg-[#F5F2EA]">
                <div className="aspect-w-4 aspect-h-3 rounded-xl overflow-hidden bg-gray-100">
                  <img
                    src={plant.image}
                    alt={plant.name}
                    className="object-cover object-center transform group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent 
                                opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <div className="absolute bottom-4 left-4 transform translate-y-4 opacity-0 
                              group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                  <h3 className="text-2xl font-medium text-white">{plant.name}</h3>
                  <Link
                    to={plant.href}
                    className="mt-2 inline-block px-4 py-1 bg-[#8B9D7D] text-[#F3F1EC] text-sm rounded-full 
                             hover:bg-[#7A8B6D] transition-colors duration-300"
                  >
                    {plant.status}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Newsletter Section */}
      <div className="relative rounded-2xl shadow-sm overflow-hidden h-[300px]">
        <div className="absolute inset-0">
          <img
            src={emailBg}
            alt="Nature background"
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-[#D4B4A7]/80"></div>
        </div>
        <div className="relative z-10 h-full flex flex-col items-center justify-center p-12 text-center">
          <h2 className="text-3xl font-['Miltonian'] text-[#4A5D41] mb-4">
            Stay in the Loop
          </h2>
          <p className="text-[#4A5D41] mb-8 max-w-2xl">
            Subscribe to get updates on foraging guides, plant identification tips, and more.
          </p>
          <form className="w-full max-w-md space-y-4">
            <input
              type="email"
              placeholder="Enter your Email address..."
              className="w-full px-6 py-3 rounded-full border-0 focus:ring-2 focus:ring-[#8B9D7D] focus:outline-none bg-white/90 text-[#4A5D41] placeholder-[#A3B899]"
            />
            <button
              type="submit"
              className="px-8 py-2 bg-[#8B9D7D] text-[#F3F1EC] rounded-full hover:bg-[#7A8B6D] 
                       transition-colors duration-300 transform hover:scale-105"
            >
              Subscribe
            </button>
          </form>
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