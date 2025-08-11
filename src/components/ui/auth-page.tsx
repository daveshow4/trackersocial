"use client"

import * as React from "react"
import { SignInForm } from "./sign-in-form"
import { cn } from "@/lib/utils"

interface AuthPageProps {
  className?: string
  onSignIn?: (email: string, password: string) => void
  onForgotPassword?: () => void
}

export function AuthPage({
  className,
  onSignIn,
  onForgotPassword,
}: AuthPageProps) {
  const handleSignIn = async (email: string, password: string) => {
    if (onSignIn) {
      await onSignIn(email, password)
    }
  }

  const handleForgotPassword = () => {
    if (onForgotPassword) {
      onForgotPassword()
    }
  }

  return (
    <div className={cn("min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted/20 p-4", className)}>
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-foreground">Вход в систему</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Панель администратора
          </p>
        </div>

        {/* Form Container */}
        <div className="rounded-xl border bg-card p-6 shadow-lg">
          <SignInForm
            onSignIn={handleSignIn}
            onForgotPassword={handleForgotPassword}
          />
        </div>

        {/* Additional Info */}
        <div className="mt-6 text-center text-sm text-muted-foreground">
          <p>
            Система отслеживания социальных сетей
          </p>
        </div>
      </div>
    </div>
  )
} 