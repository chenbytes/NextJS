import React, { useState } from 'react';
import { useUser } from '../context/UserContext';
import GameLayout from '../components/GameLayout';
import Head from 'next/head';

export default function UsernameSystemDemo() {
  const {
    username,
    userId,
    userProfiles,
    isInitialized,
    showUsernamePrompt,
    addNewProfile,
    switchToUser,
    promptForUsername,
    clearCurrentProfileData,
    initializeUser
  } = useUser();

  const [newProfileName, setNewProfileName] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const showMessage = (msg, type = 'info') => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3000);
  };

  const handleAddProfile = async () => {
    if (!newProfileName.trim()) {
      showMessage('Please enter a profile name', 'error');
      return;
    }

    setIsLoading(true);
    try {
      await addNewProfile(newProfileName.trim());
      setNewProfileName('');
      showMessage(`Profile "${newProfileName.trim()}" created successfully!`, 'success');
    } catch (error) {
      showMessage(error.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSwitchProfile = async (profile) => {
    setIsLoading(true);
    try {
      const success = await switchToUser(profile.username, profile.id);
      if (success) {
        showMessage(`Switched to profile "${profile.username}"`, 'success');
      } else {
        showMessage('Failed to switch profile', 'error');
      }
    } catch (error) {
      showMessage('Error switching profile', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearData = async () => {
    if (window.confirm(`Are you sure you want to delete the current profile "${username}" and all its data?`)) {
      try {
        await clearCurrentProfileData();
        showMessage('Current profile data cleared', 'info');
      } catch (error) {
        showMessage('Error clearing profile data: ' + error.message, 'error');
      }
    }
  };

  const handleReinitialize = async () => {
    setIsLoading(true);
    try {
      await initializeUser();
      showMessage('User data reinitialized', 'info');
    } catch (error) {
      showMessage('Error reinitializing user data', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <GameLayout>
      <Head>
        <title>Username System Demo - Jack, Fetch!</title>
      </Head>
      
      <div className="max-w-4xl mx-auto p-6 space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-[#219cd9] mb-4">
            Username System Demo 🐾
          </h1>
          <p className="text-gray-600">
            Test and demonstrate the complete username management system
          </p>
        </div>

        {/* Status Message */}
        {message && (
          <div className={`p-4 rounded-lg text-center ${
            message.includes('Error') || message.includes('Failed') 
              ? 'bg-red-100 text-red-800 border border-red-200'
              : message.includes('success') 
                ? 'bg-green-100 text-green-800 border border-green-200'
                : 'bg-blue-100 text-blue-800 border border-blue-200'
          }`}>
            {message}
          </div>
        )}

        {/* Current Status */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Current Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <strong>Initialized:</strong> <span className={isInitialized ? 'text-green-600' : 'text-red-600'}>{isInitialized ? 'Yes' : 'No'}</span>
            </div>
            <div>
              <strong>Show Prompt:</strong> <span className={showUsernamePrompt ? 'text-orange-600' : 'text-green-600'}>{showUsernamePrompt ? 'Yes' : 'No'}</span>
            </div>
            <div>
              <strong>Current Username:</strong> <span className="font-mono">{username || 'None'}</span>
            </div>
            <div>
              <strong>User ID:</strong> <span className="font-mono">{userId || 'None'}</span>
            </div>
            <div className="md:col-span-2">
              <strong>Total Profiles:</strong> <span className="font-mono">{userProfiles.length}</span>
            </div>
          </div>
        </div>

        {/* Storage Information */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Storage Information</h2>
          <div className="text-sm text-gray-600 space-y-2">
            <p><strong>localStorage:</strong> Stores current username, user ID, profiles, and last active username</p>
            <p><strong>Cookies:</strong> Backup storage that persists across browser sessions (30 days)</p>
            <p><strong>Database:</strong> Permanent storage of all user profiles</p>
            <p><strong>Priority:</strong> localStorage → Cookies → Database → New User Prompt</p>
          </div>
        </div>

        {/* User Profiles */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">User Profiles ({userProfiles.length})</h2>
          
          {userProfiles.length > 0 ? (
            <div className="space-y-3 mb-6">
              {userProfiles.map((profile) => (
                <div key={profile.id} className={`p-4 rounded-lg border flex items-center justify-between ${
                  profile.username === username 
                    ? 'bg-blue-50 border-blue-200' 
                    : 'bg-gray-50 border-gray-200'
                }`}>
                  <div>
                    <div className="font-semibold flex items-center">
                      {profile.username}
                      {profile.username === username && (
                        <span className="ml-2 px-2 py-1 bg-blue-500 text-white text-xs rounded">
                          Current
                        </span>
                      )}
                    </div>
                    <div className="text-sm text-gray-500">
                      ID: {profile.id} | Created: {new Date(profile.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  {profile.username !== username && (
                    <button
                      onClick={() => handleSwitchProfile(profile)}
                      disabled={isLoading}
                      className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
                    >
                      Switch
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 mb-6">No profiles found</p>
          )}

          {/* Add New Profile */}
          <div className="border-t pt-4">
            <h3 className="font-semibold mb-3">Add New Profile</h3>
            <div className="flex gap-3">
              <input
                type="text"
                value={newProfileName}
                onChange={(e) => setNewProfileName(e.target.value)}
                placeholder="Enter profile name..."
                className="flex-1 px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                maxLength={50}
              />
              <button
                onClick={handleAddProfile}
                disabled={!newProfileName.trim() || isLoading}
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:opacity-50"
              >
                Add Profile
              </button>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={promptForUsername}
              disabled={isLoading}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
            >
              Show Username Prompt
            </button>
            
            <button
              onClick={handleReinitialize}
              disabled={isLoading}
              className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 disabled:opacity-50"
            >
              Reinitialize System
            </button>
            
            <button
              onClick={handleClearData}
              disabled={isLoading}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 disabled:opacity-50"
            >
              Clear Current Profile
            </button>
          </div>
        </div>

        {/* System Features */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">System Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-green-600 mb-2">✅ Implemented Features</h3>
              <ul className="text-sm space-y-1">
                <li>• Multi-layer storage (localStorage + cookies + database)</li>
                <li>• Automatic user initialization on first visit</li>
                <li>• Multiple user profile support</li>
                <li>• Profile switching with memory of last active user</li>
                <li>• Username validation and error handling</li>
                <li>• Persistent sessions across browser restarts</li>
                <li>• Clean user interface with modal prompts</li>
                <li>• Profile-specific data clearing functionality</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-blue-600 mb-2">🔄 Flow Process</h3>
              <ol className="text-sm space-y-1">
                <li>1. Check localStorage for current user</li>
                <li>2. If not found, check cookies</li>
                <li>3. If not found, check database for profiles</li>
                <li>4. If profiles exist, use last active user</li>
                <li>5. If none found, show username prompt</li>
                <li>6. Save new username to all storage layers</li>
                <li>7. Remember last active user for future visits</li>
              </ol>
            </div>
          </div>
        </div>

        {/* Loading Overlay */}
        {isLoading && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 flex items-center space-x-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span>Processing...</span>
            </div>
          </div>
        )}
      </div>
    </GameLayout>
  );
}