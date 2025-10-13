import { useState } from 'react';
import { useUser } from '../context/UserContext';

export default function UsernamePrompt() {
  const {
    userProfiles,
    addNewProfile,
    switchToUser,
    dismissUsernamePrompt,
    showUsernamePrompt
  } = useUser();

  const [newUsername, setNewUsername] = useState('');
  const [showNewProfileForm, setShowNewProfileForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!showUsernamePrompt) return null;

  const handleSelectProfile = async (profile) => {
    setIsLoading(true);
    setError('');
    
    try {
      const success = await switchToUser(profile.username, profile.id);
      if (success) {
        dismissUsernamePrompt();
      } else {
        setError('Failed to switch to this profile');
      }
    } catch (err) {
      setError('Error switching profiles');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateNewProfile = async (e) => {
    e.preventDefault();
    if (!newUsername.trim()) return;

    setIsLoading(true);
    setError('');

    try {
      const success = await addNewProfile(newUsername.trim());
      if (success) {
        setNewUsername('');
        setShowNewProfileForm(false);
        dismissUsernamePrompt();
      }
    } catch (err) {
      setError(err.message || 'Failed to create profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelNewProfile = () => {
    setShowNewProfileForm(false);
    setNewUsername('');
    setError('');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-xl">
        <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
          Welcome to Jack, Fetch!
        </h2>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Existing Profiles Section */}
        {userProfiles.length > 0 && !showNewProfileForm && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-3">
              Choose a Profile:
            </h3>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {userProfiles.map((profile) => (
                <button
                  key={profile.id}
                  onClick={() => handleSelectProfile(profile)}
                  disabled={isLoading}
                  className="w-full text-left p-3 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="font-medium text-blue-800">
                    {profile.username}
                  </div>
                  <div className="text-sm text-blue-600">
                    Created: {new Date(profile.createdAt).toLocaleDateString()}
                  </div>
                </button>
              ))}
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-200">
              <button
                onClick={() => setShowNewProfileForm(true)}
                disabled={isLoading}
                className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create New Profile
              </button>
            </div>
          </div>
        )}

        {/* New Profile Form */}
        {(showNewProfileForm || userProfiles.length === 0) && (
          <div className="relative">
            {/* X button - only show when there are existing profiles */}
            {userProfiles.length > 0 && (
              <button
                onClick={handleCancelNewProfile}
                disabled={isLoading}
                className="absolute top-0 right-0 w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-50"
                type="button"
                aria-label="Close new profile form"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
            
            <h3 className="text-lg font-semibold text-gray-700 mb-3 pr-8">
              {userProfiles.length === 0 ? 'Enter Your Username:' : 'Create New Profile:'}
            </h3>
            
            <form onSubmit={handleCreateNewProfile}>
              <div className="mb-4">
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="Enter username..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500 bg-white"
                  disabled={isLoading}
                  maxLength={50}
                  required
                />
              </div>
              
              <div className="flex space-x-3">
                <button
                  type="submit"
                  disabled={isLoading || !newUsername.trim()}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? 'Creating...' : 'Create Profile'}
                </button>
                
                {userProfiles.length > 0 && (
                  <button
                    type="button"
                    onClick={handleCancelNewProfile}
                    disabled={isLoading}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="mt-4 text-center">
            <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
            <p className="text-sm text-gray-600 mt-2">Processing...</p>
          </div>
        )}
      </div>
    </div>
  );
}