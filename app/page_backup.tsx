import LoginForm from '@/components/forms/LoginForm'

export default function LoginPage() {
  return (
    <div className="container mx-auto py-12">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-center mb-8">Entrar</h1>
        <LoginForm />
      </div>
    </div>
  )
}
