import React, { useState } from 'react';
import { BGPattern, BGPatternSizes, BGPatternColors, type BGVariantType, type BGMaskType } from './ui/bg-pattern';

export const BGPatternShowcase = () => {
  const [selectedVariant, setSelectedVariant] = useState<BGVariantType>('dots');
  const [selectedMask, setSelectedMask] = useState<BGMaskType>('none');
  const [selectedSize, setSelectedSize] = useState<number>(24);
  const [selectedColor, setSelectedColor] = useState<string>('#3b82f6');
  const [customSize, setCustomSize] = useState<number>(24);
  const [customColor, setCustomColor] = useState<string>('#3b82f6');

  const variants: BGVariantType[] = ['dots', 'grid', 'diagonal-stripes', 'horizontal-lines', 'vertical-lines', 'checkerboard'];
  const masks: BGMaskType[] = ['none', 'fade-center', 'fade-edges', 'fade-top', 'fade-bottom', 'fade-left', 'fade-right', 'fade-x', 'fade-y'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      {/* Заголовок */}
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <h1 className="mb-4 text-4xl font-bold text-slate-900">
            BGPattern Component Showcase
          </h1>
          <p className="text-xl text-slate-600">
            Демонстрация всех возможностей компонента фоновых паттернов
          </p>
        </div>

        {/* Интерактивный демо */}
        <div className="mb-16 rounded-3xl bg-white p-8 shadow-2xl">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Интерактивный демо</h2>
          
          {/* Основной демо-блок */}
          <div className="mb-8 flex min-h-[400px] items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50">
            <div className="relative h-full w-full">
              <BGPattern
                variant={selectedVariant}
                mask={selectedMask}
                size={selectedSize}
                fill={selectedColor}
              />
              <div className="relative z-10 flex h-full w-full flex-col items-center justify-center p-8 text-center">
                <h3 className="mb-2 text-2xl font-bold text-slate-900">
                  {selectedVariant.replace('-', ' ')}
                </h3>
                <p className="text-slate-600">
                  Размер: {selectedSize}px | Маска: {selectedMask} | Цвет: {selectedColor}
                </p>
              </div>
            </div>
          </div>

          {/* Элементы управления */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
            {/* Выбор паттерна */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Тип паттерна
              </label>
              <select
                value={selectedVariant}
                onChange={(e) => setSelectedVariant(e.target.value as BGVariantType)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              >
                {variants.map((variant) => (
                  <option key={variant} value={variant}>
                    {variant.replace('-', ' ')}
                  </option>
                ))}
              </select>
            </div>

            {/* Выбор маски */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Эффект маски
              </label>
              <select
                value={selectedMask}
                onChange={(e) => setSelectedMask(e.target.value as BGMaskType)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              >
                {masks.map((mask) => (
                  <option key={mask} value={mask}>
                    {mask.replace('-', ' ')}
                  </option>
                ))}
              </select>
            </div>

            {/* Выбор размера */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Размер паттерна
              </label>
              <select
                value={selectedSize}
                onChange={(e) => setSelectedSize(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              >
                {Object.entries(BGPatternSizes).map(([size, value]) => (
                  <option key={size} value={value}>
                    {size} ({value}px)
                  </option>
                ))}
              </select>
            </div>

            {/* Выбор цвета */}
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Цвет паттерна
              </label>
              <select
                value={selectedColor}
                onChange={(e) => setSelectedColor(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              >
                {Object.entries(BGPatternColors).map(([color, value]) => (
                  <option key={color} value={value}>
                    {color}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Все варианты паттернов */}
        <div className="mb-16 rounded-3xl bg-white p-8 shadow-2xl">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Все варианты паттернов</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {variants.map((variant) => (
              <div key={variant} className="group relative overflow-hidden rounded-2xl border-2 border-slate-200 transition-all hover:border-blue-300 hover:shadow-lg">
                <div className="relative aspect-video">
                  <BGPattern variant={variant} size={24} fill="#3b82f6" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-900 shadow-lg">
                      {variant.replace('-', ' ')}
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="mb-2 text-lg font-semibold capitalize text-slate-900">
                    {variant.replace('-', ' ')}
                  </h3>
                  <p className="text-sm text-slate-600">
                    Базовый паттерн с размером 24px и синим цветом
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Эффекты масок */}
        <div className="mb-16 rounded-3xl bg-white p-8 shadow-2xl">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Эффекты масок затухания</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {masks.map((mask) => (
              <div key={mask} className="group relative overflow-hidden rounded-2xl border-2 border-slate-200 transition-all hover:border-blue-300 hover:shadow-lg">
                <div className="relative aspect-square">
                  <BGPattern variant="dots" mask={mask} size={24} fill="#64748b" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-900 shadow-lg">
                      {mask.replace('-', ' ')}
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="mb-1 text-sm font-semibold capitalize text-slate-900">
                    {mask.replace('-', ' ')}
                  </h3>
                  <p className="text-xs text-slate-600">
                    Маска для паттерна точек
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Размеры паттернов */}
        <div className="mb-16 rounded-3xl bg-white p-8 shadow-2xl">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Размеры паттернов</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {Object.entries(BGPatternSizes).map(([size, value]) => (
              <div key={size} className="group relative overflow-hidden rounded-2xl border-2 border-slate-200 transition-all hover:border-blue-300 hover:shadow-lg">
                <div className="relative aspect-video">
                  <BGPattern variant="grid" size={value} fill="#f59e0b" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="rounded-full bg-white px-3 py-2 text-sm font-medium text-slate-900 shadow-lg">
                      {value}px
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="mb-2 text-lg font-semibold capitalize text-slate-900">
                    {size}
                  </h3>
                  <p className="text-sm text-slate-600">
                    Размер паттерна: {value}px
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Цвета паттернов */}
        <div className="mb-16 rounded-3xl bg-white p-8 shadow-2xl">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Цвета паттернов</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Object.entries(BGPatternColors).map(([color, value]) => (
              <div key={color} className="group relative overflow-hidden rounded-2xl border-2 border-slate-200 transition-all hover:border-blue-300 hover:shadow-lg">
                <div className="relative aspect-video">
                  <BGPattern variant="dots" size={24} fill={value} />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="rounded-full bg-white px-3 py-2 text-sm font-medium text-slate-900 shadow-lg">
                      {color}
                    </span>
                  </div>
                </div>
                <div className="p-4">
                  <h3 className="mb-2 text-lg font-semibold capitalize text-slate-900">
                    {color}
                  </h3>
                  <p className="text-sm font-mono text-slate-600">
                    {value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Практические примеры */}
        <div className="mb-16 rounded-3xl bg-white p-8 shadow-2xl">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Практические примеры</h2>
          
          {/* Карточка с паттерном */}
          <div className="mb-8 overflow-hidden rounded-2xl border border-slate-200">
            <div className="relative h-64 bg-gradient-to-br from-blue-50 to-indigo-100">
              <BGPattern variant="dots" mask="fade-edges" size={32} fill="#3b82f6" />
              <div className="relative z-10 flex h-full w-full flex-col items-center justify-center p-8 text-center">
                <h3 className="mb-4 text-3xl font-bold text-slate-900">
                  Карточка с паттерном
                </h3>
                <p className="text-lg text-slate-700">
                  Красивый фон с точками и затуханием по краям
                </p>
              </div>
            </div>
          </div>

          {/* Форма с паттерном */}
          <div className="mb-8 overflow-hidden rounded-2xl border border-slate-200">
            <div className="relative bg-gradient-to-br from-slate-50 to-slate-100 p-8">
              <BGPattern variant="grid" mask="fade-center" size={24} fill="#94a3b8" />
              <div className="relative z-10">
                <h3 className="mb-6 text-2xl font-bold text-slate-900">Форма с паттерном</h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <input
                    type="text"
                    placeholder="Имя"
                    className="rounded-lg border border-slate-300 px-4 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    className="rounded-lg border border-slate-300 px-4 py-2 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Hero секция */}
          <div className="overflow-hidden rounded-2xl border border-slate-200">
            <div className="relative h-80 bg-gradient-to-br from-purple-50 to-pink-100">
              <BGPattern variant="diagonal-stripes" mask="fade-top" size={48} fill="#a855f7" />
              <div className="relative z-10 flex h-full w-full flex-col items-center justify-center p-8 text-center">
                <h3 className="mb-4 text-4xl font-bold text-slate-900">
                  Hero секция
                </h3>
                <p className="mb-6 text-xl text-slate-700">
                  Диагональные полосы с затуханием сверху
                </p>
                <button className="rounded-full bg-purple-600 px-6 py-3 text-white transition-colors hover:bg-purple-700">
                  Начать
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Код использования */}
        <div className="rounded-3xl bg-white p-8 shadow-2xl">
          <h2 className="mb-6 text-2xl font-bold text-slate-900">Код использования</h2>
          <div className="space-y-4">
            <div>
              <h3 className="mb-2 text-lg font-semibold text-slate-900">Базовое использование</h3>
              <pre className="rounded-lg bg-slate-900 p-4 text-sm text-slate-100">
                <code>{`import { BGPattern } from './ui/bg-pattern';

// Простой паттерн
<div className="relative h-64 w-64">
  <BGPattern variant="dots" size={24} fill="#3b82f6" />
  <div className="relative z-10 p-8">
    <h2>Контент с паттерном</h2>
  </div>
</div>`}</code>
              </pre>
            </div>

            <div>
              <h3 className="mb-2 text-lg font-semibold text-slate-900">С маской затухания</h3>
              <pre className="rounded-lg bg-slate-900 p-4 text-sm text-slate-100">
                <code>{`// Паттерн с затуханием по краям
<BGPattern 
  variant="grid" 
  mask="fade-edges" 
  size={32} 
  fill="#64748b" 
/>`}</code>
              </pre>
            </div>

            <div>
              <h3 className="mb-2 text-lg font-semibold text-slate-900">Предустановленные значения</h3>
              <pre className="rounded-lg bg-slate-900 p-4 text-sm text-slate-100">
                <code>{`import { BGPatternSizes, BGPatternColors } from './ui/bg-pattern';

// Использование предустановленных размеров и цветов
<BGPattern 
  variant="checkerboard" 
  size={BGPatternSizes.lg} 
  fill={BGPatternColors.accent} 
/>`}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}; 