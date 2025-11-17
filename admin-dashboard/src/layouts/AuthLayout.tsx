import { Outlet } from 'react-router-dom'

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-primary-100 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900">
      <div className="flex min-h-screen flex-col items-center justify-center p-4">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-primary-900 dark:text-primary-50">
              CRM Blueprint
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Multi-tenant CRM Campaign Management Platform
            </p>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  )
}