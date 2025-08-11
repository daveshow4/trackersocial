"use client"

import React, { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "./button"
import { Input } from "./input"
import { Label } from "./label"
import { cn } from "@/lib/utils"

interface DarkAuthPanelProps {
  className?: string
  onSignIn?: (email: string, password: string) => void
  onForgotPassword?: () => void
}

export function DarkAuthPanel({
  className,
  onSignIn,
  onForgotPassword,
}: DarkAuthPanelProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  })

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    try {
      if (onSignIn) {
        await onSignIn(formData.email, formData.password)
      }
    } catch (error) {
      console.error("Sign in error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={cn("flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4", className)}>
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-500/10 to-purple-600/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-indigo-500/10 to-pink-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-blue-400/5 to-purple-400/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-lg z-10">
        {/* Logo/Brand */}
        <div className="text-center mb-4">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl mb-4 shadow-2xl shadow-red-500/25">
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.544 3.547 12 3.547 12 3.547s-7.544 0-9.377.503A3.016 3.016 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.833.503 9.376.503 9.376.503s7.544 0 9.377-.503a3.016 3.016 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
          </div>
          <h1 className="text-xl font-bold text-white mb-2">
            CRM YouTube
          </h1>
          <p className="text-slate-300 text-sm">
            Войдите в панель управления
          </p>
        </div>

        {/* Form Container */}
        <div className="bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-6 shadow-2xl shadow-black/20">
          <form onSubmit={handleSignIn} className="space-y-0">
            {/* Login field */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-300 font-medium">
                Логин
              </Label>
              <Input
                id="email"
                type="text"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                placeholder="Введите ваш логин"
                className="w-full bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400 focus:border-red-500 focus:ring-red-500/20"
                required
                disabled={isLoading}
                autoComplete="username"
              />
            </div>

            {/* Password field */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-slate-300 font-medium">
                Пароль
              </Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => handleInputChange("password", e.target.value)}
                placeholder="Введите пароль"
                className="w-full bg-slate-700/50 border-slate-600 text-white placeholder:text-slate-400 focus:border-red-500 focus:ring-red-500/20"
                required
                disabled={isLoading}
                autoComplete="current-password"
              />
            </div>

            {/* Forgot Password */}
            {onForgotPassword && (
              <div className="text-right">
                <button
                  type="button"
                  onClick={onForgotPassword}
                  disabled={isLoading}
                  className="text-sm text-red-400 hover:text-red-300 hover:underline transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Забыли пароль?
                </button>
              </div>
            )}

            {/* Submit button */}
            <Button
              type="submit"
              disabled={isLoading || !formData.email || !formData.password}
              className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none shadow-lg shadow-red-500/25"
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
          </form>

          {/* Demo Account Info */}
          <div className="mt-0 bg-slate-700/50 border border-slate-600 rounded-lg p-3">
            <div className="flex items-start space-x-3">
              <svg className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div className="text-sm text-slate-300">
                <p className="font-medium mb-1 text-blue-400">Демо-аккаунт:</p>
                <p className="font-mono text-xs">admin@example.com</p>
                <p className="font-mono text-xs">admin123</p>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-4 text-center text-sm text-slate-400">
          <p>
            Продолжая, вы соглашаетесь с нашими{" "}
            <button className="text-red-400 hover:text-red-300 font-medium underline underline-offset-2">
              Условиями использования
            </button>{" "}
            и{" "}
            <button className="text-red-400 hover:text-red-300 font-medium underline underline-offset-2">
              Политикой конфиденциальности
            </button>
          </p>
        </div>
      </div>
    </div>
  )
} 