import React, { useState } from 'react'
import './styles/globals.css'
import { StartScreen } from './components/StartScreen'
import { AuthDemo } from './components/auth-demo'
import { BGPatternShowcase } from './components/bg-pattern-showcase'

type PageType = 'start' | 'auth' | 'bgpattern'

function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('start')

  const renderPage = () => {
    switch (currentPage) {
      case 'start':
        return <StartScreen />
      case 'auth':
        return <AuthDemo />
      case 'bgpattern':
        return <BGPatternShowcase />
      default:
        return <StartScreen />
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