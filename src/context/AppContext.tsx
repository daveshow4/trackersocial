import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { AuthState, AccountsState, SocialChannel, SocialAccount, User, PlatformConfig } from '../types';

// Platform configurations
export const PLATFORMS: PlatformConfig[] = [
  {
    id: 'youtube',
    name: 'YouTube',
    color: '#FF0000',
    icon: '🎥',
    searchEnabled: true,
    analyticsEnabled: true
  },
  {
    id: 'instagram',
    name: 'Instagram',
    color: '#E4405F',
    icon: '📷',
    searchEnabled: true,
    analyticsEnabled: true
  },
  {
    id: 'twitter',
    name: 'Twitter',
    color: '#1DA1F2',
    icon: '🐦',
    searchEnabled: true,
    analyticsEnabled: true
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    color: '#000000',
    icon: '🎵',
    searchEnabled: true,
    analyticsEnabled: true
  }
];

// Определяем AppState
interface AppState {
  auth: AuthState;
  accounts: AccountsState;
  socialChannels: SocialChannel[];
  selectedPlatform: 'youtube' | 'instagram' | 'twitter' | 'tiktok';
}

// Начальное состояние
const initialState: AppState = {
  auth: {
    isAuthenticated: false,
    currentUser: null,
    isLoading: false,
    error: null,
  },
  accounts: {
    accounts: [],
    filteredAccounts: [],
    searchQuery: '',
    sortBy: 'newest',
    filterBy: {
      platform: [],
      status: [],
      tags: [],
    },
    selectedAccounts: [],
    isLoading: false,
    error: null,
  },
  socialChannels: [],
  selectedPlatform: 'youtube'
};

// Типы действий
type AuthAction =
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: User }
  | { type: 'AUTH_FAILURE'; payload: string }
  | { type: 'AUTH_LOGOUT' }
  | { type: 'AUTH_CLEAR_ERROR' };

type AccountsAction =
  | { type: 'ACCOUNTS_LOAD_START' }
  | { type: 'ACCOUNTS_LOAD_SUCCESS'; payload: SocialAccount[] }
  | { type: 'ACCOUNTS_LOAD_FAILURE'; payload: string }
  | { type: 'ACCOUNTS_ADD'; payload: SocialAccount }
  | { type: 'ACCOUNTS_UPDATE'; payload: SocialAccount }
  | { type: 'ACCOUNTS_DELETE'; payload: string }
  | { type: 'ACCOUNTS_SET_SEARCH'; payload: string }
  | { type: 'ACCOUNTS_SET_SORT'; payload: 'newest' | 'oldest' | 'username' | 'followers' }
  | { type: 'ACCOUNTS_SET_FILTER'; payload: { platform?: string[]; status?: string[]; tags?: string[] } }
  | { type: 'ACCOUNTS_TOGGLE_SELECTION'; payload: string }
  | { type: 'ACCOUNTS_CLEAR_SELECTION' }
  | { type: 'ACCOUNTS_APPLY_FILTERS' }
  | { type: 'ACCOUNTS_IMPORT_CHANNEL'; payload: { channel: SocialChannel; account: SocialAccount } };

type SocialMediaAction =
  | { type: 'ADD_SOCIAL_CHANNEL'; payload: SocialChannel }
  | { type: 'UPDATE_SOCIAL_CHANNEL'; payload: { id: string; updates: Partial<SocialChannel> } }
  | { type: 'REMOVE_SOCIAL_CHANNEL'; payload: string }
  | { type: 'SET_SOCIAL_CHANNELS'; payload: SocialChannel[] }
  | { type: 'SET_SELECTED_PLATFORM'; payload: 'youtube' | 'instagram' | 'twitter' | 'tiktok' }
  | { type: 'IMPORT_CHANNEL_TO_ACCOUNTS'; payload: { channel: SocialChannel; account: SocialAccount } };

type AppAction = AuthAction | AccountsAction | SocialMediaAction;

