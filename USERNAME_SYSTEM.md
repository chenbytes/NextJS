# Username System Documentation

## Overview
This username system provides a complete solution for managing user identities without traditional authentication. It supports multiple profiles, persistent storage across browser sessions, and seamless user experience.

## Architecture

### Storage Layers (Priority Order)
1. **localStorage** - Fast access, primary storage
2. **Cookies** - Cross-session persistence (30 days)
3. **Database** - Permanent storage, shared across devices

### Key Components

#### UserContext (`context/UserContext.js`)
Central state management for user data with the following features:
- User initialization and profile management
- Multi-storage synchronization
- Profile switching
- Username validation

#### UsernamePrompt (`components/UsernamePrompt.jsx`)
Modal component for username input and profile selection:
- First-time user onboarding
- Profile selection from existing users
- New profile creation
- Error handling and validation

#### UserProfileManager (`components/UserProfileManager.jsx`)
Header component for profile management:
- Current user display
- Profile switching dropdown
- Add new profile option
- Clear data functionality

#### UserStorageManager (`lib/userStorage.js`)
Utility class for storage operations:
- localStorage management
- Cookie management
- Database operations
- Data validation

## User Flow

### First Visit
1. System checks localStorage → cookies → database
2. If no data found, shows username prompt
3. User enters username
4. System validates and saves to all storage layers
5. User is logged in and ready to use the app

### Returning Visit
1. System checks localStorage for current user
2. If found, user is automatically logged in
3. If not in localStorage, checks cookies
4. If found in cookies, restores to localStorage
5. If not in cookies, checks database for profiles
6. If profiles exist, shows selection or uses last active
7. If no profiles, treats as first visit

### Profile Management
- Users can create multiple profiles
- Switch between profiles instantly
- Last active profile is remembered
- All profiles are synced across storage layers

## API Endpoints

### POST `/api/users`
Create or retrieve user by username
```json
{
  "username": "string (2-50 chars, alphanumeric + spaces/hyphens/underscores)"
}
```

### GET `/api/users`
Get all user profiles
```json
[
  {
    "id": 1,
    "username": "john_doe",
    "created_at": "2025-01-01T00:00:00.000Z"
  }
]
```

### GET `/api/users?username=john_doe`
Get specific user by username

### DELETE `/api/users`
Delete user by username
```json
{
  "username": "john_doe"
}
```

## Usage Examples

### Basic Usage
```jsx
import { useUser } from '../context/UserContext';

function MyComponent() {
  const { username, userId, userProfiles } = useUser();
  
  return (
    <div>
      {username ? (
        <p>Welcome, {username}!</p>
      ) : (
        <p>Please log in</p>
      )}
    </div>
  );
}
```

### Profile Management
```jsx
import { useUser } from '../context/UserContext';

function ProfileSwitcher() {
  const { userProfiles, switchToUser, addNewProfile } = useUser();
  
  const handleSwitchProfile = async (profile) => {
    await switchToUser(profile.username, profile.id);
  };
  
  const handleAddProfile = async (username) => {
    await addNewProfile(username);
  };
  
  // Render profile UI...
}
```

### Storage Management
```jsx
import UserStorageManager from '../lib/userStorage';

// Initialize user data
const userData = await UserStorageManager.initializeUserData();

// Save to all storage layers
UserStorageManager.saveToAllStorages(username, userId, profiles);

// Clear all data
UserStorageManager.clearAllStorages();
```

## Configuration

### Cookie Settings
```javascript
const COOKIE_OPTIONS = {
  expires: 30,                                    // 30 days
  secure: process.env.NODE_ENV === 'production', // HTTPS only in production
  sameSite: 'lax'                                // CSRF protection
};
```

### Storage Keys
```javascript
const STORAGE_KEYS = {
  USERNAME: 'current_username',
  USER_ID: 'current_user_id',
  PROFILES: 'user_profiles',
  LAST_ACTIVE: 'last_active_username'
};
```

### Username Validation
- Minimum length: 2 characters
- Maximum length: 50 characters
- Allowed characters: letters, numbers, spaces, hyphens, underscores
- Pattern: `/^[a-zA-Z0-9\s\-_]+$/`

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Security Considerations

1. **No Sensitive Data**: System doesn't store passwords or sensitive information
2. **Input Validation**: All usernames are validated on both client and server
3. **SQL Injection Protection**: Parameterized queries used throughout
4. **XSS Prevention**: Proper input sanitization and validation
5. **Cookie Security**: Secure flags and SameSite protection in production

## Testing

### Manual Testing
Visit `/username-demo` to access the demo page with:
- Current system status display
- Profile management tools
- Storage testing utilities
- Action buttons for all features

### Test Scenarios
1. **First Visit**: Clear all data and visit the site
2. **Return Visit**: Refresh the page, close/reopen browser
3. **Multi-Profile**: Create multiple profiles and switch between them
4. **Data Persistence**: Test localStorage, cookies, and database layers
5. **Error Handling**: Try invalid usernames, network errors, etc.

## Troubleshooting

### Common Issues
1. **Username not persisting**: Check browser storage settings
2. **Profile not switching**: Verify database connection
3. **Prompt not showing**: Check `showUsernamePrompt` state
4. **Cookie not working**: Verify domain and security settings

### Debug Tools
- Browser DevTools → Application → Local Storage
- Browser DevTools → Application → Cookies
- Database query logs
- Console logs in UserContext and storage manager

## Future Enhancements

### Potential Features
- User avatars and customization
- Profile import/export
- Guest mode option
- Profile analytics and statistics
- Integration with external authentication providers
- Offline mode support
- Profile backup and restore

### Performance Optimizations
- Lazy loading of profile data
- Caching strategies
- Background sync
- Reduced API calls

## Dependencies
- `js-cookie`: Cookie management
- `mysql2`: Database connectivity
- `next.js`: Framework and API routes
- `react`: UI components

## Files Structure
```
/context/
  UserContext.js           # Main context provider
/components/
  UsernamePrompt.jsx       # Username input modal
  UserProfileManager.jsx   # Profile management dropdown
/lib/
  userStorage.js          # Storage utility functions
/pages/
  /api/
    users.js              # User API endpoints
  username-demo.jsx       # Demo and testing page
```