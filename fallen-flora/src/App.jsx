import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { GoogleOAuthProvider } from '@react-oauth/google';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import PlantIdentifier from './pages/PlantIdentifier';
import Map from './pages/Map';
import PlantLibrary from './pages/PlantLibrary';
import Dashboard from './pages/Dashboard';
import BotanistDashboard from './pages/BotanistDashboard';
import AdminDashboard from './pages/AdminDashboard';
import PlantReview from './pages/PlantReview';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import BotanistSignUp from './pages/BotanistSignUp';
import PlantDetails from './pages/PlantDetails';
import SubmitPlant from './pages/SubmitPlant';
import SubmitLocation from './pages/SubmitLocation';
import VerifyEmail from './pages/VerifyEmail';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

function App() {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-[#E5E1D6]">
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/identify" element={<PlantIdentifier />} />
              <Route path="/map" element={<Map />} />
              <Route path="/plants" element={<PlantLibrary />} />
              <Route path="/plants/:id" element={<PlantDetails />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/botanist" element={<BotanistDashboard />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/review/:id" element={<PlantReview />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<SignUp />} />
              <Route path="/botanist-signup" element={<BotanistSignUp />} />
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/submit-plant" element={<SubmitPlant />} />
              <Route path="/submit-location" element={<SubmitLocation />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AuthProvider>
    </GoogleOAuthProvider>
  );
}

export default App;