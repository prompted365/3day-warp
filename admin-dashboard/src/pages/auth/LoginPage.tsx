import { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { useAuthStore } from '@/stores/authStore'
import { Loader2 } from 'lucide-react'

export function LoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { toast } = useToast()
  const { login, loginWithGHL, isLoading, error, clearError, isAuthenticated } = useAuthStore()
  
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // Handle OAuth callback
  useEffect(() => {
    const code = searchParams.get('code')
    if (code) {
      loginWithGHL(code).then(() => {
        toast({
          title: 'Success',
          description: 'Successfully authenticated with GoHighLevel',
        })
      }).catch(() => {
        toast({
          title: 'Error',
          description: 'Failed to authenticate with GoHighLevel',
          variant: 'destructive',
        })
      })
    }
  }, [searchParams, loginWithGHL, toast])

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard')
    }
  }, [isAuthenticated, navigate])

  // Show errors
  useEffect(() => {
    if (error) {
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive',
      })
      clearError()
    }
  }, [error, toast, clearError])

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    await login(email, password)
  }

  const handleGHLLogin = () => {
    // TODO: Replace with actual GHL OAuth URL
    const clientId = import.meta.env.VITE_GHL_CLIENT_ID || 'your-client-id'
    const redirectUri = `${window.location.origin}/oauth/callback`
    const ghlAuthUrl = `https://app.gohighlevel.com/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=conversations.readonly contacts.readonly`
    
    window.location.href = ghlAuthUrl
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Sign in to your account</CardTitle>
        <CardDescription>
          Enter your email below or sign in with GoHighLevel
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleEmailLogin} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign in with Email'
            )}
          </Button>
        </form>
        
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>
        
        <Button 
          variant="outline" 
          className="w-full" 
          onClick={handleGHLLogin}
          disabled={isLoading}
        >
          <img 
            src="/ghl-logo.svg" 
            alt="GoHighLevel" 
            className="mr-2 h-4 w-4"
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
          Sign in with GoHighLevel
        </Button>
        
        {/* Dev Mode Quick Login */}
        {import.meta.env.DEV && (
          <Button 
            variant="secondary" 
            className="w-full" 
            onClick={() => login('dev@3dayagency.ai', 'dev')}
            disabled={isLoading}
          >
            🚀 Quick Dev Login
          </Button>
        )}
      </CardContent>
      <CardFooter>
        <p className="text-sm text-muted-foreground text-center w-full">
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
      </CardFooter>
    </Card>
  )
}