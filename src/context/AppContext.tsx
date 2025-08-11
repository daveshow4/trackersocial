import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { AuthState, AccountsState, YouTubeChannel, SocialAccount, User } from '../types';

// Определяем AppState
interface AppState {
  auth: AuthState;
  accounts: AccountsState;
  youtubeChannels: YouTubeChannel[];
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
  youtubeChannels: []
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
  | { type: 'ACCOUNTS_APPLY_FILTERS' };

type YouTubeAction =
  | { type: 'ADD_YOUTUBE_CHANNEL'; payload: YouTubeChannel }
  | { type: 'UPDATE_YOUTUBE_CHANNEL'; payload: { id: string; updates: Partial<YouTubeChannel> } }
  | { type: 'REMOVE_YOUTUBE_CHANNEL'; payload: string }
  | { type: 'SET_YOUTUBE_CHANNELS'; payload: YouTubeChannel[] };

type AppAction = AuthAction | AccountsAction | YouTubeAction;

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
          filteredAccounts: action.payload, // Инициализируем как все аккаунты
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
          filteredAccounts: state.accounts.filteredAccounts.filter((acc: SocialAccount) => acc.id !== action.payload),
          selectedAccounts: state.accounts.selectedAccounts.filter(id => id !== action.payload)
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
      let filtered = [...state.accounts.accounts];
      
      console.log('Applying filters:', {
        totalAccounts: state.accounts.accounts.length,
        searchQuery: state.accounts.searchQuery,
        filterBy: state.accounts.filterBy,
        sortBy: state.accounts.sortBy
      });
      
      // Поиск
      if (state.accounts.searchQuery) {
        const query = state.accounts.searchQuery.toLowerCase();
        filtered = filtered.filter((acc: SocialAccount) => 
          acc.username.toLowerCase().includes(query) ||
          acc.creator.toLowerCase().includes(query) ||
          acc.tags.some(tag => tag.toLowerCase().includes(query))
        );
        console.log('After search filter:', filtered.length);
      }
      
      // Фильтры по платформе
      if (state.accounts.filterBy.platform.length > 0) {
        filtered = filtered.filter((acc: SocialAccount) => 
          state.accounts.filterBy.platform.includes(acc.platform)
        );
        console.log('After platform filter:', filtered.length);
      }
      
      // Фильтры по статусу
      if (state.accounts.filterBy.status.length > 0) {
        filtered = filtered.filter((acc: SocialAccount) => 
          state.accounts.filterBy.status.includes(acc.status)
        );
        console.log('After status filter:', filtered.length);
      }
      
      // Фильтры по тегам
      if (state.accounts.filterBy.tags.length > 0) {
        filtered = filtered.filter((acc: SocialAccount) => 
          state.accounts.filterBy.tags.some(tag => acc.tags.includes(tag))
        );
        console.log('After tags filter:', filtered.length);
      }
      
      // Сортировка
      switch (state.accounts.sortBy) {
        case 'newest':
          filtered.sort((a: SocialAccount, b: SocialAccount) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
          break;
        case 'oldest':
          filtered.sort((a: SocialAccount, b: SocialAccount) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
          break;
        case 'username':
          filtered.sort((a: SocialAccount, b: SocialAccount) => a.username.localeCompare(b.username));
          break;
        case 'followers':
          filtered.sort((a: SocialAccount, b: SocialAccount) => b.followers - a.followers);
          break;
      }
      
      console.log('Final filtered count:', filtered.length);
      
      return {
        ...state,
        accounts: { ...state.accounts, filteredAccounts: filtered }
      };

    // YouTube каналы
    case 'ADD_YOUTUBE_CHANNEL':
      return { 
        ...state, 
        youtubeChannels: [...state.youtubeChannels, action.payload] 
      };
    case 'UPDATE_YOUTUBE_CHANNEL':
      return {
        ...state,
        youtubeChannels: state.youtubeChannels.map(channel =>
          channel.id === action.payload.id
            ? { ...channel, ...action.payload.updates }
            : channel
        )
      };
    case 'REMOVE_YOUTUBE_CHANNEL':
      return {
        ...state,
        youtubeChannels: state.youtubeChannels.filter(
          channel => channel.id !== action.payload
        )
      };
    case 'SET_YOUTUBE_CHANNELS':
      return { ...state, youtubeChannels: action.payload };
    
    default:
      return state;
  }
}

// Контекст
interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Провайдер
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