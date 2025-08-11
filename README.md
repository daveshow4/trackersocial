# CRM YouTube

CRM система с интеграцией YouTube для управления клиентами и аналитики.

## 🚀 Установка

```bash
# Установка зависимостей
pnpm install

# Запуск в режиме разработки
pnpm dev

# Сборка для продакшена
pnpm build

# Предварительный просмотр сборки
pnpm preview
```

## 📁 Структура проекта

```
crm_youtube/
├── components-library-rule.mdc  ← Правила библиотеки компонентов
├── src/
│   ├── components/              ← React компоненты
│   ├── styles/                  ← Стили и CSS
│   │   └── globals.css         ← Основные стили Tailwind
│   ├── theme/                   ← Темы и конфигурация
│   └── lib/                     ← Утилиты
│       └── utils.ts            ← Функции для работы с классами
├── docs/                        ← Документация
├── tailwind.config.js           ← Конфигурация Tailwind CSS
├── postcss.config.js            ← Конфигурация PostCSS
├── vite.config.ts               ← Конфигурация Vite
└── tsconfig.json                ← Конфигурация TypeScript
```

## 🛠️ Технологии

- **React 19** - UI библиотека
- **TypeScript** - Типизированный JavaScript
- **Tailwind CSS** - Utility-first CSS фреймворк
- **Vite** - Быстрый сборщик
- **shadcn/ui** - Компоненты UI
- **Lucide React** - Иконки
- **class-variance-authority** - Управление вариантами компонентов

## 📦 Основные зависимости

- `class-variance-authority` - для создания вариантов компонентов
- `clsx` - для условного объединения классов
- `tailwind-merge` - для слияния Tailwind классов
- `lucide-react` - для иконок
- `tw-animate-css` - для анимаций

## 🎨 Стили

Проект использует Tailwind CSS с кастомными CSS переменными для темной и светлой темы. Основные стили находятся в `src/styles/globals.css`.

## 🔧 Разработка

Для добавления новых компонентов используйте структуру shadcn/ui. Все утилиты для работы с классами находятся в `src/lib/utils.ts`. 