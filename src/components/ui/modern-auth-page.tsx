"use client"

import * as React from "react"
import { useState } from "react"
import { Button } from "./button"
import { Input } from "./input"
import { Label } from "./label"
import { ModernSignInForm } from "./modern-sign-in-form"
import { cn } from "@/lib/utils"

interface ModernAuthPageProps {
  className?: string
  onSignIn?: (email: string, password: string) => void
  onForgotPassword?: () => void
}

export function ModernAuthPage({
  className,
  onSignIn,
  onForgotPassword,
}: ModernAuthPageProps) {
  const [isLoading, setIsLoading] = useState(false)

  const handleSignIn = async (email: string, password: string) => {
    setIsLoading(true)
    try {
      if (onSignIn) {
        await onSignIn(email, password)
      }
    } catch (error) {
      console.error("Sign in error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={cn("min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 p-4", className)}>
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-tr from-indigo-400/20 to-pink-600/20 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md z-10">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl mb-4 shadow-lg">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Вход в систему
          </h1>
          <p className="text-gray-600">
            Войдите в панель управления
          </p>
        </div>

        {/* Form Container */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/50 p-6 shadow-xl shadow-gray-900/5">
          <ModernSignInForm
            onSignIn={handleSignIn}
            onForgotPassword={onForgotPassword}
            isLoading={isLoading}
          />
        </div>

        {/* Additional Info */}
        <div className="mt-6 text-center text-sm text-gray-600">
          <p>
            Продолжая, вы соглашаетесь с нашими{" "}
            <button className="text-blue-600 hover:text-blue-700 font-medium underline underline-offset-2">
              Условиями использования
            </button>{" "}
            и{" "}
            <button className="text-blue-600 hover:text-blue-700 font-medium underline underline-offset-2">
              Политикой конфиденциальности
            </button>
          </p>
        </div>
      </div>
    </div>
  )
} 