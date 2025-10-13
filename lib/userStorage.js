import Cookies from 'js-cookie';

// Storage keys configuration
export const STORAGE_KEYS = {
  USERNAME: 'current_username',
  USER_ID: 'current_user_id', 
  PROFILES: 'user_profiles',
  LAST_ACTIVE: 'last_active_username'
};

// Cookie options (30 days expiry)
export const COOKIE_OPTIONS = {
  expires: 30,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax'
};

/**
 * Utility class for managing user data across localStorage, cookies, and database
 */
export class UserStorageManager {
  
  /**
   * Save user data to localStorage
   */
  static saveToLocalStorage(username, userId, profiles = null) {
    try {
      localStorage.setItem(STORAGE_KEYS.USERNAME, username);
      localStorage.setItem(STORAGE_KEYS.USER_ID, userId.toString());
      localStorage.setItem(STORAGE_KEYS.LAST_ACTIVE, username);
      
      if (profiles) {
        localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
      }
      
      console.log('User data saved to localStorage:', { username, userId });
      return true;
    } catch (error) {
      console.error('Error saving to localStorage:', error);
      return false;
    }
  }

  /**
   * Get user data from localStorage
   */
  static getFromLocalStorage() {
    try {
      const username = localStorage.getItem(STORAGE_KEYS.USERNAME);
      const userId = localStorage.getItem(STORAGE_KEYS.USER_ID);
      const profiles = localStorage.getItem(STORAGE_KEYS.PROFILES);
      const lastActive = localStorage.getItem(STORAGE_KEYS.LAST_ACTIVE);

      return {
        username,
        userId: userId ? parseInt(userId) : null,
        profiles: profiles ? JSON.parse(profiles) : [],
        lastActive
      };
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return { username: null, userId: null, profiles: [], lastActive: null };
    }
  }

  /**
   * Save user data to cookies
   */
  static saveToCookies(username, userId, profiles = null) {
    try {
      Cookies.set(STORAGE_KEYS.USERNAME, username, COOKIE_OPTIONS);
      Cookies.set(STORAGE_KEYS.USER_ID, userId.toString(), COOKIE_OPTIONS);
      Cookies.set(STORAGE_KEYS.LAST_ACTIVE, username, COOKIE_OPTIONS);
      
      if (profiles) {
        Cookies.set(STORAGE_KEYS.PROFILES, JSON.stringify(profiles), COOKIE_OPTIONS);
      }
      
      console.log('User data saved to cookies:', { username, userId });
      return true;
    } catch (error) {
      console.error('Error saving to cookies:', error);
      return false;
    }
  }

  /**
   * Get user data from cookies
   */
  static getFromCookies() {
    try {
      const username = Cookies.get(STORAGE_KEYS.USERNAME);
      const userId = Cookies.get(STORAGE_KEYS.USER_ID);
      const profiles = Cookies.get(STORAGE_KEYS.PROFILES);
      const lastActive = Cookies.get(STORAGE_KEYS.LAST_ACTIVE);

      return {
        username,
        userId: userId ? parseInt(userId) : null,
        profiles: profiles ? JSON.parse(profiles) : [],
        lastActive
      };
    } catch (error) {
      console.error('Error reading from cookies:', error);
      return { username: null, userId: null, profiles: [], lastActive: null };
    }
  }

  /**
   * Save user data to all storage methods
   */
  static saveToAllStorages(username, userId, profiles = null) {
    const localStorageSuccess = this.saveToLocalStorage(username, userId, profiles);
    const cookiesSuccess = this.saveToCookies(username, userId, profiles);
    
    return localStorageSuccess && cookiesSuccess;
  }

