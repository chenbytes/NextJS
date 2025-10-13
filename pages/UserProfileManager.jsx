import { useState } from 'react';
import { useUser } from '../context/UserContext';

export default function UserProfileManager({ className = '' }) {
  const userContext = useUser();
  const {
    username,
    setUsername,
    setUserId,
    userProfiles,
    isProfilesLoading,
    switchToUser,
    addNewProfile,
    renameProfile,
    duplicateProfile,
    refreshProfiles,
    promptForUsername,
    clearCurrentProfileData
  } = userContext;

  console.log('UserProfileManager rendered with context:', userContext);

  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showAddProfileForm, setShowAddProfileForm] = useState(false);
  const [showRenameForm, setShowRenameForm] = useState(false);
  const [showDuplicateForm, setShowDuplicateForm] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [selectedProfileForAction, setSelectedProfileForAction] = useState(null);
  const [actionMenuProfileId, setActionMenuProfileId] = useState(null);
  const [usernameError, setUsernameError] = useState('');

  const handleSwitchProfile = async (profile) => {
    console.log('=== SWITCH PROFILE START ===');
    console.log('Profile to switch to:', profile);
    
    if (!profile || !profile.username) {
      console.error('Invalid profile:', profile);
      return;
    }
    
    if (profile.username === username) {
      console.log('Already on this profile');
      setIsOpen(false);
      return;
    }

    setIsLoading(true);
    
    try {
      const success = await switchToUser(profile.username, profile.id);
      if (success) {
        setIsOpen(false);
        console.log('Profile switched successfully to:', profile.username);
        
        // Force page reload to ensure all components update
        window.location.reload();
      } else {
        throw new Error('Failed to switch profile');
      }
    } catch (error) {
      console.error('Error in handleSwitchProfile:', error);
      alert('Failed to switch profile: ' + error.message);
    } finally {
      setIsLoading(false);
    }
    console.log('=== SWITCH PROFILE END ===');
  };

  const handleAddNewProfile = () => {
    console.log('Opening add profile form...');
    setShowAddProfileForm(true);
    setNewUsername('');
    setUsernameError('');
    setActionMenuProfileId(null);
  };

  const handleCreateNewProfile = async (e) => {
    e.preventDefault();
    if (!newUsername.trim()) return;

    setIsLoading(true);
    try {
      const success = await addNewProfile(newUsername.trim());
      
      if (success) {
        // Switch to the new profile immediately
        const updatedProfiles = await refreshProfiles();
        const newProfile = updatedProfiles.find(p => p.username === newUsername.trim());
        
        if (newProfile) {
          setUsername(newProfile.username);
          setUserId(newProfile.id);
          
          // Update localStorage
          localStorage.setItem('current_username', newProfile.username);
          localStorage.setItem('current_user_id', newProfile.id.toString());
          localStorage.setItem('last_active_username', newProfile.username);
          
          // Close forms and reload to refresh everything
          setShowAddProfileForm(false);
          setIsOpen(false);
          window.location.reload();
        }
      }
    } catch (error) {
      console.error('Error creating profile:', error);
      
      // Show more user-friendly error messages
      let errorMessage = error.message;
      if (error.message === 'Username already exists') {
        errorMessage = `The username "${newUsername.trim()}" is already taken. Please choose a different username.`;
      } else if (error.message.includes('Username must be at least')) {
        errorMessage = 'Username must be at least 2 characters long.';
      } else if (error.message.includes('Username must be 50 characters')) {
        errorMessage = 'Username must be 50 characters or less.';
      } else if (error.message.includes('Username can only contain')) {
        errorMessage = 'Username can only contain letters, numbers, spaces, hyphens, and underscores.';
      }
      
      alert('Failed to create profile: ' + errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRenameProfile = (profile) => {
    setSelectedProfileForAction(profile);
    setNewUsername(profile.username);
    setUsernameError('');
    setShowRenameForm(true);
    setActionMenuProfileId(null);
  };

  const handleConfirmRename = async (e) => {
    e.preventDefault();
    if (!newUsername.trim() || !selectedProfileForAction) return;

    setIsLoading(true);
    try {
      await renameProfile(selectedProfileForAction.id, newUsername.trim());
      setShowRenameForm(false);
      setSelectedProfileForAction(null);
      setNewUsername('');
      
      // If we renamed the current user, reload the page
      if (selectedProfileForAction.id === userContext.userId) {
        window.location.reload();
      }
    } catch (error) {
      console.error('Error renaming profile:', error);
      alert('Failed to rename profile: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDuplicateProfile = (profile) => {
    setSelectedProfileForAction(profile);
    setNewUsername(profile.username + ' Copy');
    setUsernameError('');
    setShowDuplicateForm(true);
    setActionMenuProfileId(null);
  };

  const handleConfirmDuplicate = async (e) => {
    e.preventDefault();
    if (!newUsername.trim() || !selectedProfileForAction) return;

    setIsLoading(true);
    try {
      const newUserId = await duplicateProfile(selectedProfileForAction.id, newUsername.trim());
      if (newUserId) {
        setShowDuplicateForm(false);
        setSelectedProfileForAction(null);
        setNewUsername('');
        
        // Optionally switch to the new profile
        const updatedProfiles = await refreshProfiles();
        const newProfile = updatedProfiles.find(p => p.username === newUsername.trim());
        if (newProfile) {
          await handleSwitchProfile(newProfile);
        }
      }
    } catch (error) {
      console.error('Error duplicating profile:', error);
      alert('Failed to duplicate profile: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancelNewProfile = () => {
    setShowAddProfileForm(false);
    setShowRenameForm(false);
    setShowDuplicateForm(false);
    setNewUsername('');
    setSelectedProfileForAction(null);
    setUsernameError('');
  };

  const validateUsername = (username) => {
    const trimmed = username.trim();
    
    if (!trimmed) {
      return '';
    }
    
    if (trimmed.length < 2) {
      return 'Username must be at least 2 characters long';
    }
    
    if (trimmed.length > 50) {
      return 'Username must be 50 characters or less';
    }
    
    const validUsernameRegex = /^[a-zA-Z0-9\s\-_]+$/;
    if (!validUsernameRegex.test(trimmed)) {
      return 'Username can only contain letters, numbers, spaces, hyphens, and underscores';
    }
    
    // Check for duplicate in current profiles
    const isDuplicate = userProfiles.some(profile => 
      profile.username.toLowerCase() === trimmed.toLowerCase() &&
      profile.id !== selectedProfileForAction?.id // Exclude current profile when renaming
    );
    
    if (isDuplicate) {
      return 'Username already exists';
    }
    
    return '';
  };

  const handleUsernameChange = (value) => {
    setNewUsername(value);
    const error = validateUsername(value);
    setUsernameError(error);
  };

  const handleClearCurrentProfile = async () => {
    console.log('Clearing current profile data...');
    
    if (window.confirm(`Are you sure you want to delete the profile "${username}" and all its data? This action cannot be undone.`)) {
      setIsLoading(true);
      try {
        await clearCurrentProfileData();
        setIsOpen(false);
      } catch (error) {
        console.error('Error clearing current profile:', error);
        alert('Error clearing profile: ' + error.message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  if (!username) return null;

  return (
    <div className={`relative z-50 ${className}`} style={{ position: 'relative' }}>
      {/* Current User Display */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 text-white font-bold shadow hover:bg-white/40 transition relative z-50"
      >
        <div className="w-6 h-6 bg-white/30 rounded-full flex items-center justify-center text-white font-semibold text-sm">
          {username.charAt(0).toUpperCase()}
        </div>
        <span className="hidden md:inline">{username}</span>
        <span className="md:hidden text-lg" role="img" aria-label="Profile">👤</span>
        <svg
          className={`w-4 h-4 text-white transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-[999]" 
            onClick={() => {
              setIsOpen(false);
              setActionMenuProfileId(null);
            }}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
          />
          
          {/* Menu */}
          <div 
            className="absolute right-0 w-64 bg-white border border-gray-200 rounded-lg shadow-xl z-[1000]" 
            style={{ 
              position: 'absolute', 
              top: 'calc(100% + 8px)', 
              right: '0',
              zIndex: 1000,
              minWidth: '256px'
            }}
          >
            <div className="p-2">
              {!showAddProfileForm ? (
                <>
                  <div className="px-3 py-2 text-sm text-gray-500 border-b border-gray-100">
                    Switch Profile
                  </div>
                  
                  {/* Profile List */}
                  <div className="max-h-48 overflow-y-auto">
                    {isProfilesLoading ? (
                      <div className="flex items-center justify-center py-4">
                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                        <span className="ml-2 text-sm text-gray-500">Loading profiles...</span>
                      </div>
                    ) : userProfiles.length === 0 ? (
                      <div className="px-3 py-4 text-sm text-gray-500 text-center">
                        No profiles found
                      </div>
                    ) : (
                      userProfiles.map((profile) => (
                        <div
                          key={profile.id}
                          className={`group relative flex items-center px-3 py-2 text-sm rounded-md transition-colors ${
                            profile.username === username
                              ? 'bg-blue-100 text-blue-800'
                              : 'hover:bg-gray-100 text-gray-700'
                          }`}
                        >
                          <button
                            onClick={() => handleSwitchProfile(profile)}
                            disabled={isLoading}
                            className="flex-1 flex items-center space-x-2 text-left disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                              profile.username === username
                                ? 'bg-blue-500 text-white'
                                : 'bg-gray-300 text-gray-600'
                            }`}>
                              {profile.username.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="truncate">{profile.username}</div>
                              {profile.lastActive && (
                                <div className="text-xs text-gray-400">
                                  Last active: {new Date(profile.lastActive).toLocaleDateString()}
                                </div>
                              )}
                            </div>
                            {profile.username === username && (
                              <svg className="w-4 h-4 text-blue-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                          </button>
                          
                          {/* Action Menu Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActionMenuProfileId(actionMenuProfileId === profile.id ? null : profile.id);
                            }}
                            className="ml-2 p-1 opacity-0 group-hover:opacity-100 hover:bg-gray-200 rounded transition-all"
                          >
                            <svg className="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
                            </svg>
                          </button>

                          {/* Action Menu Dropdown */}
                          {actionMenuProfileId === profile.id && (
                            <div className="absolute right-0 top-8 z-[1001] bg-white border border-gray-200 rounded-md shadow-lg py-1 min-w-[120px]">
                              <button
                                onClick={() => handleRenameProfile(profile)}
                                className="w-full text-left px-3 py-1 text-sm hover:bg-gray-100 text-gray-700"
                              >
                                Rename
                              </button>
                              <button
                                onClick={() => handleDuplicateProfile(profile)}
                                className="w-full text-left px-3 py-1 text-sm hover:bg-gray-100 text-gray-700"
                              >
                                Duplicate
                              </button>
                              {profile.username === username && (
                                <button
                                  onClick={handleClearCurrentProfile}
                                  className="w-full text-left px-3 py-1 text-sm hover:bg-red-50 text-red-700"
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  {/* Actions */}
                  <div className="border-t border-gray-100 mt-2 pt-2">
                    <button
                      onClick={handleAddNewProfile}
                      disabled={isLoading}
                      className="w-full text-left px-3 py-2 text-sm text-green-700 hover:bg-green-50 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div className="flex items-center space-x-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        <span>Add New Profile</span>
                      </div>
                    </button>
                    
                    <button
                      onClick={async () => {
                        setIsLoading(true);
                        await refreshProfiles();
                        setIsLoading(false);
                      }}
                      disabled={isLoading}
                      className="w-full text-left px-3 py-2 text-sm text-blue-700 hover:bg-blue-50 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <div className="flex items-center space-x-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        <span>Refresh Profiles</span>
                      </div>
                    </button>
                  </div>
                </>
              ) : showRenameForm ? (
                /* Rename Profile Form */
                <div className="relative">
                  <button
                    onClick={handleCancelNewProfile}
                    disabled={isLoading}
                    className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-50"
                    type="button"
                    aria-label="Close rename form"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                  
                  <div className="px-3 py-2 text-sm text-gray-500 border-b border-gray-100 pr-8">
                    Rename Profile: {selectedProfileForAction?.username}
                  </div>
                  
                  <form onSubmit={handleConfirmRename} className="p-3">
                    <div className="mb-3">
                      <input
                        type="text"
                        value={newUsername}
                        onChange={(e) => handleUsernameChange(e.target.value)}
                        placeholder="Enter new username..."
                        className={`w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500 bg-white ${
                          usernameError ? 'border-red-300' : 'border-gray-300'
                        }`}
                        disabled={isLoading}
                        maxLength={50}
                        required
                        autoFocus
                      />
                      {usernameError && (
                        <p className="text-xs text-red-600 mt-1">{usernameError}</p>
                      )}
                    </div>
                    
                    <div className="flex space-x-2">
                      <button
                        type="submit"
                        disabled={isLoading || !newUsername.trim() || usernameError || newUsername.trim() === selectedProfileForAction?.username}
                        className="flex-1 px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isLoading ? 'Renaming...' : 'Rename'}
                      </button>
                      
                      <button
                        type="button"
                        onClick={handleCancelNewProfile}
                        disabled={isLoading}
                        className="px-3 py-2 text-sm bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              ) : showDuplicateForm ? (
                /* Duplicate Profile Form */
                <div className="relative">
                  <button
                    onClick={handleCancelNewProfile}
                    disabled={isLoading}
                    className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-50"
                    type="button"
                    aria-label="Close duplicate form"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                  
                  <div className="px-3 py-2 text-sm text-gray-500 border-b border-gray-100 pr-8">
                    Duplicate Profile: {selectedProfileForAction?.username}
                  </div>
                  
                  <form onSubmit={handleConfirmDuplicate} className="p-3">
                    <div className="mb-2">
                      <p className="text-xs text-gray-600 mb-2">
                        This will create a new profile with all scores copied from the original.
                      </p>
                      <input
                        type="text"
                        value={newUsername}
                        onChange={(e) => handleUsernameChange(e.target.value)}
                        placeholder="Enter username for duplicate..."
                        className={`w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500 bg-white ${
                          usernameError ? 'border-red-300' : 'border-gray-300'
                        }`}
                        disabled={isLoading}
                        maxLength={50}
                        required
                        autoFocus
                      />
                      {usernameError && (
                        <p className="text-xs text-red-600 mt-1">{usernameError}</p>
                      )}
                    </div>
                    
                    <div className="flex space-x-2">
                      <button
                        type="submit"
                        disabled={isLoading || !newUsername.trim() || usernameError}
                        className="flex-1 px-3 py-2 text-sm bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isLoading ? 'Duplicating...' : 'Duplicate'}
                      </button>
                      
                      <button
                        type="button"
                        onClick={handleCancelNewProfile}
                        disabled={isLoading}
                        className="px-3 py-2 text-sm bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                /* Add New Profile Form */
                <div className="relative">
                  {/* X button to close form */}
                  <button
                    onClick={handleCancelNewProfile}
                    disabled={isLoading}
                    className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-50"
                    type="button"
                    aria-label="Close new profile form"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                  
                  <div className="px-3 py-2 text-sm text-gray-500 border-b border-gray-100 pr-8">
                    Add New Profile
                  </div>
                  
                  <form onSubmit={handleCreateNewProfile} className="p-3">
                    <div className="mb-3">
                      <input
                        type="text"
                        value={newUsername}
                        onChange={(e) => handleUsernameChange(e.target.value)}
                        placeholder="Enter username..."
                        className={`w-full px-3 py-2 text-sm border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-500 bg-white ${
                          usernameError ? 'border-red-300' : 'border-gray-300'
                        }`}
                        disabled={isLoading}
                        maxLength={50}
                        required
                        autoFocus
                      />
                      {usernameError && (
                        <p className="text-xs text-red-600 mt-1">{usernameError}</p>
                      )}
                    </div>
                    
                    <div className="flex space-x-2">
                      <button
                        type="submit"
                        disabled={isLoading || !newUsername.trim() || usernameError}
                        className="flex-1 px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isLoading ? 'Creating...' : 'Create'}
                      </button>
                      
                      <button
                        type="button"
                        onClick={handleCancelNewProfile}
                        disabled={isLoading}
                        className="px-3 py-2 text-sm bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>

            {/* Loading State */}
            {isLoading && (
              <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center rounded-lg">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}