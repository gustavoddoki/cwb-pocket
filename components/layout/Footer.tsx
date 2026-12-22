import Link from 'next/link'
import { MapPin } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <MapPin className="h-4 w-4" />
              </div>
              <span className="text-lg font-bold">CWB Pocket</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Crie roteiros personalizados e inteligentes para suas viagens com a ajuda da IA.
            </p>
            <div className="flex gap-3">
              <span className="text-sm text-muted-foreground">
                Redes sociais em breve
              </span>
            </div>
          </div>

          {/* Links */}
          <div className="space-y-4">
            <h4 className="font-semibold">Navegação</h4>
            <ul className="space-y-2.5">
              <li>
                <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Início
                </Link>
              </li>
              <li>
                <Link href="/itineraries/new" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Criar Roteiro
                </Link>
              </li>
              <li>
                <Link href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Funcionalidades
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold">Conta</h4>
            <ul className="space-y-2.5">
              <li>
                <Link href="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Login
                </Link>
              </li>
              <li>
                <Link href="/signup" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Criar Conta
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                  Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold">Contato</h4>
            <p className="text-sm text-muted-foreground">
              suporte@apptour.com.br
            </p>
            <p className="text-sm text-muted-foreground">
              São Paulo, Brasil
            </p>
          </div>
        </div>

        <div className="border-t py-6 text-center text-sm text-muted-foreground">
          CWB Pocket 2025 - Todos os direitos reservados.
        </div>
      </div>
    </footer>
  )
}