  /**
   * Clear data for a specific user profile
   */
  static clearProfileData(username, userId) {
    try {
      const currentData = this.getFromLocalStorage();
      
      // Remove the specific profile from profiles list
      if (currentData.profiles && Array.isArray(currentData.profiles)) {
        const updatedProfiles = currentData.profiles.filter(
          profile => profile.id !== userId && profile.username !== username
        );
        
        localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(updatedProfiles));
        Cookies.set(STORAGE_KEYS.PROFILES, JSON.stringify(updatedProfiles), COOKIE_OPTIONS);
      }
      
      // If this was the current user, clear current user data
      if (currentData.username === username || currentData.userId === userId) {
        localStorage.removeItem(STORAGE_KEYS.USERNAME);
        localStorage.removeItem(STORAGE_KEYS.USER_ID);
        localStorage.removeItem(STORAGE_KEYS.LAST_ACTIVE);
        
        Cookies.remove(STORAGE_KEYS.USERNAME);
        Cookies.remove(STORAGE_KEYS.USER_ID);
        Cookies.remove(STORAGE_KEYS.LAST_ACTIVE);
      }
      
      console.log(`Profile data cleared for user: ${username} (ID: ${userId})`);
      return true;
    } catch (error) {
      console.error('Error clearing profile data:', error);
      return false;
    }
  }

  /**
   * Clear all user data from localStorage
   */
  static clearLocalStorage() {
    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        localStorage.removeItem(key);
      });
      console.log('localStorage cleared');
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      return false;
    }
  }

  /**
   * Clear all user data from cookies
   */
  static clearCookies() {
    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        Cookies.remove(key);
      });
      console.log('Cookies cleared');
      return true;
    } catch (error) {
      console.error('Error clearing cookies:', error);
      return false;
    }
  }

  /**
   * Clear all user data from all storage methods
   */
  static clearAllStorages() {
    const localStorageCleared = this.clearLocalStorage();
    const cookiesCleared = this.clearCookies();
    
    return localStorageCleared && cookiesCleared;
  }

  /**
   * Validate username format
   */
  static validateUsername(username) {
    if (!username || typeof username !== 'string') {
      return { valid: false, error: 'Username is required' };
    }

    const trimmedUsername = username.trim();
    
    if (trimmedUsername.length === 0) {
      return { valid: false, error: 'Username cannot be empty' };
    }

    if (trimmedUsername.length < 2) {
      return { valid: false, error: 'Username must be at least 2 characters long' };
    }

    if (trimmedUsername.length > 50) {
      return { valid: false, error: 'Username must be 50 characters or less' };
    }

    // Check for valid characters (letters, numbers, spaces, hyphens, underscores)
    const validUsernameRegex = /^[a-zA-Z0-9\s\-_]+$/;
    if (!validUsernameRegex.test(trimmedUsername)) {
      return { valid: false, error: 'Username can only contain letters, numbers, spaces, hyphens, and underscores' };
    }

    return { valid: true, username: trimmedUsername };
  }

  /**
   * Fetch user profiles from database
   */
  static async fetchProfilesFromDatabase() {
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const profiles = await response.json();
        return profiles.map(profile => ({
          id: profile.id,
          username: profile.username,
          createdAt: profile.created_at
        }));
      }
      return [];
    } catch (error) {
      console.error('Error fetching profiles from database:', error);
      return [];
    }
  }

  /**
   * Save user to database
   */
  static async saveToDatabase(username) {
    try {
      const validation = this.validateUsername(username);
      if (!validation.valid) {
        throw new Error(validation.error);
      }

      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: validation.username }),
      });

      const data = await response.json();
      
      if (response.ok) {
        console.log('User saved to database:', data);
        return {
          success: true,
          userId: data.userId,
          username: validation.username
        };
      } else {
        throw new Error(data.error || 'Failed to save user to database');
      }
    } catch (error) {
      console.error('Error saving user to database:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Initialize user data by checking localStorage → cookies → database
   */
  static async initializeUserData() {
    console.log('Initializing user data...');

    // Step 1: Check localStorage
    const localData = this.getFromLocalStorage();
    if (localData.username && localData.userId) {
      console.log('User found in localStorage:', localData.username);
      return {
        source: 'localStorage',
        username: localData.username,
        userId: localData.userId,
        profiles: localData.profiles,
        found: true
      };
    }

    // Step 2: Check cookies
    const cookieData = this.getFromCookies();
    if (cookieData.username && cookieData.userId) {
      console.log('User found in cookies:', cookieData.username);
      
      // Restore to localStorage
      this.saveToLocalStorage(cookieData.username, cookieData.userId, cookieData.profiles);
      
      return {
        source: 'cookies',
        username: cookieData.username,
        userId: cookieData.userId,
        profiles: cookieData.profiles,
        found: true
      };
    }

    // Step 3: Check database for existing profiles
    const dbProfiles = await this.fetchProfilesFromDatabase();
    if (dbProfiles.length > 0) {
      console.log('Profiles found in database:', dbProfiles);
      
      // Check for last active username
      const lastActive = localData.lastActive || cookieData.lastActive;
      if (lastActive) {
        const lastActiveProfile = dbProfiles.find(p => p.username === lastActive);
        if (lastActiveProfile) {
          this.saveToAllStorages(lastActiveProfile.username, lastActiveProfile.id, dbProfiles);
          return {
            source: 'database',
            username: lastActiveProfile.username,
            userId: lastActiveProfile.id,
            profiles: dbProfiles,
            found: true
          };
        }
      }

      return {
        source: 'database',
        profiles: dbProfiles,
        found: false,
        promptNeeded: true
      };
    }

    // Step 4: No user found anywhere
    console.log('No user data found anywhere');
    return {
      source: 'none',
      found: false,
      promptNeeded: true,
      profiles: []
    };
  }
}

export default UserStorageManager;