import { createContext, useContext, useState, useEffect } from "react";
import Cookies from "js-cookie";

export const UserContext = createContext();

export function UserProvider({ children }) {
  const [username, setUsername] = useState("");
  const [userId, setUserId] = useState(null);
  const [userProfiles, setUserProfiles] = useState([]);
  const [isInitialized, setIsInitialized] = useState(false);
  const [showUsernamePrompt, setShowUsernamePrompt] = useState(false);
  const [isProfilesLoading, setIsProfilesLoading] = useState(false);

  // Initialize user data on component mount
  useEffect(() => {
    initializeUser();
  }, []);

  // Storage keys
  const STORAGE_KEYS = {
    USERNAME: 'current_username',
    USER_ID: 'current_user_id',
    PROFILES: 'user_profiles',
    LAST_ACTIVE: 'last_active_username'
  };

  // Cookie options (30 days expiry)
  const COOKIE_OPTIONS = {
    expires: 30,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  };

  const initializeUser = async () => {
    try {
      // Step 1: Check localStorage
      const localUsername = localStorage.getItem(STORAGE_KEYS.USERNAME);
      const localUserId = localStorage.getItem(STORAGE_KEYS.USER_ID);
      const localProfiles = JSON.parse(localStorage.getItem(STORAGE_KEYS.PROFILES) || '[]');

      if (localUsername && localUserId) {
        console.log("Found user in localStorage:", localUsername);
        setUsername(localUsername);
        setUserId(parseInt(localUserId));
        setUserProfiles(localProfiles);
        setIsInitialized(true);
        return;
      }

      // Step 2: Check cookies
      const cookieUsername = Cookies.get(STORAGE_KEYS.USERNAME);
      const cookieUserId = Cookies.get(STORAGE_KEYS.USER_ID);
      const cookieProfiles = Cookies.get(STORAGE_KEYS.PROFILES);

      if (cookieUsername && cookieUserId) {
        console.log("Found user in cookies:", cookieUsername);
        // Restore to localStorage
        localStorage.setItem(STORAGE_KEYS.USERNAME, cookieUsername);
        localStorage.setItem(STORAGE_KEYS.USER_ID, cookieUserId);
        if (cookieProfiles) {
          localStorage.setItem(STORAGE_KEYS.PROFILES, cookieProfiles);
        }
        
        setUsername(cookieUsername);
        setUserId(parseInt(cookieUserId));
        setUserProfiles(cookieProfiles ? JSON.parse(cookieProfiles) : []);
        setIsInitialized(true);
        return;
      }

      // Step 3: Check database for existing profiles
      const dbProfiles = await fetchUserProfilesFromDatabase();
      if (dbProfiles.length > 0) {
        console.log("Found profiles in database:", dbProfiles);
        setUserProfiles(dbProfiles);
        
        // Check for last active username
        const lastActive = localStorage.getItem(STORAGE_KEYS.LAST_ACTIVE) || 
                          Cookies.get(STORAGE_KEYS.LAST_ACTIVE);
        
        if (lastActive) {
          const lastActiveProfile = dbProfiles.find(p => p.username === lastActive);
          if (lastActiveProfile) {
            await switchToUser(lastActiveProfile.username, lastActiveProfile.id);
            setIsInitialized(true);
            return;
          }
        }
      }

      // Step 4: No user found anywhere, show prompt
      console.log("No user found, showing prompt");
      setIsInitialized(true);
      setShowUsernamePrompt(true);
    } catch (error) {
      console.error('Error initializing user:', error);
      setIsInitialized(true);
      setShowUsernamePrompt(true);
    }
  };

  const fetchUserProfilesFromDatabase = async () => {
    try {
      setIsProfilesLoading(true);
      console.log('fetchUserProfilesFromDatabase: Making GET request to /api/users');
      const response = await fetch('/api/users');
      console.log('fetchUserProfilesFromDatabase: Response status:', response.status);
      
      if (response.ok) {
        const profiles = await response.json();
        console.log('fetchUserProfilesFromDatabase: Received profiles:', profiles);
        const formattedProfiles = profiles.map(profile => ({
          id: profile.id,
          username: profile.username,
          createdAt: profile.created_at,
          lastActive: profile.last_active
        }));
        
        // Sort by last active, then by creation date
        formattedProfiles.sort((a, b) => {
          if (a.lastActive && b.lastActive) {
            return new Date(b.lastActive) - new Date(a.lastActive);
          }
          if (a.lastActive && !b.lastActive) return -1;
          if (!a.lastActive && b.lastActive) return 1;
          return new Date(b.createdAt) - new Date(a.createdAt);
        });
        
        setUserProfiles(formattedProfiles);
        return formattedProfiles;
      } else {
        const errorText = await response.text();
        console.error('fetchUserProfilesFromDatabase: API error:', response.status, errorText);
        throw new Error(`API returned ${response.status}: ${errorText}`);
      }
    } catch (error) {
      console.error('Error fetching profiles from database:', error);
      return [];
    } finally {
      setIsProfilesLoading(false);
    }
  };

  const saveUserToAllStorages = (username, userId, profiles = null) => {
    // Save to localStorage
    localStorage.setItem(STORAGE_KEYS.USERNAME, username);
    localStorage.setItem(STORAGE_KEYS.USER_ID, userId.toString());
    localStorage.setItem(STORAGE_KEYS.LAST_ACTIVE, username);
    
    if (profiles) {
      localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
    }

    // Save to cookies
    Cookies.set(STORAGE_KEYS.USERNAME, username, COOKIE_OPTIONS);
    Cookies.set(STORAGE_KEYS.USER_ID, userId.toString(), COOKIE_OPTIONS);
    Cookies.set(STORAGE_KEYS.LAST_ACTIVE, username, COOKIE_OPTIONS);
    
    if (profiles) {
      Cookies.set(STORAGE_KEYS.PROFILES, JSON.stringify(profiles), COOKIE_OPTIONS);
    }
  };

  const saveUserToDatabase = async (username) => {
    try {
      console.log("Saving username to database:", username);
      
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username }),
      });

      const data = await response.json();
      console.log("Database response:", data);
      
      if (response.ok) {
        const newUserId = data.userId;
        const newProfile = { id: newUserId, username, createdAt: new Date().toISOString() };
        
        // Update profiles
        const updatedProfiles = [...userProfiles];
        const existingIndex = updatedProfiles.findIndex(p => p.username === username);
        if (existingIndex === -1) {
          updatedProfiles.push(newProfile);
        }
        
        setUserId(newUserId);
        setUsername(username);
        setUserProfiles(updatedProfiles);
        
        // Save to all storages
        saveUserToAllStorages(username, newUserId, updatedProfiles);
        
        console.log("Username saved successfully:", username);
        return newUserId;
      } else {
        // Handle specific error cases
        if (response.status === 400 && data.error) {
          throw new Error(data.error);
        } else if (data.error === "Username already exists" || data.message === "User already exists") {
          throw new Error('Username already exists');
        } else {
          throw new Error(data.error || 'Failed to save user');
        }
      }
    } catch (error) {
      console.error('Error saving user:', error);
      throw error;
    }
  };

  const addNewProfile = async (newUsername) => {
    if (!newUsername.trim()) {
      throw new Error('Username cannot be empty');
    }

    try {
      const newUserId = await saveUserToDatabase(newUsername.trim());
      if (newUserId) {
        // Refresh profiles list to include the new profile
        await fetchUserProfilesFromDatabase();
        setShowUsernamePrompt(false);
        return true;
      }
      return false;
    } catch (error) {
      // Re-throw the error so it can be handled by the calling component
      throw error;
    }
  };

  const renameProfile = async (profileId, newUsername) => {
    if (!newUsername.trim()) {
      throw new Error('Username cannot be empty');
    }

    try {
      const response = await fetch('/api/users', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          userId: profileId,
          newUsername: newUsername.trim()
        }),
      });

      const data = await response.json();
      
      if (response.ok) {
        // Update local state if renaming current user
        if (profileId === userId) {
          setUsername(newUsername.trim());
          saveUserToAllStorages(newUsername.trim(), userId, userProfiles);
        }
        
        // Refresh profiles list
        await fetchUserProfilesFromDatabase();
        
        return true;
      } else {
        throw new Error(data.error || 'Failed to rename profile');
      }
    } catch (error) {
      console.error('Error renaming profile:', error);
      throw error;
    }
  };

  const refreshProfiles = async () => {
    return await fetchUserProfilesFromDatabase();
  };

  const duplicateProfile = async (sourceProfileId, newUsername) => {
    if (!newUsername.trim()) {
      throw new Error('Username cannot be empty');
    }

    try {
      // First create the new profile
      const newUserId = await saveUserToDatabase(newUsername.trim());
      if (!newUserId) {
        throw new Error('Failed to create new profile');
      }

      // Copy scores from source profile to new profile
      const response = await fetch('/api/scores');
      if (response.ok) {
        const allScores = await response.json();
        const sourceScores = allScores.filter(score => score.user_id === sourceProfileId);
        
        // Copy each score to the new profile
        for (const score of sourceScores) {
          await fetch('/api/scores', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              userId: newUserId,
              playerName: newUsername.trim(),
              game: score.game,
              score: score.score,
              difficulty: score.difficulty,
              timeCompleted: score.time_completed
            }),
          });
        }
      }

      // Refresh profiles list
      await fetchUserProfilesFromDatabase();
      
      return newUserId;
    } catch (error) {
      console.error('Error duplicating profile:', error);
      throw error;
    }
  };

  const switchToUser = async (selectedUsername, selectedUserId = null) => {
    try {
      console.log('switchToUser called with:', selectedUsername, selectedUserId);
      let targetUserId = selectedUserId;
      
      // If userId not provided, find it in profiles or database
      if (!targetUserId) {
        console.log('No userId provided, searching in profiles...');
        const profile = userProfiles.find(p => p.username === selectedUsername);
        if (profile) {
          targetUserId = profile.id;
          console.log('Found profile in userProfiles:', profile);
        } else {
          // Fetch from database
          console.log('Profile not found in userProfiles, fetching from database...');
          const dbProfiles = await fetchUserProfilesFromDatabase();
          const dbProfile = dbProfiles.find(p => p.username === selectedUsername);
          if (dbProfile) {
            targetUserId = dbProfile.id;
            console.log('Found profile in database:', dbProfile);
          }
        }
      }

      if (!targetUserId) {
        console.error('User not found:', selectedUsername);
        throw new Error('User not found');
      }

      // Update last active timestamp for the selected user
      try {
        await fetch('/api/users', {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ 
            userId: targetUserId, 
            lastActive: true 
          }),
        });
      } catch (error) {
        console.warn('Failed to update last active timestamp:', error);
        // Don't fail the switch operation for this
      }

      console.log('Setting username and userId:', selectedUsername, targetUserId);
      setUsername(selectedUsername);
      setUserId(targetUserId);
      
      // Update profiles to reflect new order
      await fetchUserProfilesFromDatabase();
      
      // Update last active user
      console.log('Saving user to all storages...');
      saveUserToAllStorages(selectedUsername, targetUserId, userProfiles);
      
      console.log("Successfully switched to user:", selectedUsername);
      return true;
    } catch (error) {
      console.error('Error in switchToUser:', error);
      return false;
    }
  };

  const promptForUsername = () => {
    setShowUsernamePrompt(true);
  };

  const dismissUsernamePrompt = () => {
    setShowUsernamePrompt(false);
  };

  const clearCurrentProfileData = async () => {
    if (!username || !userId) {
      console.log('No current user to clear');
      return;
    }

    try {
      // Delete user and their scores from database
      await fetch('/api/users', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, userId }),
      });

      // Remove the current user from profiles list
      const updatedProfiles = userProfiles.filter(profile => profile.id !== userId);
      setUserProfiles(updatedProfiles);

      // Update storage with remaining profiles
      localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(updatedProfiles));
      Cookies.set(STORAGE_KEYS.PROFILES, JSON.stringify(updatedProfiles), COOKIE_OPTIONS);

      // If there are other profiles, switch to the first one
      if (updatedProfiles.length > 0) {
        const nextProfile = updatedProfiles[0];
        await switchToUser(nextProfile.username, nextProfile.id);
      } else {
        // No profiles left, clear everything and show prompt
        setUsername("");
        setUserId(null);
        localStorage.removeItem(STORAGE_KEYS.USERNAME);
        localStorage.removeItem(STORAGE_KEYS.USER_ID);
        localStorage.removeItem(STORAGE_KEYS.LAST_ACTIVE);
        Cookies.remove(STORAGE_KEYS.USERNAME);
        Cookies.remove(STORAGE_KEYS.USER_ID);
        Cookies.remove(STORAGE_KEYS.LAST_ACTIVE);
        setShowUsernamePrompt(true);
      }

      console.log('Current profile data cleared successfully');
    } catch (error) {
      console.error('Error clearing current profile data:', error);
    }
  };

  const clearAllUserData = () => {
    // Clear localStorage
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });

    // Clear cookies
    Object.values(STORAGE_KEYS).forEach(key => {
      Cookies.remove(key);
    });

    // Reset state
    setUsername("");
    setUserId(null);
    setUserProfiles([]);
    setShowUsernamePrompt(true);
  };

  return (
    <UserContext.Provider value={{ 
      username, 
      setUsername, 
      userId, 
      setUserId,
      userProfiles,
      isInitialized,
      isProfilesLoading,
      showUsernamePrompt,
      saveUserToDatabase,
      addNewProfile,
      renameProfile,
      duplicateProfile,
      refreshProfiles,
      switchToUser,
      promptForUsername,
      dismissUsernamePrompt,
      clearAllUserData,
      clearCurrentProfileData,
      initializeUser
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}