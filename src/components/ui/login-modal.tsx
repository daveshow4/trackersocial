import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "./button";
import { Input } from "./input";
import { Label } from "./label";
import { DarkAuthPanel } from "./dark-auth-panel";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin: (credentials: { login: string; password: string }) => void;
  useDarkAuth?: boolean;
}

export function LoginModal({ isOpen, onClose, onLogin, useDarkAuth = false }: LoginModalProps) {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // Проверка учетных данных
      if (login === "admin" && password === "admin") {
        // Успешная аутентификация
        await onLogin({ login, password });
        // Очистка формы и закрытие модального окна происходит в родительском компоненте
      } else {
        setError("Неверный логин или пароль. Попробуйте admin/admin");
      }
    } catch (error) {
      setError("Произошла ошибка при входе в систему");
      console.error("Login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setError("");
      setLogin("");
      setPassword("");
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && !isLoading) {
      handleClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onKeyDown={handleKeyDown}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", duration: 0.5 }}
            className={`relative w-full ${useDarkAuth ? 'max-w-2xl bg-transparent' : 'max-w-md bg-white'} rounded-2xl shadow-2xl overflow-hidden`}
          >
            {useDarkAuth ? (
              // Темная панель авторизации
              <div className="relative">
                <button
                  onClick={handleClose}
                  disabled={isLoading}
                  className="absolute top-4 right-4 z-10 text-white/80 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed bg-black/20 backdrop-blur-sm rounded-full p-2 hover:bg-black/30"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <DarkAuthPanel
                  onSignIn={(email, password) => {
                    setLogin(email);
                    setPassword(password);
                    handleSubmit(new Event('submit') as any);
                  }}
                  onForgotPassword={() => {
                    // Можно добавить логику восстановления пароля
                    console.log("Забыли пароль");
                  }}
                />
              </div>
            ) : (
              // Светлая панель авторизации (оригинальная)
              <>
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-6 py-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="inline-flex items-center justify-center w-10 h-10 bg-white/20 rounded-xl">
                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.544 3.547 12 3.547 12 3.547s-7.544 0-9.377.503A3.016 3.016 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.833.503 9.376.503 9.376.503s7.544 0 9.377-.503a3.016 3.016 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                        </svg>
                      </div>
                      <h2 className="text-lg font-bold text-white">Вход в систему</h2>
                    </div>
                    <button
                      onClick={handleClose}
                      disabled={isLoading}
                      className="text-white/80 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <p className="text-blue-100 text-sm mt-1">
                    Панель администратора CRM YouTube
                  </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-5 space-y-0">
              {/* Demo credentials info */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-start space-x-3">
                  <svg className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">Демо-аккаунт:</p>
                    <p className="font-mono text-xs">Логин: admin</p>
                    <p className="font-mono text-xs">Пароль: admin</p>
                  </div>
                </div>
              </div>

              {/* Login field */}
              <div className="space-y-2">
                <Label htmlFor="login" className="text-slate-700 font-medium">
                  Логин
                </Label>
                <Input
                  id="login"
                  type="text"
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  placeholder="Введите логин"
                  className="w-full"
                  required
                  disabled={isLoading}
                  autoComplete="username"
                />
              </div>

              {/* Password field */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-slate-700 font-medium">
                  Пароль
                </Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Введите пароль"
                  className="w-full"
                  required
                  disabled={isLoading}
                  autoComplete="current-password"
                />
              </div>

              {/* Error message */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-50 border border-red-200 rounded-lg p-3"
                >
                  <div className="flex items-center space-x-2 text-red-700">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="text-sm font-medium">{error}</span>
                  </div>
                </motion.div>
              )}

              {/* Submit button */}
              <Button
                type="submit"
                disabled={isLoading || !login || !password}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? (
                  <div className="flex items-center space-x-2">
                    <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Вход...</span>
                  </div>
                ) : (
                  "Войти"
                )}
              </Button>

              {/* Additional links */}
              <div className="text-center space-y-2">
                <button
                  type="button"
                  disabled={isLoading}
                  className="text-sm text-blue-600 hover:text-blue-700 hover:underline transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Забыли пароль?
                </button>
                <div className="text-sm text-slate-500">
                  Система отслеживания социальных сетей
                </div>
              </div>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
} 