// Редьюсер
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    // Аутентификация
    case 'AUTH_START':
      return {
        ...state,
        auth: { ...state.auth, isLoading: true, error: null }
      };
    
    case 'AUTH_SUCCESS':
      return {
        ...state,
        auth: {
          isAuthenticated: true,
          currentUser: action.payload,
          isLoading: false,
          error: null
        }
      };
    
    case 'AUTH_FAILURE':
      return {
        ...state,
        auth: {
          ...state.auth,
          isLoading: false,
          error: action.payload
        }
      };
    
    case 'AUTH_LOGOUT':
      return {
        ...state,
        auth: {
          isAuthenticated: false,
          currentUser: null,
          isLoading: false,
          error: null
        }
      };
    
    case 'AUTH_CLEAR_ERROR':
      return {
        ...state,
        auth: { ...state.auth, error: null }
      };

    // Аккаунты
    case 'ACCOUNTS_LOAD_START':
      return {
        ...state,
        accounts: { ...state.accounts, isLoading: true, error: null }
      };
    
    case 'ACCOUNTS_LOAD_SUCCESS':
      return {
        ...state,
        accounts: {
          ...state.accounts,
          accounts: action.payload,
          filteredAccounts: action.payload,
          isLoading: false,
          error: null
        }
      };
    
    case 'ACCOUNTS_LOAD_FAILURE':
      return {
        ...state,
        accounts: {
          ...state.accounts,
          isLoading: false,
          error: action.payload
        }
      };
    
    case 'ACCOUNTS_ADD':
      return {
        ...state,
        accounts: {
          ...state.accounts,
          accounts: [...state.accounts.accounts, action.payload],
          filteredAccounts: [...state.accounts.filteredAccounts, action.payload]
        }
      };
    
    case 'ACCOUNTS_UPDATE':
      return {
        ...state,
        accounts: {
          ...state.accounts,
          accounts: state.accounts.accounts.map((acc: SocialAccount) =>
            acc.id === action.payload.id ? action.payload : acc
          ),
          filteredAccounts: state.accounts.filteredAccounts.map((acc: SocialAccount) =>
            acc.id === action.payload.id ? action.payload : acc
          )
        }
      };
    
    case 'ACCOUNTS_DELETE':
      return {
        ...state,
        accounts: {
          ...state.accounts,
          accounts: state.accounts.accounts.filter((acc: SocialAccount) => acc.id !== action.payload),
          filteredAccounts: state.accounts.filteredAccounts.filter((acc: SocialAccount) => acc.id !== action.payload)
        }
      };
    
    case 'ACCOUNTS_SET_SEARCH':
      return {
        ...state,
        accounts: { ...state.accounts, searchQuery: action.payload }
      };
    
    case 'ACCOUNTS_SET_SORT':
      return {
        ...state,
        accounts: { ...state.accounts, sortBy: action.payload }
      };
    
    case 'ACCOUNTS_SET_FILTER':
      return {
        ...state,
        accounts: {
          ...state.accounts,
          filterBy: { ...state.accounts.filterBy, ...action.payload }
        }
      };
    
    case 'ACCOUNTS_TOGGLE_SELECTION':
      return {
        ...state,
        accounts: {
          ...state.accounts,
          selectedAccounts: state.accounts.selectedAccounts.includes(action.payload)
            ? state.accounts.selectedAccounts.filter(id => id !== action.payload)
            : [...state.accounts.selectedAccounts, action.payload]
        }
      };
    
    case 'ACCOUNTS_CLEAR_SELECTION':
      return {
        ...state,
        accounts: { ...state.accounts, selectedAccounts: [] }
      };
    
    case 'ACCOUNTS_APPLY_FILTERS':
      return {
        ...state,
        accounts: {
          ...state.accounts,
          filteredAccounts: state.accounts.accounts.filter((acc: SocialAccount) => {
            const platformMatch = state.accounts.filterBy.platform.length === 0 || 
              state.accounts.filterBy.platform.includes(acc.platform);
            const statusMatch = state.accounts.filterBy.status.length === 0 || 
              state.accounts.filterBy.status.includes(acc.status);
            const tagsMatch = state.accounts.filterBy.tags.length === 0 || 
              state.accounts.filterBy.tags.some(tag => acc.tags.includes(tag));
            
            return platformMatch && statusMatch && tagsMatch;
          })
        }
      };

    case 'ACCOUNTS_IMPORT_CHANNEL':
      return {
        ...state,
        accounts: {
          ...state.accounts,
          accounts: [...state.accounts.accounts, action.payload.account],
          filteredAccounts: [...state.accounts.filteredAccounts, action.payload.account]
        }
      };

    // Социальные медиа каналы
    case 'ADD_SOCIAL_CHANNEL':
      return {
        ...state,
        socialChannels: [...state.socialChannels, action.payload]
      };
    
    case 'UPDATE_SOCIAL_CHANNEL':
      return {
        ...state,
        socialChannels: state.socialChannels.map(channel =>
          channel.id === action.payload.id
            ? { ...channel, ...action.payload.updates }
            : channel
        )
      };
    
    case 'REMOVE_SOCIAL_CHANNEL':
      return {
        ...state,
        socialChannels: state.socialChannels.filter(
          channel => channel.id !== action.payload
        )
      };
    
    case 'SET_SOCIAL_CHANNELS':
      return { ...state, socialChannels: action.payload };
    
    case 'SET_SELECTED_PLATFORM':
      return { ...state, selectedPlatform: action.payload };

    case 'IMPORT_CHANNEL_TO_ACCOUNTS':
      console.log('Reducer: Processing IMPORT_CHANNEL_TO_ACCOUNTS');
      console.log('Current state:', state);
      console.log('Payload:', action.payload);
      const newState = {
        ...state,
        socialChannels: [...state.socialChannels, action.payload.channel],
        accounts: {
          ...state.accounts,
          accounts: [...state.accounts.accounts, action.payload.account],
          filteredAccounts: [...state.accounts.filteredAccounts, action.payload.account]
        }
      };
      console.log('New state:', newState);
      return newState;

    default:
      return state;
  }
}

// Создаем контекст
const AppContext = createContext<AppContextType | undefined>(undefined);

// Тип контекста
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

// Провайдер контекста
export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

// Хук для использования контекста
export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
} 