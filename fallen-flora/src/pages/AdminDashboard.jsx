import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import trilliumImg from '../assets/trillium.jpg';
import japaneseMapleImg from '../assets/japanese maple.jpg';
import cattailImg from '../assets/cattail.jpg';
import '../styles/fonts.css';
import { authService } from '../services/apiService';

// Dummy data for content management
const contentItems = [
  {
    id: 1,
    title: 'Western Trillium',
    type: 'Plant',
    status: 'Published',
    author: 'taylor_botanist',
    lastUpdated: '2023-10-10',
    image: trilliumImg
  },
  {
    id: 2,
    title: 'Japanese Maple',
    type: 'Plant',
    status: 'Published',
    author: 'casey_botanist',
    lastUpdated: '2023-09-28',
    image: japaneseMapleImg
  },
  {
    id: 3,
    title: 'Cedar Grove Forest',
    type: 'Location',
    status: 'Under Review',
    author: 'alex_johnson',
    lastUpdated: '2023-10-22',
    image: cattailImg
  }
];

export default function AdminDashboard() {
  // State variables
  const [activeTab, setActiveTab] = useState('users');
  const [isLoaded, setIsLoaded] = useState(false);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserData, setNewUserData] = useState({
    name: '',
    email: '',
    password: '',
    isAdmin: false,
    isBotanist: false,
  });

  // Refs
  const usersRef = useRef(null);
  const statisticsRef = useRef(null);
  const settingsRef = useRef(null);
  
  // Auth context
  const { isLoggedIn, user } = useAuth();
  
  // Update activeTab when clicking on tab links
  const handleTabClick = (tab) => {
    setActiveTab(tab);
  };

  // Fetch users data from the API
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      console.log('Fetching users...');
      const response = await authService.getAllUsers();
      console.log('API Response:', response);
      
      // Handle the correct response structure
      const usersData = response.data || [];
      console.log('Users data:', usersData);
      
      setUsers(usersData);
      setTotalUsers(response.count || usersData.length || 0);
    } catch (err) {
      console.error('Error fetching users:', err);
      setError(err.message || 'Failed to fetch users. Please try again later.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Handle search function
  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  // Filtered users based on search term
  const filteredUsers = users.filter(user => {
    const searchLower = searchTerm.toLowerCase();
    return (
      user.name?.toLowerCase().includes(searchLower) ||
      user.email?.toLowerCase().includes(searchLower) ||
      user.username?.toLowerCase().includes(searchLower)
    );
  });

  // Pagination helpers
  const usersPerPage = 10;
  const maxPage = Math.ceil(filteredUsers.length / usersPerPage);
  
  // Get current page users
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  
  // Change page
  const paginate = (pageNumber) => {
    if (pageNumber > 0 && pageNumber <= maxPage) {
      setCurrentPage(pageNumber);
    }
  };

  // Approve botanist status
  const approveBotanist = useCallback(async (userId) => {
    try {
      await authService.approveBotanist(userId);
      
      // Update user in the state
      setUsers(users.map(user => 
        user._id === userId ? { ...user, isBotanist: true, isBotanistVerified: true } : user
      ));
      
      setSuccessMessage('Botanist status approved successfully');
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      setError(err.message || 'Failed to approve botanist status');
      
      // Clear error message after 3 seconds
      setTimeout(() => {
        setError('');
      }, 3000);
    }
  }, [users]);
  
  // Verify botanist
  const verifyBotanist = useCallback(async (userId) => {
    try {
      await authService.verifyBotanist(userId);
      
      // Update user in the state
      setUsers(users.map(user => 
        user._id === userId ? { ...user, isBotanistVerified: true } : user
      ));
      
      setSuccessMessage('Botanist verified successfully');
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      setError(err.message || 'Failed to verify botanist');
      
      // Clear error message after 3 seconds
      setTimeout(() => {
        setError('');
      }, 3000);
    }
  }, [users]);
  
  // Handle user deletion
  const handleDeleteUser = useCallback(async (userId) => {
    try {
      await authService.deleteUser(userId);
      
      // Update the local state
      setUsers(users.filter(user => user._id !== userId));
      
      setSuccessMessage('User deleted successfully');
      setShowDeleteModal(false);
      setUserToDelete(null);
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      setError(err.message || 'Failed to delete user');
      setShowDeleteModal(false);
      
      // Clear error message after 3 seconds
      setTimeout(() => {
        setError('');
      }, 3000);
    }
  }, [users]);
  
  // Open delete confirmation modal
  const openDeleteModal = useCallback((user) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  }, []);
  
  // Toggle user active status
  const toggleUserStatus = useCallback(async (userId, currentStatus) => {
    try {
      await authService.toggleUserStatus(userId, !currentStatus);
      
      // Update user in the state
      setUsers(users.map(user => 
        user._id === userId ? { ...user, isActive: !currentStatus } : user
      ));
      
      setSuccessMessage(`User ${currentStatus ? 'deactivated' : 'activated'} successfully`);
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      setError(err.message || 'Failed to update user status');
      
      // Clear error message after 3 seconds
      setTimeout(() => {
        setError('');
      }, 3000);
    }
  }, [users]);
  
  // Delete Confirmation Modal
  const DeleteConfirmationModal = ({ isOpen, onClose, onConfirm, user }) => {
    if (!isOpen) return null;
    
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg max-w-md w-full p-6 shadow-xl">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Confirm Delete</h3>
          <p className="text-gray-700 mb-4">
            Are you sure you want to delete user <span className="font-medium">{user?.name || 'Unknown'}</span>?
            This action cannot be undone.
          </p>
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => onConfirm(user._id)}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    );
  };
  
  // Notification Component
  const Notification = ({ message, type }) => {
    if (!message) return null;
    
    return (
      <div className={`fixed top-5 right-5 p-4 rounded-lg shadow-lg z-50 ${
        type === 'error' ? 'bg-red-100 text-red-700 border border-red-200' : 'bg-green-100 text-green-700 border border-green-200'
      }`}>
        <div className="flex items-center">
          {type === 'error' ? (
            <svg className="w-5 h-5 mr-2 text-red-500" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-1-5a1 1 0 112 0v-5a1 1 0 11-2 0v5zm1-7a1 1 0 100 2 1 1 0 000-2z" clipRule="evenodd"></path>
            </svg>
          ) : (
            <svg className="w-5 h-5 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path>
            </svg>
          )}
          {message}
        </div>
      </div>
    );
  };

  // Simulate loading animation on mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, 500);
    
    return () => clearTimeout(timer);
  }, []);
  
  // Fetch users on component mount
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);
  
  // Redirect if not logged in
  if (!isLoggedIn) {
    return <Navigate to="/login" />;
  }
  
  // Check if user is admin
  if (!user?.isAdmin) {
    return <Navigate to="/dashboard" />;
  }

  // Add user handler
  const handleAddUser = useCallback(async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      // Use the register endpoint with admin flag
      const response = await authService.register({
        ...newUserData,
        password: newUserData.password || Math.random().toString(36).slice(-8), // Generate random password if not provided
      });
      
      // Add the new user to the state
      setUsers(prevUsers => [...prevUsers, response.user]);
      setSuccessMessage('User added successfully');
      setShowAddUserModal(false);
      
      // Reset form
      setNewUserData({
        name: '',
        email: '',
        password: '',
        isAdmin: false,
        isBotanist: false,
      });
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      setError(err.message || 'Failed to add user');
      
      // Clear error message after 3 seconds
      setTimeout(() => {
        setError('');
      }, 3000);
    } finally {
      setLoading(false);
    }
  }, [newUserData]);

  // Handle new user form input changes
  const handleNewUserChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewUserData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Add User Modal Component
  const AddUserModal = ({ isOpen, onClose, onSubmit }) => {
    if (!isOpen) return null;
    
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg max-w-md w-full p-6 shadow-xl">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Add New User</h3>
          
          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={newUserData.name}
                onChange={handleNewUserChange}
                className="w-full rounded-lg border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent"
              />
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={newUserData.email}
                onChange={handleNewUserChange}
                className="w-full rounded-lg border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent"
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password (optional)
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={newUserData.password}
                onChange={handleNewUserChange}
                className="w-full rounded-lg border border-gray-300 py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent"
                placeholder="Leave empty for generated password"
              />
              <p className="mt-1 text-xs text-gray-500">
                If left empty, a random password will be generated.
              </p>
            </div>
            
            <div className="flex flex-col space-y-2">
              <label className="text-sm font-medium text-gray-700">User Roles</label>
              
              <div className="flex items-center">
                <input
                  id="isAdmin"
                  name="isAdmin"
                  type="checkbox"
                  checked={newUserData.isAdmin}
                  onChange={handleNewUserChange}
                  className="h-4 w-4 text-[#8B9D7D] border-gray-300 rounded focus:ring-[#8B9D7D] focus:ring-offset-0"
                />
                <label htmlFor="isAdmin" className="ml-2 block text-sm text-gray-700">
                  Admin
                </label>
              </div>
              
              <div className="flex items-center">
                <input
                  id="isBotanist"
                  name="isBotanist"
                  type="checkbox"
                  checked={newUserData.isBotanist}
                  onChange={handleNewUserChange}
                  className="h-4 w-4 text-[#8B9D7D] border-gray-300 rounded focus:ring-[#8B9D7D] focus:ring-offset-0"
                />
                <label htmlFor="isBotanist" className="ml-2 block text-sm text-gray-700">
                  Botanist
                </label>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-[#8B9D7D] text-white rounded-lg hover:bg-[#7A8B6D] transition-colors disabled:opacity-50"
              >
                {loading ? 'Adding...' : 'Add User'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#E5E1D6] pt-8 pb-16 px-4 sm:px-6 lg:px-8">
      {/* Success and Error Notifications */}
      {successMessage && <Notification message={successMessage} type="success" />}
      {error && <Notification message={error} type="error" />}
      
      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal 
        isOpen={showDeleteModal} 
        onClose={() => setShowDeleteModal(false)} 
        onConfirm={handleDeleteUser} 
        user={userToDelete} 
      />
      
      {/* Add User Modal */}
      <AddUserModal
        isOpen={showAddUserModal}
        onClose={() => setShowAddUserModal(false)}
        onSubmit={handleAddUser}
      />
      
      {/* Dashboard Header */}
      <div className={`max-w-7xl mx-auto bg-white rounded-2xl shadow-md overflow-hidden transition-opacity duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}>
        <div className="px-6 py-8 bg-gradient-to-r from-[#8B9D7D] to-[#A4B58C] text-white">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
            <div>
              <h1 className="text-3xl font-bold font-['HachiMaruPop']">Admin Dashboard</h1>
              <p className="mt-2 text-[#F3F1EC]">Manage users, content, and site settings</p>
            </div>
            <div className="mt-4 md:mt-0 flex items-center space-x-4">
              <div className="bg-white/20 text-white px-4 py-2 rounded-lg flex items-center">
                <span className="font-medium">{user?.name || 'Admin'}</span>
                <span className="ml-2 bg-[#E5E1D6] text-[#4A5D41] px-2 py-0.5 text-xs rounded-full">Admin</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Navigation Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px overflow-x-auto">
            <button
              onClick={() => handleTabClick('users')}
              className={`whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm ${
                activeTab === 'users'
                  ? 'border-[#8B9D7D] text-[#8B9D7D]'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Users Management
            </button>
            <button
              onClick={() => handleTabClick('content')}
              className={`whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm ${
                activeTab === 'content'
                  ? 'border-[#8B9D7D] text-[#8B9D7D]'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Content Management
            </button>
            <button
              onClick={() => handleTabClick('statistics')}
              className={`whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm ${
                activeTab === 'statistics'
                  ? 'border-[#8B9D7D] text-[#8B9D7D]'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Statistics
            </button>
            <button
              onClick={() => handleTabClick('settings')}
              className={`whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm ${
                activeTab === 'settings'
                  ? 'border-[#8B9D7D] text-[#8B9D7D]'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Site Settings
            </button>
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      <div className="max-w-7xl mx-auto mt-8">
        {/* Users Management Tab */}
        {activeTab === 'users' && (
          <div 
            ref={usersRef}
            className={`bg-white rounded-2xl shadow-md overflow-hidden transition-all duration-500 ${
              isLoaded ? 'opacity-100 transform-none' : 'opacity-0 transform translate-y-4'
            }`}
          >
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800">User Management</h2>
              <div className="flex space-x-2">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={handleSearch}
                    className="pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent"
                  />
                  <svg
                    className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <button
                  onClick={fetchUsers}
                  className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-300"
                  title="Refresh users"
                >
                  <svg 
                    className="h-5 w-5 text-gray-500" 
                    xmlns="http://www.w3.org/2000/svg" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" 
                    />
                  </svg>
                </button>
                <button
                  onClick={() => setShowAddUserModal(true)}
                  className="bg-[#8B9D7D] text-white px-4 py-2 rounded-lg hover:bg-[#7A8B6D] transition-colors duration-300"
                >
                  Add User
                </button>
              </div>
            </div>
            
            {/* Users Table */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Role
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Joined
                    </th>
                    <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-4 text-center">
                        <div className="flex justify-center">
                          <svg className="animate-spin h-6 w-6 text-[#8B9D7D]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                        </div>
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-4 text-center text-red-600">
                        {error}
                      </td>
                    </tr>
                  ) : filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                        {searchTerm ? "No users found matching your search" : "No users found"}
                      </td>
                    </tr>
                  ) : (
                    currentUsers.map((user) => (
                      <tr key={user._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 bg-[#E5E1D6] rounded-full flex items-center justify-center">
                              <span className="text-[#8B9D7D] font-semibold">
                                {user.name ? user.name.charAt(0).toUpperCase() : "?"}
                              </span>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{user.name}</div>
                              <div className="text-sm text-gray-500">{user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="space-y-1">
                            {user.isAdmin && (
                              <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-purple-100 text-purple-800">
                                Admin
                              </span>
                            )}
                            {user.isBotanist && (
                              <div className="flex flex-col space-y-1">
                                <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                  Botanist
                                </span>
                                {user.isBotanistVerified ? (
                                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                    Verified
                                  </span>
                                ) : (
                                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                    Unverified
                                  </span>
                                )}
                              </div>
                            )}
                            {!user.isAdmin && !user.isBotanist && (
                              <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                User
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                              ${
                                user.isActive
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                          >
                            {user.isActive ? 'Active' : 'Inactive'}
                          </span>
                          {!user.isVerified && (
                            <span className="ml-1 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800">
                              Unverified
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end space-x-2">
                            {user.isBotanist && !user.isBotanistVerified && (
                              <button
                                onClick={() => verifyBotanist(user._id)}
                                className="text-indigo-600 hover:text-indigo-900"
                                title="Verify Botanist"
                              >
                                Verify Botanist
                              </button>
                            )}
                            <button
                              onClick={() => toggleUserStatus(user._id, user.isActive)}
                              className={user.isActive ? "text-amber-600 hover:text-amber-900" : "text-green-600 hover:text-green-900"}
                              title={user.isActive ? "Deactivate User" : "Activate User"}
                            >
                              {user.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                            {user.email !== 'haleem@gmail.com' && (
                              <button
                                onClick={() => openDeleteModal(user)}
                                className="text-red-600 hover:text-red-900"
                                title="Delete User"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            
            {/* Pagination */}
            <div className="px-6 py-4 flex items-center justify-between border-t border-gray-200">
              <div className="flex-1 flex justify-between sm:hidden">
                <button 
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  Previous
                </button>
                <button 
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === maxPage || maxPage === 0}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
                >
                  Next
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Showing <span className="font-medium">{indexOfFirstUser + 1}</span> to <span className="font-medium">{Math.min(indexOfLastUser, filteredUsers.length)}</span> of{' '}
                    <span className="font-medium">{totalUsers}</span> users
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <button 
                      onClick={() => paginate(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                    >
                      <span className="sr-only">Previous</span>
                      <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </button>
                    
                    {/* Page numbers */}
                    {[...Array(Math.min(maxPage, 5))].map((_, i) => {
                      // Determine which page numbers to show
                      let pageNum;
                      if (maxPage <= 5) {
                        // If we have 5 or fewer pages, show all
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        // If we're near the start, show 1-5
                        pageNum = i + 1;
                      } else if (currentPage >= maxPage - 2) {
                        // If we're near the end, show last 5 pages
                        pageNum = maxPage - 4 + i;
                      } else {
                        // Otherwise show currentPage and 2 on each side
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => paginate(pageNum)}
                          className={`relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium ${
                            currentPage === pageNum 
                              ? 'text-[#8B9D7D] z-10 border-[#8B9D7D]' 
                              : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    
                    <button 
                      onClick={() => paginate(currentPage + 1)}
                      disabled={currentPage === maxPage || maxPage === 0}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                    >
                      <span className="sr-only">Next</span>
                      <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                      </svg>
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Content Management Tab */}
        {activeTab === 'content' && (
          <div className={`bg-white rounded-2xl shadow-md overflow-hidden transition-all duration-500 ${
            isLoaded ? 'opacity-100 transform-none' : 'opacity-0 transform translate-y-4'
          }`}>
            <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-800">Content Management</h2>
              <div className="flex space-x-2">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search content..."
                    className="pl-8 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent"
                  />
                  <svg
                    className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                </div>
                <select className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#8B9D7D] focus:border-transparent">
                  <option value="">All Types</option>
                  <option value="plant">Plants</option>
                  <option value="location">Locations</option>
                  <option value="article">Articles</option>
                </select>
                <button className="bg-[#8B9D7D] text-white px-4 py-2 rounded-lg hover:bg-[#7A8B6D] transition-colors duration-300">
                  Add Content
                </button>
              </div>
            </div>
            
            {/* Content Grid */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {contentItems.map((item) => (
                <div 
                  key={item.id}
                  className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300"
                >
                  <div className="h-48 overflow-hidden">
                    <img 
                      src={item.image} 
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-800">{item.title}</h3>
                        <p className="text-sm text-gray-500">By {item.author}</p>
                      </div>
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full 
                          ${
                            item.status === 'Published'
                              ? 'bg-green-100 text-green-800'
                              : item.status === 'Under Review'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    
                    <div className="mt-4 flex justify-between items-center">
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full 
                          ${
                            item.type === 'Plant'
                              ? 'bg-[#E5E1D6] text-[#8B9D7D]'
                              : item.type === 'Location'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}
                      >
                        {item.type}
                      </span>
                      <span className="text-xs text-gray-500">
                        Updated: {item.lastUpdated}
                      </span>
                    </div>
                    
                    <div className="mt-4 flex justify-end space-x-2">
                      <button className="text-indigo-600 hover:text-indigo-900 text-sm">Edit</button>
                      <button className="text-red-600 hover:text-red-900 text-sm">Remove</button>
                      {item.status !== 'Published' && (
                        <button className="text-green-600 hover:text-green-900 text-sm">Publish</button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Add New Content Card */}
              <div 
                className="border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center p-6 text-center hover:border-[#8B9D7D] hover:bg-gray-50 transition-colors duration-300 cursor-pointer"
                style={{ minHeight: '300px' }}
              >
                <div className="h-12 w-12 bg-[#E5E1D6] rounded-full flex items-center justify-center mb-4">
                  <svg 
                    xmlns="http://www.w3.org/2000/svg" 
                    className="h-6 w-6 text-[#8B9D7D]" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900">Add New Content</h3>
                <p className="mt-1 text-sm text-gray-500">
                  Click to add a new plant, location, or article
                </p>
              </div>
            </div>
            
            {/* Pagination */}
            <div className="px-6 py-4 flex items-center justify-between border-t border-gray-200">
              <div>
                <p className="text-sm text-gray-700">
                  Showing <span className="font-medium">5</span> of <span className="font-medium">24</span> items
                </p>
              </div>
              <div>
                <button className="bg-[#8B9D7D] text-white px-4 py-2 rounded-lg hover:bg-[#7A8B6D] transition-colors duration-300">
                  Load More
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Statistics Tab */}
        {activeTab === 'statistics' && (
          <div 
            ref={statisticsRef}
            className={`bg-white rounded-2xl shadow-md overflow-hidden transition-all duration-500 ${
              isLoaded ? 'opacity-100 transform-none' : 'opacity-0 transform translate-y-4'
            }`}
          >
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800">Platform Statistics</h2>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Activity Overview Card */}
                <div className="bg-white rounded-lg border border-gray-200 p-5 shadow-sm">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Activity Overview</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Total Users</span>
                      <span className="font-semibold text-gray-900">428</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Active Users (Monthly)</span>
                      <span className="font-semibold text-gray-900">315</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">New Plants Submitted</span>
                      <span className="font-semibold text-gray-900">76</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Pending Reviews</span>
                      <span className="font-semibold text-gray-900">12</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Total Plant Entries</span>
                      <span className="font-semibold text-gray-900">247</span>
                    </div>
                  </div>
                </div>
                
                {/* Recent Activity Card */}
                <div className="bg-white rounded-lg border border-gray-200 p-5 shadow-sm md:col-span-2">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Platform Activity</h3>
                  <div className="space-y-4">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                          <svg className="h-5 w-5 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                          </svg>
                        </div>
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-900">New plant submitted by <span className="text-[#8B9D7D]">alex_johnson</span></p>
                        <p className="text-sm text-gray-500">Western Red Cedar • 30 minutes ago</p>
                      </div>
                    </div>
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                          <svg className="h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-900">Plant review completed by <span className="text-[#8B9D7D]">taylor_botanist</span></p>
                        <p className="text-sm text-gray-500">Western Trillium • 2 hours ago</p>
                      </div>
                    </div>
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
                          <svg className="h-5 w-5 text-purple-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </div>
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-900">New location viewed by <span className="text-[#8B9D7D]">jordan_user</span></p>
                        <p className="text-sm text-gray-500">Cedar Grove Forest • 5 hours ago</p>
                      </div>
                    </div>
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <div className="h-8 w-8 rounded-full bg-yellow-100 flex items-center justify-center">
                          <svg className="h-5 w-5 text-yellow-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </div>
                      </div>
                      <div className="ml-4">
                        <p className="text-sm font-medium text-gray-900">Plant details updated by <span className="text-[#8B9D7D]">casey_botanist</span></p>
                        <p className="text-sm text-gray-500">Japanese Maple • 1 day ago</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div 
            ref={settingsRef}
            className={`bg-white rounded-2xl shadow-md overflow-hidden transition-all duration-500 ${
              isLoaded ? 'opacity-100 transform-none' : 'opacity-0 transform translate-y-4'
            }`}
          >
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800">Site Settings</h2>
            </div>
            
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left Column - Settings Categories */}
                <div className="md:col-span-1">
                  <nav className="space-y-1">
                    <button className="w-full flex items-center px-4 py-3 text-left text-sm font-medium rounded-lg bg-[#F3F1EC] text-[#8B9D7D]">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      General Settings
                    </button>
                    <button className="w-full flex items-center px-4 py-3 text-left text-sm font-medium rounded-lg text-gray-700 hover:bg-gray-50">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      Security
                    </button>
                    <button className="w-full flex items-center px-4 py-3 text-left text-sm font-medium rounded-lg text-gray-700 hover:bg-gray-50">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                      </svg>
                      Permissions
                    </button>
                    <button className="w-full flex items-center px-4 py-3 text-left text-sm font-medium rounded-lg text-gray-700 hover:bg-gray-50">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      Notifications
                    </button>
                    <button className="w-full flex items-center px-4 py-3 text-left text-sm font-medium rounded-lg text-gray-700 hover:bg-gray-50">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                      Backup & Export
                    </button>
                  </nav>
                </div>
                
                {/* Right Column - Settings Forms */}
                <div className="md:col-span-2">
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">Site Information</h3>
                      <div className="mt-4 space-y-4">
                        <div>
                          <label htmlFor="site-name" className="block text-sm font-medium text-gray-700">
                            Site Name
                          </label>
                          <input
                            type="text"
                            name="site-name"
                            id="site-name"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#8B9D7D] focus:border-[#8B9D7D]"
                            defaultValue="Fallen Flora"
                          />
                        </div>
                        <div>
                          <label htmlFor="site-description" className="block text-sm font-medium text-gray-700">
                            Site Description
                          </label>
                          <textarea
                            id="site-description"
                            name="site-description"
                            rows={3}
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#8B9D7D] focus:border-[#8B9D7D]"
                            defaultValue="A community platform for plant identification and foraging locations sharing."
                          ></textarea>
                        </div>
                        <div>
                          <label htmlFor="site-logo" className="block text-sm font-medium text-gray-700">
                            Site Logo
                          </label>
                          <div className="mt-1 flex items-center">
                            <div className="flex-shrink-0 h-12 w-12 bg-[#E5E1D6] rounded-md flex items-center justify-center">
                              <span className="text-[#8B9D7D] font-bold">FF</span>
                            </div>
                            <button
                              type="button"
                              className="ml-5 bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#8B9D7D]"
                            >
                              Change
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="pt-5 border-t border-gray-200">
                      <h3 className="text-lg font-medium text-gray-900">API Settings</h3>
                      <div className="mt-4 space-y-4">
                        <div>
                          <label htmlFor="api-key" className="block text-sm font-medium text-gray-700">
                            API Key
                          </label>
                          <div className="mt-1 flex rounded-md shadow-sm">
                            <input
                              type="text"
                              name="api-key"
                              id="api-key"
                              disabled
                              className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-l-md border border-gray-300 bg-gray-50 text-gray-500"
                              defaultValue="sk_live_example123456789"
                            />
                            <button
                              type="button"
                              className="inline-flex items-center px-3 py-2 border border-l-0 border-gray-300 rounded-r-md bg-gray-50 text-gray-500 text-sm"
                            >
                              Regenerate
                            </button>
                          </div>
                        </div>
                        <div>
                          <label htmlFor="webhook-url" className="block text-sm font-medium text-gray-700">
                            Webhook URL
                          </label>
                          <input
                            type="text"
                            name="webhook-url"
                            id="webhook-url"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#8B9D7D] focus:border-[#8B9D7D]"
                            placeholder="https://your-domain.com/api/webhook"
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div className="pt-5 border-t border-gray-200">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#8B9D7D]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="ml-3 inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-[#8B9D7D] hover:bg-[#7A8B6D] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#8B9D7D]"
                        >
                          Save Changes
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 