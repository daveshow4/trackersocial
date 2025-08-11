import React, { useState, useEffect, useMemo, useCallback } from "react";
import { AuthPage } from "./ui/auth-page";
import { AppProvider, useAppContext } from "../context/AppContext";
import { authAPI, accountsAPI } from "../services/api";
import { AccountForm } from "./ui/account-form";
import { AccountsTable } from "./ui/accounts-table";
import { AccountsFilters } from "./ui/accounts-filters";
import { YouTubeTab } from "./youtube/YouTubeTab";
import { TikTokTab } from "./tiktok/TikTokTab";
import { InstagramTab } from "./instagram/InstagramTab";
import { TwitterTab } from "./twitter/TwitterTab";
import { SocialAccount } from "../types";
import { BarChart3, Users, Play } from "lucide-react";

// Компонент админ-панели
function AdminPanel() {
  const { state, dispatch } = useAppContext();
  const [showAccountForm, setShowAccountForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<SocialAccount | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'accounts' | 'youtube' | 'tiktok' | 'instagram' | 'twitter'>('accounts');

  // Мемоизируем filterBy объект чтобы избежать бесконечных ре-рендеров
  const filterBy = useMemo(() => state.accounts.filterBy, [
    state.accounts.filterBy.platform,
    state.accounts.filterBy.status,
    state.accounts.filterBy.tags
  ]);

  // Загружаем аккаунты при монтировании
  useEffect(() => {
    loadAccounts();
  }, []);

  // Применяем фильтры при изменении
  useEffect(() => {
    console.log('Filter effect triggered:', {
      searchQuery: state.accounts.searchQuery,
      sortBy: state.accounts.sortBy,
      filterBy: filterBy
    });
    dispatch({ type: 'ACCOUNTS_APPLY_FILTERS' });
  }, [state.accounts.searchQuery, state.accounts.sortBy, filterBy, dispatch]);

  // Применяем фильтры при загрузке аккаунтов
  useEffect(() => {
    if (state.accounts.accounts.length > 0) {
      console.log('Accounts loaded, applying filters');
      dispatch({ type: 'ACCOUNTS_APPLY_FILTERS' });
    }
  }, [state.accounts.accounts.length, dispatch]);

  const loadAccounts = async () => {
    try {
      dispatch({ type: 'ACCOUNTS_LOAD_START' });
      const accounts = await accountsAPI.getAccounts();
      dispatch({ type: 'ACCOUNTS_LOAD_SUCCESS', payload: accounts });
    } catch (error) {
      dispatch({ type: 'ACCOUNTS_LOAD_FAILURE', payload: 'Ошибка загрузки аккаунтов' });
    }
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
      dispatch({ type: 'AUTH_LOGOUT' });
      localStorage.removeItem('crm_auth');
      localStorage.removeItem('crm_user');
    } catch (error) {
      console.error('Ошибка при выходе:', error);
      // Выходим в любом случае
      dispatch({ type: 'AUTH_LOGOUT' });
      localStorage.removeItem('crm_auth');
      localStorage.removeItem('crm_user');
    }
  };

  const handleForceLogout = () => {
    dispatch({ type: 'AUTH_LOGOUT' });
    localStorage.clear();
    alert("Все данные очищены, выход выполнен");
  };

  const handleAddAccount = () => {
    setEditingAccount(undefined);
    setShowAccountForm(true);
  };

  const handleEditAccount = (account: SocialAccount) => {
    setEditingAccount(account);
    setShowAccountForm(true);
  };

  const handleDeleteAccount = async (id: string) => {
    if (window.confirm('Вы уверены, что хотите удалить этот аккаунт?')) {
      try {
        await accountsAPI.deleteAccount(id);
        dispatch({ type: 'ACCOUNTS_DELETE', payload: id });
        alert('Аккаунт успешно удален');
      } catch (error) {
        alert('Ошибка при удалении аккаунта');
      }
    }
  };

  const handleAccountSubmit = async (accountData: Omit<SocialAccount, 'id' | 'createdAt' | 'updatedAt'>) => {
    setIsSubmitting(true);
    try {
      if (editingAccount) {
        // Обновление существующего аккаунта
        const updatedAccount = await accountsAPI.updateAccount(editingAccount.id, accountData);
        dispatch({ type: 'ACCOUNTS_UPDATE', payload: updatedAccount });
        alert('Аккаунт успешно обновлен');
      } else {
        // Добавление нового аккаунта
        const newAccount = await accountsAPI.addAccount(accountData);
        dispatch({ type: 'ACCOUNTS_ADD', payload: newAccount });
        alert('Аккаунт успешно добавлен');
      }
      setShowAccountForm(false);
      setEditingAccount(undefined);
    } catch (error) {
      alert('Ошибка при сохранении аккаунта');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSearchChange = (query: string) => {
    dispatch({ type: 'ACCOUNTS_SET_SEARCH', payload: query });
  };

  const handleSortChange = (sort: 'newest' | 'oldest' | 'username' | 'followers') => {
    let sortType: 'newest' | 'oldest' | 'username' | 'followers';
    switch (sort) {
      case 'newest':
        sortType = 'newest';
        break;
      case 'oldest':
        sortType = 'oldest';
        break;
      case 'username':
        sortType = 'username';
        break;
      case 'followers':
        sortType = 'followers';
        break;
      default:
        sortType = 'newest';
    }
    dispatch({ type: 'ACCOUNTS_SET_SORT', payload: sortType });
  };

  const handleFilterChange = useCallback((filters: { platform?: string[]; status?: string[]; tags?: string[] }) => {
    dispatch({ type: 'ACCOUNTS_SET_FILTER', payload: filters });
  }, [dispatch]);

  const handleAccountSelection = (id: string) => {
    dispatch({ type: 'ACCOUNTS_TOGGLE_SELECTION', payload: id });
  };

  // Получаем уникальные теги для фильтров
  const availableTags = Array.from(
    new Set(state.accounts.accounts.flatMap(acc => acc.tags))
  ).sort();

  // Получаем количество YouTube аккаунтов для отображения в табе
  const youtubeAccountsCount = state.accounts.accounts.filter(acc => acc.platform === 'youtube').length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-black/10 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold text-black">CRM YouTube</h1>
            <span className="text-black/60">Панель администратора</span>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-sm text-black/60">Добро пожаловать,</div>
              <div className="font-medium text-black">{state.auth.currentUser?.name}</div>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 border border-black/20 text-black hover:bg-black hover:text-white transition-colors rounded-lg"
            >
              Выйти
            </button>
            <button
              onClick={handleForceLogout}
              className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 transition-colors rounded-lg"
              title="Принудительный выход (очистить все данные)"
            >
              Принудительный выход
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-black/10 min-h-screen">
          <nav className="p-6">
            <div className="space-y-2">
              <div className="text-xs font-semibold text-black/40 uppercase tracking-wider mb-4">
                Социальные сети
              </div>
              
              <button 
                onClick={() => setActiveTab('youtube')}
                className={`w-full flex items-center space-x-3 px-3 py-2 text-left rounded-lg transition-colors ${
                  activeTab === 'youtube' 
                    ? 'bg-red-100 text-red-700' 
                    : 'text-black hover:bg-black/5'
                }`}
              >
                <span className="text-red-600">▶️</span>
                <span>YouTube</span>
                <span className="ml-auto text-xs bg-red-100 text-red-800 px-2 py-1 rounded-full">
                  {youtubeAccountsCount}
                </span>
              </button>
              
              <button 
                onClick={() => setActiveTab('instagram')}
                className={`w-full flex items-center space-x-3 px-3 py-2 text-left rounded-lg transition-colors ${
                  activeTab === 'instagram' 
                    ? 'bg-purple-100 text-purple-700' 
                    : 'text-black hover:bg-black/5'
                }`}
              >
                <span className="text-purple-600">📷</span>
                <span>Instagram</span>
                <span className="ml-auto text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded-full">
                  {state.accounts.accounts.filter(acc => acc.platform === 'instagram').length}
                </span>
              </button>
              
              <button 
                onClick={() => setActiveTab('tiktok')}
                className={`w-full flex items-center space-x-3 px-3 py-2 text-left rounded-lg transition-colors ${
                  activeTab === 'tiktok' 
                    ? 'bg-gray-100 text-gray-700' 
                    : 'text-black hover:bg-black/5'
                }`}
              >
                <span>🎵</span>
                <span>TikTok</span>
                <span className="ml-auto text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded-full">
                  {state.accounts.accounts.filter(acc => acc.platform === 'tiktok').length}
                </span>
              </button>
              
              <button 
                onClick={() => setActiveTab('twitter')}
                className={`w-full flex items-center space-x-3 px-3 py-2 text-left rounded-lg transition-colors ${
                  activeTab === 'twitter' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'text-black hover:bg-black/5'
                }`}
              >
                <span className="text-blue-600">🐦</span>
                <span>Twitter / X</span>
                <span className="ml-auto text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                  {state.accounts.accounts.filter(acc => acc.platform === 'twitter').length}
                </span>
              </button>
              
              <a href="#" className="flex items-center space-x-3 px-3 py-2 text-black/40 rounded-lg">
                <span className="text-orange-600">🤖</span>
                <span>Reddit</span>
                <span className="ml-auto text-xs bg-orange-100 text-orange-800 px-2 py-1 rounded-full">
                  СКОРО
                </span>
              </a>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {/* Tab Navigation */}
          <div className="mb-6">
            <div className="flex space-x-1 bg-white p-1 rounded-lg border border-black/10 shadow-sm">
              <button
                onClick={() => setActiveTab('accounts')}
                className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-md text-sm font-medium transition-all ${
                  activeTab === 'accounts'
                    ? 'bg-black text-white shadow-sm'
                    : 'text-black/60 hover:text-black hover:bg-black/5'
                }`}
              >
                <Users size={16} />
                Аккаунты
              </button>
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'accounts' && (
            <div>
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-black">Аккаунты</h2>
                  <button
                    onClick={handleAddAccount}
                    className="px-4 py-2 bg-black text-white hover:bg-black/80 transition-colors rounded-lg flex items-center space-x-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    <span>Добавить аккаунт</span>
                  </button>
                </div>

                {/* Статистика */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-white p-4 rounded-xl border border-black/10">
                    <div className="text-sm text-black/60">Всего аккаунтов</div>
                    <div className="text-2xl font-bold text-black">{state.accounts.accounts.length}</div>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-black/10">
                    <div className="text-sm text-black/60">Активные</div>
                    <div className="text-2xl font-bold text-black">
                      {state.accounts.accounts.filter(acc => acc.status === 'active').length}
                    </div>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-black/10">
                    <div className="text-sm text-black/60">Общие подписчики</div>
                    <div className="text-2xl font-bold text-black">
                      {state.accounts.accounts.reduce((sum, acc) => sum + acc.followers, 0).toLocaleString()}
                    </div>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-black/10">
                    <div className="text-sm text-black/60">Выбрано</div>
                    <div className="text-2xl font-bold text-black">{state.accounts.selectedAccounts.length}</div>
                  </div>
                </div>
              </div>

              {/* Фильтры */}
              <AccountsFilters
                searchQuery={state.accounts.searchQuery}
                onSearchChange={handleSearchChange}
                sortBy={state.accounts.sortBy}
                onSortChange={handleSortChange}
                filterBy={filterBy}
                onFilterChange={handleFilterChange}
                availableTags={availableTags}
              />

              {/* Таблица аккаунтов */}
              <div className="bg-white border border-black/10 rounded-xl overflow-hidden">
                <AccountsTable
                  accounts={state.accounts.filteredAccounts}
                  onEdit={handleEditAccount}
                  onDelete={handleDeleteAccount}
                  onSelect={handleAccountSelection}
                  selectedAccounts={state.accounts.selectedAccounts}
                  isLoading={state.accounts.isLoading}
                />
              </div>

              {/* Ошибки */}
              {state.accounts.error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="text-red-800">{state.accounts.error}</div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'youtube' && (
            <YouTubeTab />
          )}
          
          {activeTab === 'tiktok' && (
            <TikTokTab />
          )}
          
          {activeTab === 'instagram' && (
            <InstagramTab />
          )}
          
          {activeTab === 'twitter' && (
            <TwitterTab />
          )}
        </main>
      </div>

      {/* Форма добавления/редактирования аккаунта */}
      {showAccountForm && (
        <AccountForm
          account={editingAccount}
          onSubmit={handleAccountSubmit}
          onCancel={() => {
            setShowAccountForm(false);
            setEditingAccount(undefined);
          }}
          isLoading={isSubmitting}
        />
      )}
    </div>
  );
}

// Главный компонент с провайдером контекста
export function StartScreen() {
  const [isInitialized, setIsInitialized] = useState(false);

  // Проверяем валидность токена
  const isTokenValid = (user: any): boolean => {
    if (!user.token || !user.expiresAt) return false;
    return Date.now() < user.expiresAt;
  };

  // Загружаем состояние аутентификации из localStorage при инициализации
  useEffect(() => {
    const savedAuth = localStorage.getItem('crm_auth');
    const savedUser = localStorage.getItem('crm_user');
    
    if (savedAuth === 'true' && savedUser) {
      try {
        const user = JSON.parse(savedUser);
        
        // Проверяем валидность токена
        if (isTokenValid(user)) {
          // Токен валиден, устанавливаем состояние в контексте
          // Это будет сделано в AuthWrapper
        } else {
          // Токен истек, очищаем данные
          localStorage.removeItem('crm_auth');
          localStorage.removeItem('crm_user');
          console.log('Токен аутентификации истек');
        }
      } catch (error) {
        console.error('Error parsing saved user data:', error);
        // Если данные повреждены, очищаем localStorage
        localStorage.removeItem('crm_auth');
        localStorage.removeItem('crm_user');
      }
    }
    setIsInitialized(true);
  }, []);

  // Компонент-обертка для работы с аутентификацией
  function AuthWrapper() {
    const { state, dispatch } = useAppContext();

    // Автоматическая проверка токена каждые 5 минут
    useEffect(() => {
      if (state.auth.isAuthenticated && state.auth.currentUser) {
        const interval = setInterval(() => {
          if (state.auth.currentUser && !isTokenValid(state.auth.currentUser)) {
            console.log('Токен истек, автоматический выход');
            handleLogout();
          }
        }, 5 * 60 * 1000); // 5 минут

        return () => clearInterval(interval);
      }
    }, [state.auth.isAuthenticated, state.auth.currentUser]);

    // Инициализация состояния аутентификации из localStorage
    useEffect(() => {
      if (isInitialized && !state.auth.isAuthenticated) {
        const savedAuth = localStorage.getItem('crm_auth');
        const savedUser = localStorage.getItem('crm_user');
        
        if (savedAuth === 'true' && savedUser) {
          try {
            const user = JSON.parse(savedUser);
            if (isTokenValid(user)) {
              dispatch({ type: 'AUTH_SUCCESS', payload: user });
            }
          } catch (error) {
            console.error('Error parsing saved user data:', error);
          }
        }
      }
    }, [isInitialized, state.auth.isAuthenticated, dispatch]);

    const handleLogin = async (email: string, password: string) => {
      try {
        dispatch({ type: 'AUTH_START' });
        
        // Используем новый API
        const user = await authAPI.login(email, password);
        
        dispatch({ type: 'AUTH_SUCCESS', payload: user });
        
        // Сохраняем состояние в localStorage
        localStorage.setItem('crm_auth', 'true');
        localStorage.setItem('crm_user', JSON.stringify(user));
        
        console.log("Успешный вход:", user);
        alert(`Добро пожаловать, ${user.name}!`);
        
      } catch (error: any) {
        console.error("Ошибка входа:", error);
        dispatch({ type: 'AUTH_FAILURE', payload: error.message || "Произошла ошибка при входе в систему" });
        alert(error.message || "Произошла ошибка при входе в систему");
      }
    };

    const handleLogout = () => {
      dispatch({ type: 'AUTH_LOGOUT' });
      
      // Очищаем данные из localStorage
      localStorage.removeItem('crm_auth');
      localStorage.removeItem('crm_user');
      
      alert("Вы успешно вышли из системы");
    };

    // Если аутентифицирован, показываем админ-панель
    if (state.auth.isAuthenticated && state.auth.currentUser) {
      return <AdminPanel />;
    }

    // Показываем страницу аутентификации для неаутентифицированных пользователей
    return (
      <AuthPage
        onSignIn={handleLogin}
        onForgotPassword={() => alert("Функция восстановления пароля будет здесь")}
      />
    );
  }

  // Показываем загрузку пока не инициализированы
  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Загрузка...</div>
      </div>
    );
  }

  // Возвращаем провайдер контекста с компонентом аутентификации
  return (
    <AppProvider>
      <AuthWrapper />
    </AppProvider>
  );
} 