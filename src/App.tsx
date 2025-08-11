import React, { useState } from 'react'
import './styles/globals.css'
import { StartScreen } from './components/StartScreen'

function App() {
  const [currentPage, setCurrentPage] = useState<'start' | 'auth' | 'bgpattern'>('start')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    alert(`Попытка входа: ${email}`)
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'start':
        return <StartScreen />
      case 'auth':
        return (
          <div className="min-h-screen bg-slate-50 flex items-center justify-center">
            <div className="max-w-md w-full mx-4">
              <div className="bg-white rounded-lg shadow-lg p-8">
                <div className="text-center mb-8">
                  <h1 className="text-3xl font-bold text-slate-900">
                    Вход в систему
                  </h1>
                  <p className="text-slate-600 mt-2">
                    Введите ваши данные для входа
                  </p>
                </div>
                
                <form onSubmit={handleLogin} className="space-y-6">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      id="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="your@email.com"
                      required
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                      Пароль
                    </label>
                    <input
                      type="password"
                      id="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                  
                  <button
                    type="submit"
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                  >
                    Войти
                  </button>
                </form>
                
                <div className="mt-6 text-center">
                  <a href="#" className="text-sm text-blue-600 hover:text-blue-500">
                    Забыли пароль?
                  </a>
                </div>
              </div>
            </div>
          </div>
        )
      case 'bgpattern':
        return (
          <div className="min-h-screen bg-slate-50 flex items-center justify-center">
            <div className="text-center space-y-6">
              <h1 className="text-4xl font-bold text-slate-900">
                BGPattern Demo
              </h1>
              <p className="text-lg text-slate-600">
                Демонстрация фоновых паттернов
              </p>
              <div className="bg-purple-500 text-white px-6 py-3 rounded-lg">
                Паттерны работают
              </div>
            </div>
          </div>
        )
      default:
        return <div>Страница не найдена</div>
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Навигация */}
      <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-md shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-slate-900 to-slate-700 bg-clip-text text-transparent">
                CRM YouTube
              </h1>
            </div>
            <div className="flex space-x-1">
              <button
                onClick={() => setCurrentPage('start')}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  currentPage === 'start'
                    ? 'bg-blue-100 text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 hover:shadow-sm'
                }`}
              >
                Главная
              </button>
              <button
                onClick={() => setCurrentPage('auth')}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  currentPage === 'auth'
                    ? 'bg-blue-100 text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 hover:shadow-sm'
                }`}
              >
                Авторизация
              </button>
              <button
                onClick={() => setCurrentPage('bgpattern')}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  currentPage === 'bgpattern'
                    ? 'bg-blue-100 text-blue-700 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 hover:shadow-sm'
                }`}
              >
                BGPattern Demo
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Основной контент */}
      <main>
        {renderPage()}
      </main>
    </div>
  )
}

export default App 