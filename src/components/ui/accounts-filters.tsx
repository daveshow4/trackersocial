import React, { useState, useEffect, useCallback, useMemo } from 'react';

interface AccountsFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortBy: 'newest' | 'oldest' | 'username' | 'followers';
  onSortChange: (sort: 'newest' | 'oldest' | 'username' | 'followers') => void;
  filterBy: {
    platform: string[];
    status: string[];
    tags: string[];
  };
  onFilterChange: (filters: { platform?: string[]; status?: string[]; tags?: string[] }) => void;
  availableTags: string[];
}

const platforms = [
  { value: 'youtube', label: 'YouTube', color: 'bg-red-600' },
  { value: 'instagram', label: 'Instagram', color: 'bg-gradient-to-r from-purple-500 to-pink-500' },
  { value: 'tiktok', label: 'TikTok', color: 'bg-black' },
  { value: 'twitter', label: 'Twitter / X', color: 'bg-blue-400' },
  { value: 'threads', label: 'Threads', color: 'bg-black' },
  { value: 'reddit', label: 'Reddit', color: 'bg-orange-500' }
];

const statuses = [
  { value: 'active', label: 'Активен', color: 'bg-green-100 text-green-800' },
  { value: 'inactive', label: 'Неактивен', color: 'bg-gray-100 text-gray-800' },
  { value: 'pending', label: 'Ожидает', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'suspended', label: 'Заблокирован', color: 'bg-red-100 text-red-800' }
];

export function AccountsFilters({
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  filterBy,
  onFilterChange,
  availableTags
}: AccountsFiltersProps) {
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [localFilters, setLocalFilters] = useState(filterBy);

  // Мемоизируем filterBy чтобы избежать лишних ре-рендеров
  const memoizedFilterBy = useMemo(() => filterBy, [
    filterBy.platform.length,
    filterBy.status.length,
    filterBy.tags.length
  ]);

  useEffect(() => {
    setLocalFilters(memoizedFilterBy);
  }, [memoizedFilterBy]);

  const handleFilterChange = useCallback((type: 'platform' | 'status' | 'tags', value: string) => {
    const newFilters = { ...localFilters };
    
    if (type === 'platform' || type === 'status') {
      const currentValues = newFilters[type] || [];
      if (currentValues.includes(value)) {
        newFilters[type] = currentValues.filter(v => v !== value);
      } else {
        newFilters[type] = [...currentValues, value];
      }
    } else if (type === 'tags') {
      const currentTags = newFilters.tags || [];
      if (currentTags.includes(value)) {
        newFilters.tags = currentTags.filter(t => t !== value);
      } else {
        newFilters.tags = [...currentTags, value];
      }
    }
    
    setLocalFilters(newFilters);
  }, [localFilters]);

  const applyFilters = useCallback(() => {
    onFilterChange(localFilters);
    setIsFiltersOpen(false);
  }, [localFilters, onFilterChange]);

  const clearFilters = useCallback(() => {
    const clearedFilters = { platform: [], status: [], tags: [] };
    setLocalFilters(clearedFilters);
    onFilterChange(clearedFilters);
  }, [onFilterChange]);

  const hasActiveFilters = useMemo(() => 
    filterBy.platform.length > 0 || filterBy.status.length > 0 || filterBy.tags.length > 0,
    [filterBy.platform.length, filterBy.status.length, filterBy.tags.length]
  );

  return (
    <div className="bg-white border border-black/10 rounded-xl p-6 mb-6">
      {/* Поиск и сортировка */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        {/* Поиск */}
        <div className="flex-1">
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-black/40"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Поиск по имени пользователя, создателю или тегам..."
              className="w-full pl-10 pr-4 py-3 border border-black/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black/40"
            />
          </div>
        </div>

        {/* Сортировка */}
        <div className="lg:w-48">
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as any)}
            className="w-full px-4 py-3 border border-black/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-black/20 focus:border-black/40"
          >
            <option value="newest">Сначала новые</option>
            <option value="oldest">Сначала старые</option>
            <option value="username">По имени</option>
            <option value="followers">По подписчикам</option>
          </select>
        </div>

        {/* Кнопка фильтров */}
        <button
          onClick={() => setIsFiltersOpen(!isFiltersOpen)}
          className={`px-6 py-3 rounded-lg border transition-colors ${
            hasActiveFilters
              ? 'border-black/40 bg-black text-white'
              : 'border-black/20 text-black hover:bg-black/5'
          }`}
        >
          <div className="flex items-center space-x-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.207A1 1 0 013 6.5V4z"
              />
            </svg>
            <span>Фильтры</span>
            {hasActiveFilters && (
              <span className="bg-white text-black text-xs px-2 py-1 rounded-full">
                {filterBy.platform.length + filterBy.status.length + filterBy.tags.length}
              </span>
            )}
          </div>
        </button>
      </div>

      {/* Расширенные фильтры */}
      {isFiltersOpen && (
        <div className="border-t border-black/10 pt-6 space-y-6">
          {/* Фильтры по платформе */}
          <div>
            <h3 className="text-sm font-medium text-black mb-3">Платформа</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {platforms.map(platform => (
                <label
                  key={platform.value}
                  className="flex items-center space-x-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={localFilters.platform.includes(platform.value)}
                    onChange={() => handleFilterChange('platform', platform.value)}
                    className="rounded border-black/20 text-black focus:ring-black/20"
                  />
                  <span className="text-black">{platform.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Фильтры по статусу */}
          <div>
            <h3 className="text-sm font-medium text-black mb-3">Статус</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {statuses.map(status => (
                <label
                  key={status.value}
                  className="flex items-center space-x-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={localFilters.status.includes(status.value)}
                    onChange={() => handleFilterChange('status', status.value)}
                    className="rounded border-black/20 text-black focus:ring-black/20"
                  />
                  <span className="text-black">{status.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Фильтры по тегам */}
          {availableTags.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-black mb-3">Популярные теги</h3>
              <div className="flex flex-wrap gap-2">
                {availableTags.slice(0, 10).map(tag => (
                  <button
                    key={tag}
                    onClick={() => handleFilterChange('tags', tag)}
                    className={`px-3 py-1 rounded-full text-sm transition-colors ${
                      localFilters.tags.includes(tag)
                        ? 'bg-black text-white'
                        : 'bg-black/10 text-black hover:bg-black/20'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Кнопки действий */}
          <div className="flex justify-between items-center pt-4 border-t border-black/10">
            <button
              onClick={clearFilters}
              className="text-black/60 hover:text-black transition-colors"
            >
              Очистить все фильтры
            </button>
            <div className="flex space-x-3">
              <button
                onClick={() => setIsFiltersOpen(false)}
                className="px-4 py-2 border border-black/20 text-black hover:bg-black/5 rounded-lg transition-colors"
              >
                Отмена
              </button>
              <button
                onClick={applyFilters}
                className="px-4 py-2 bg-black text-white hover:bg-black/80 rounded-lg transition-colors"
              >
                Применить фильтры
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 