"use client"

import * as React from "react"
import { useState } from "react"
import { AuthPage, SignInForm } from "./ui"
import { Button } from "./ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog"

export function AuthDemo() {
  const [currentUser, setCurrentUser] = useState<string | null>(null)
  const [showDialog, setShowDialog] = useState(false)

  const handleSignIn = async (email: string, password: string) => {
    // Simulate API call
    console.log("Signing in with:", { email, password })
    
    // Simulate delay
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    // For demo purposes, just set the user
    setCurrentUser(email)
    setShowDialog(false)
    
    // You would typically handle authentication here
    // const response = await signIn(email, password)
    // if (response.success) {
    //   setCurrentUser(response.user)
    // }
  }

  const handleSignOut = () => {
    setCurrentUser(null)
  }

  const openSignInDialog = () => {
    setShowDialog(true)
  }

  if (currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted/20 p-4">
        <div className="text-center space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-foreground">
              Добро пожаловать!
            </h1>
            <p className="text-muted-foreground">
              Вы вошли как <span className="font-medium text-foreground">{currentUser}</span>
            </p>
          </div>
          
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Это демо-версия панели администратора. В реальном приложении вы бы:
            </p>
            <ul className="text-sm text-muted-foreground space-y-1 text-left max-w-md mx-auto">
              <li>• Имели полноценную аутентификацию</li>
              <li>• Хранили JWT токены или данные сессии</li>
              <li>• Реализовывали обработку ошибок</li>
              <li>• Добавляли валидацию форм</li>
              <li>• Включали восстановление пароля</li>
            </ul>
          </div>

          <Button onClick={handleSignOut} variant="outline">
            Выйти
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Демо компонентов авторизации
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Это демо показывает компоненты авторизации для панели администратора.
            Нажмите кнопки ниже, чтобы увидеть различные варианты входа в систему.
          </p>
        </div>

        {/* Demo Options */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <div className="text-center space-y-4">
            <h3 className="text-xl font-semibold text-foreground">Полная страница авторизации</h3>
            <p className="text-sm text-muted-foreground">
              Полная страница авторизации для входа в систему
            </p>
            <Button onClick={() => setShowDialog(true)} className="w-full">
              Просмотр страницы
            </Button>
          </div>

          <div className="text-center space-y-4">
            <h3 className="text-xl font-semibold text-foreground">Форма входа</h3>
            <p className="text-sm text-muted-foreground">
              Отдельный компонент формы входа
            </p>
            <Button onClick={openSignInDialog} variant="outline" className="w-full">
              Просмотр формы входа
            </Button>
          </div>
        </div>

        {/* Full Auth Page Demo */}
        <div className="bg-card rounded-xl border p-6">
          <h2 className="text-2xl font-bold text-foreground mb-4 text-center">
            Полная страница авторизации
          </h2>
          <AuthPage
            onSignIn={handleSignIn}
            onForgotPassword={() => alert("Функция восстановления пароля будет здесь")}
          />
        </div>
      </div>

      {/* Dialog for individual forms */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              Вход в систему
            </DialogTitle>
          </DialogHeader>
          
          <SignInForm
            onSignIn={handleSignIn}
            onForgotPassword={() => alert("Функция восстановления пароля будет здесь")}
          />
        </DialogContent>
      </Dialog>
    </div>
  )
} 