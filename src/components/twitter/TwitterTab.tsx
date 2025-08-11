import React from 'react';
import { useAppContext } from '../../context/AppContext';
import { BarChart3, Users, TrendingUp, Eye, Heart, MessageCircle, Share2, Twitter } from 'lucide-react';

export function TwitterTab() {
  const { state } = useAppContext();
  
  // Получаем Twitter аккаунты
  const twitterAccounts = state.accounts.accounts.filter(acc => acc.platform === 'twitter');
  
  // Мокаем данные аналитики для демонстрации
  const mockAnalytics = {
    totalViews: 567000,
    totalLikes: 89000,
    totalComments: 15000,
    totalShares: 8000,
    growthRate: 18.5,
    engagementRate: 7.4
  };

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-black">Twitter Аналитика</h2>
          <p className="text-black/60">Управление и аналитика Twitter аккаунтов</p>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-2xl">🐦</span>
          <span className="text-lg font-semibold text-black">Twitter / X</span>
        </div>
      </div>

      {/* Статистика */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <div className="bg-white p-4 rounded-xl border border-black/10">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-black/10 rounded-lg">
              <Users className="w-5 h-5 text-black" />
            </div>
            <div>
              <div className="text-sm text-black/60">Аккаунты</div>
              <div className="text-xl font-bold text-black">{twitterAccounts.length}</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-xl border border-black/10">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Eye className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <div className="text-sm text-black/60">Просмотры</div>
              <div className="text-xl font-bold text-black">
                {(mockAnalytics.totalViews / 1000).toFixed(0)}K
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-xl border border-black/10">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <Heart className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <div className="text-sm text-black/60">Лайки</div>
              <div className="text-xl font-bold text-black">
                {(mockAnalytics.totalLikes / 1000).toFixed(0)}K
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-xl border border-black/10">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <MessageCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <div className="text-sm text-black/60">Комментарии</div>
              <div className="text-xl font-bold text-black">
                {(mockAnalytics.totalComments / 1000).toFixed(1)}K
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-xl border border-black/10">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Share2 className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <div className="text-sm text-black/60">Репосты</div>
              <div className="text-xl font-bold text-black">
                {(mockAnalytics.totalShares / 1000).toFixed(1)}K
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-xl border border-black/10">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <TrendingUp className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <div className="text-sm text-black/60">Рост</div>
              <div className="text-xl font-bold text-black">+{mockAnalytics.growthRate}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Графики и аналитика */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl border border-black/10">
          <h3 className="text-lg font-semibold text-black mb-4">Активность по дням</h3>
          <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
            <div className="text-center text-black/40">
              <BarChart3 className="w-12 h-12 mx-auto mb-2" />
              <p>График активности</p>
              <p className="text-sm">Данные за последние 30 дней</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl border border-black/10">
          <h3 className="text-lg font-semibold text-black mb-4">Топ твиты</h3>
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-12 h-12 bg-black/10 rounded-lg flex items-center justify-center">
                  <Twitter className="w-6 h-6 text-blue-500" />
                </div>
                <div className="flex-1">
                  <div className="font-medium text-black">Твит #{item}</div>
                  <div className="text-sm text-black/60">
                    {item === 1 ? '67K просмотров' : item === 2 ? '45K просмотров' : '32K просмотров'}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-black">
                    {item === 1 ? '+18.5%' : item === 2 ? '+12.1%' : '+8.7%'}
                  </div>
                  <div className="text-xs text-black/40">рост</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Список аккаунтов */}
      <div className="bg-white rounded-xl border border-black/10 overflow-hidden">
        <div className="p-6 border-b border-black/10">
          <h3 className="text-lg font-semibold text-black">Twitter Аккаунты</h3>
        </div>
        
        {twitterAccounts.length > 0 ? (
          <div className="divide-y divide-black/10">
            {twitterAccounts.map((account) => (
              <div key={account.id} className="p-6 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                    <Twitter className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="font-medium text-black">{account.username}</div>
                    <div className="text-sm text-black/60">{account.platform}</div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-6">
                  <div className="text-center">
                    <div className="text-lg font-semibold text-black">{account.followers.toLocaleString()}</div>
                    <div className="text-xs text-black/40">подписчиков</div>
                  </div>
                  
                  <div className="text-center">
                    <div className="text-lg font-semibold text-black">{account.status}</div>
                    <div className="text-xs text-black/40">статус</div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button className="px-3 py-1 text-xs bg-black/10 text-black rounded-lg hover:bg-black/20 transition-colors">
                      Просмотр
                    </button>
                    <button className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors">
                      Аналитика
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <div className="text-6xl mb-4">🐦</div>
            <h3 className="text-lg font-semibold text-black mb-2">Нет Twitter аккаунтов</h3>
            <p className="text-black/60 mb-4">Добавьте Twitter аккаунты для начала работы с аналитикой</p>
            <button className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">
              Добавить аккаунт
            </button>
          </div>
        )}
      </div>
    </div>
  );
} 