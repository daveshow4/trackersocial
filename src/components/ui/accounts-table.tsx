import React, { useState } from 'react';
import { SocialAccount } from '../../types';

interface AccountsTableProps {
  accounts: SocialAccount[];
  onEdit: (account: SocialAccount) => void;
  onDelete: (id: string) => void;
  onSelect: (id: string) => void;
  selectedAccounts: string[];
  isLoading?: boolean;
}

const platformConfig = {
  youtube: { label: 'YouTube', color: 'bg-red-600', icon: '▶️' },
  instagram: { label: 'Instagram', color: 'bg-gradient-to-r from-purple-500 to-pink-500', icon: '📷' },
  tiktok: { label: 'TikTok', color: 'bg-black', icon: '🎵' },
  twitter: { label: 'Twitter', color: 'bg-blue-400', icon: '🐦' },
  threads: { label: 'Threads', color: 'bg-black', icon: '🧵' },
  reddit: { label: 'Reddit', color: 'bg-orange-500', icon: '🤖' }
};

const statusConfig = {
  active: { label: 'Активен', color: 'bg-green-100 text-green-800' },
  inactive: { label: 'Неактивен', color: 'bg-gray-100 text-gray-800' },
  pending: { label: 'Ожидает', color: 'bg-yellow-100 text-yellow-800' },
  suspended: { label: 'Заблокирован', color: 'bg-red-100 text-red-800' },
  banned: { label: 'Забанен', color: 'bg-red-200 text-red-900' },
  disabled: { label: 'Выключен', color: 'bg-gray-200 text-gray-900' }
};

export function AccountsTable({ 
  accounts, 
  onEdit, 
  onDelete, 
  onSelect, 
  selectedAccounts, 
  isLoading = false 
}: AccountsTableProps) {
  const [sortField, setSortField] = useState<'username' | 'followers' | 'createdAt'>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const handleSort = (field: 'username' | 'followers' | 'createdAt') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const sortedAccounts = [...accounts].sort((a, b) => {
    let aValue: any, bValue: any;
    
    switch (sortField) {
      case 'username':
        aValue = a.username.toLowerCase();
        bValue = b.username.toLowerCase();
        break;
      case 'followers':
        aValue = a.followers;
        bValue = b.followers;
        break;
      case 'createdAt':
        aValue = new Date(a.createdAt).getTime();
        bValue = new Date(b.createdAt).getTime();
        break;
      default:
        return 0;
    }

    if (sortDirection === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black"></div>
      </div>
    );
  }

  if (accounts.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-gray-500 text-lg">Нет аккаунтов для отображения</div>
        <div className="text-gray-400 text-sm mt-2">Добавьте первый аккаунт для начала работы</div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-black/10">
            <th className="text-left py-3 px-4">
              <input
                type="checkbox"
                checked={selectedAccounts.length === accounts.length && accounts.length > 0}
                onChange={(e) => {
                  if (e.target.checked) {
                    accounts.forEach(acc => onSelect(acc.id));
                  } else {
                    // Очистить выбор
                  }
                }}
                className="rounded border-black/20 text-black focus:ring-black/20"
              />
            </th>
            <th className="text-left py-3 px-4 font-medium text-black">
              <button
                onClick={() => handleSort('username')}
                className="flex items-center space-x-1 hover:text-black/70 transition-colors"
              >
                <span>Аккаунт</span>
                {sortField === 'username' && (
                  <span className="text-black/50">
                    {sortDirection === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </button>
            </th>
            <th className="text-left py-3 px-4 font-medium text-black">Платформа</th>
            <th className="text-left py-3 px-4 font-medium text-black">Создатель</th>
            <th className="text-left py-3 px-4 font-medium text-black">
              <button
                onClick={() => handleSort('followers')}
                className="flex items-center space-x-1 hover:text-black/70 transition-colors"
              >
                <span>Подписчики</span>
                {sortField === 'followers' && (
                  <span className="text-black/50">
                    {sortDirection === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </button>
            </th>
            <th className="text-left py-3 px-4 font-medium text-black">Статус</th>
            <th className="text-left py-3 px-4 font-medium text-black">
              <button
                onClick={() => handleSort('createdAt')}
                className="flex items-center space-x-1 hover:text-black/70 transition-colors"
              >
                <span>Дата добавления</span>
                {sortField === 'createdAt' && (
                  <span className="text-black/50">
                    {sortDirection === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </button>
            </th>
            <th className="text-left py-3 px-4 font-medium text-black">Действия</th>
          </tr>
        </thead>
        <tbody>
          {sortedAccounts.map((account) => (
            <tr
              key={account.id}
              className="border-b border-black/5 hover:bg-black/2 transition-colors"
            >
              <td className="py-3 px-4">
                <input
                  type="checkbox"
                  checked={selectedAccounts.includes(account.id)}
                  onChange={() => onSelect(account.id)}
                  className="rounded border-black/20 text-black focus:ring-black/20"
                />
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-black/10 flex items-center justify-center">
                    {account.avatar ? (
                      <img
                        src={account.avatar}
                        alt={account.username}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          target.nextElementSibling?.classList.remove('hidden');
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-black/20 flex items-center justify-center text-black/60 text-sm font-medium">
                        {account.username.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="hidden w-full h-full bg-black/20 flex items-center justify-center text-black/60 text-sm font-medium">
                      {account.username.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <div>
                    <div className="font-medium text-black">{account.username}</div>
                    {account.url && (
                      <a
                        href={account.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-black/60 hover:text-black transition-colors"
                      >
                        Открыть профиль →
                      </a>
                    )}
                  </div>
                </div>
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center space-x-2">
                  <span className="text-lg">{platformConfig[account.platform].icon}</span>
                  <span className="text-black">{platformConfig[account.platform].label}</span>
                </div>
              </td>
              <td className="py-3 px-4 text-black">{account.creator}</td>
              <td className="py-3 px-4">
                <div className="space-y-1">
                  <div className="font-medium text-black">
                    {formatNumber(account.followers)}
                  </div>
                  {account.followersChange !== 0 && (
                    <div className={`text-sm ${
                      account.followersChange > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {account.followersChange > 0 ? '+' : ''}
                      {formatNumber(account.followersChange)} 
                      ({account.followersChangePercent > 0 ? '+' : ''}{account.followersChangePercent.toFixed(2)}%)
                    </div>
                  )}
                </div>
              </td>
              <td className="py-3 px-4">
                <div className="relative group">
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full cursor-help ${
                    statusConfig[account.status].color
                  }`}>
                    {statusConfig[account.status].label}
                  </span>
                  {account.statusReason && (
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-black text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-10">
                      <div className="relative">
                        {account.statusReason}
                        <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-black"></div>
                      </div>
                    </div>
                  )}
                </div>
              </td>
              <td className="py-3 px-4 text-black/70 text-sm">
                {formatDate(account.createdAt)}
              </td>
              <td className="py-3 px-4">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => onEdit(account)}
                    className="p-2 text-black/60 hover:text-black hover:bg-black/5 rounded-lg transition-colors"
                    title="Редактировать"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  </button>
                  <button
                    onClick={() => onDelete(account.id)}
                    className="p-2 text-red-500/60 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Удалить"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
} 