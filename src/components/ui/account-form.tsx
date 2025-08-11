import React, { useState, useEffect } from 'react';
import { SocialAccount } from '../../types';

interface AccountFormProps {
  account?: SocialAccount;
  onSubmit: (account: Omit<SocialAccount, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

const platforms = [
  { value: 'youtube', label: 'YouTube', color: 'bg-red-600' },
  { value: 'instagram', label: 'Instagram', color: 'bg-gradient-to-r from-purple-500 to-pink-500' },
  { value: 'tiktok', label: 'TikTok', color: 'bg-black' },
  { value: 'twitter', label: 'Twitter / X', color: 'bg-black' },
  { value: 'threads', label: 'Threads', color: 'bg-black' },
  { value: 'reddit', label: 'Reddit', color: 'bg-orange-500' }
];

const statuses = [
  { value: 'active', label: 'Активен', color: 'bg-green-100 text-green-800' },
  { value: 'inactive', label: 'Неактивен', color: 'bg-gray-100 text-gray-800' },
  { value: 'pending', label: 'Ожидает', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'suspended', label: 'Заблокирован', color: 'bg-red-100 text-red-800' }
];

export function AccountForm({ account, onSubmit, onCancel, isLoading = false }: AccountFormProps) {
  const [formData, setFormData] = useState({
    username: '',
    platform: 'youtube' as 'youtube' | 'instagram' | 'tiktok' | 'twitter' | 'threads' | 'reddit',
    creator: '',
    status: 'active' as 'active' | 'inactive' | 'pending' | 'suspended',
    followers: 0,
    followersChange: 0,
    followersChangePercent: 0,
    tags: [] as string[],
    notes: '',
    avatar: '',
    url: ''
  });

  const [newTag, setNewTag] = useState('');

  useEffect(() => {
    if (account) {
      setFormData({
        username: account.username,
        platform: account.platform,
        creator: account.creator,
        status: account.status,
        followers: account.followers,
        followersChange: account.followersChange,
        followersChangePercent: account.followersChangePercent,
        tags: [...account.tags],
        notes: account.notes,
        avatar: account.avatar || '',
        url: account.url || ''
      });
    }
  }, [account]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAddTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };



  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-black/10">
          <h2 className="text-2xl font-bold text-black">
            {account ? 'Редактировать аккаунт' : 'Добавить аккаунт'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Основная информация */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Имя пользователя *
              </label>
              <input
                type="text"
                required
                value={formData.username}
                onChange={(e) => handleInputChange('username', e.target.value)}
                className="w-full px-3 py-2 border border-black/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black/40"
                placeholder="@username"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Платформа *
              </label>
              <select
                required
                value={formData.platform}
                onChange={(e) => handleInputChange('platform', e.target.value as 'youtube' | 'instagram' | 'tiktok' | 'twitter' | 'threads' | 'reddit')}
                className="w-full px-3 py-2 border border-black/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black/40"
              >
                {platforms.map(platform => (
                  <option key={platform.value} value={platform.value}>
                    {platform.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Создатель *
              </label>
              <input
                type="text"
                required
                value={formData.creator}
                onChange={(e) => handleInputChange('creator', e.target.value)}
                className="w-full px-3 py-2 border border-black/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black/40"
                placeholder="Имя создателя"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Статус *
              </label>
              <select
                required
                value={formData.status}
                onChange={(e) => handleInputChange('status', e.target.value as 'active' | 'inactive' | 'pending' | 'suspended')}
                className="w-full px-3 py-2 border border-black/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black/40"
              >
                {statuses.map(status => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Подписчики
              </label>
              <input
                type="number"
                value={formData.followers}
                onChange={(e) => handleInputChange('followers', parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-black/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black/40"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                Изменение подписчиков
              </label>
              <input
                type="number"
                value={formData.followersChange}
                onChange={(e) => handleInputChange('followersChange', parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 border border-black/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black/40"
                placeholder="0"
              />
            </div>
          </div>

          {/* URL и аватар */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-black mb-2">
                URL профиля
              </label>
              <input
                type="url"
                value={formData.url}
                onChange={(e) => handleInputChange('url', e.target.value)}
                className="w-full px-3 py-2 border border-black/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black/40"
                placeholder="https://..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-black mb-2">
                URL аватара
              </label>
              <input
                type="url"
                value={formData.avatar}
                onChange={(e) => handleInputChange('avatar', e.target.value)}
                className="w-full px-3 py-2 border border-black/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black/40"
                placeholder="https://..."
              />
            </div>
          </div>

          {/* Теги */}
          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Теги
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {formData.tags.map(tag => (
                <span
                  key={tag}
                  className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-black/10 text-black"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="ml-2 text-black/60 hover:text-black"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                className="flex-1 px-3 py-2 border border-black/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black/40"
                placeholder="Добавить тег"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-4 py-2 bg-black text-white rounded-lg hover:bg-black/80 transition-colors"
              >
                Добавить
              </button>
            </div>
          </div>

          {/* Заметки */}
          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Заметки
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => handleInputChange('notes', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-black/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black/40"
              placeholder="Дополнительная информация об аккаунте..."
            />
          </div>

          {/* Кнопки */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-black/10">
            <button
              type="button"
              onClick={onCancel}
              className="px-6 py-2 border border-black/20 text-black hover:bg-black hover:text-white transition-colors duration-200 rounded-lg"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-2 bg-black text-white hover:bg-black/80 disabled:opacity-50 transition-colors duration-200 rounded-lg flex items-center space-x-2"
            >
              {isLoading && (
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              )}
              <span>{account ? 'Сохранить' : 'Добавить'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
} 