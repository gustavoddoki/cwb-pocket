'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  MapPin, 
  Route, 
  Clock, 
  Star, 
  Sparkles,
  ChevronRight,
  Users,
  Globe,
  Heart
} from 'lucide-react'

function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-primary/5 via-background to-background py-20 sm:py-32">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
      </div>
      
      <div className="container mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border bg-background/60 px-3 py-1 text-sm text-muted-foreground mb-6">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Roteiros turísticos inteligentes com IA
            </div>
            
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-6">
              Descubra o mundo com
              <span className="text-primary block mt-2">roteiros personalizados</span>
            </h1>
            
            <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
              Crie roteiros otimizados para suas viagens. Escolha a cidade, defina o tempo disponível 
              e deixe nossa inteligência artificial criar a rota perfeita para você.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-8 py-4 text-lg font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-lg shadow-primary/20"
              >
                <MapPin className="h-5 w-5" />
                Começar Gratuitamente
                <ChevronRight className="h-5 w-5" />
              </Link>
              <Link
                href="#features"
                className="inline-flex items-center gap-2 rounded-lg border px-8 py-4 text-lg font-semibold hover:bg-accent transition-colors"
              >
                <Route className="h-5 w-5" />
                Ver Como Funciona
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function FeaturesSection() {
  const features = [
    {
      icon: Route,
      title: 'Roteiros Inteligentes',
      description: 'Algoritmo otimizado que calcula a melhor rota entre pontos turísticos, minimizando tempo de deslocamento.',
    },
    {
      icon: Clock,
      title: 'Alocação de Tempo',
      description: 'Distribuição automática de tempo entre atrações com base em dados reais e preferências.',
    },
    {
      icon: Star,
      title: 'Pontuação por Demanda',
      description: 'Priorização de atrações baseada em horário de pico, tempo de espera e popularidade.',
    },
    {
      icon: MapPin,
      title: 'Multi-Cidades',
      description: 'Suporte para roteiros em diferentes cidades com otimização de rotas entre locais.',
    },
    {
      icon: Users,
      title: 'Sistema de Créditos',
      description: 'Créditos para criar roteiros. Assista propagandas ou compre mais créditos.',
    },
    {
      icon: Globe,
      title: 'Integração Google Maps',
      description: 'Cálculos reais de distância e tempo com a API do Google Maps.',
    },
  ]

  return (
    <section id="features" className="py-16 sm:py-24 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Tudo que você precisa para sua viagem</h2>
          <p className="text-muted-foreground text-lg">
            Ferramentas poderosas para criar roteiros perfeitos em minutos
          </p>
        </div>
        
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group relative rounded-xl border bg-background p-6 hover:shadow-lg hover:border-primary/20 transition-all"
            >
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

function CTASection() {
  return (
    <section className="py-16 sm:py-24">
      <div className="container mx-auto px-4">
        <div className="relative rounded-2xl bg-primary p-8 sm:p-12 text-center overflow-hidden">
          <div className="absolute inset-0 -z-0">
            <div className="absolute top-0 left-1/4 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          </div>
          
          <div className="relative z-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-primary-foreground mb-4">
              Pronto para começar sua próxima aventura?
            </h2>
            <p className="text-primary-foreground/80 text-lg mb-8 max-w-2xl mx-auto">
              Crie sua conta gratuitamente e comece a planejar roteiros incríveis hoje mesmo.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-background px-8 py-4 text-lg font-semibold text-foreground hover:bg-background/90 transition-colors"
              >
                <Heart className="h-5 w-5" />
                Criar Conta Grátis
                <ChevronRight className="h-5 w-5" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg border-2 border-background/30 px-8 py-4 text-lg font-semibold text-primary-foreground hover:bg-primary-foreground/10 transition-colors"
              >
                Já tenho conta
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function LandingPage() {
  return (
    <div>
      <HeroSection />
      <FeaturesSection />
      <CTASection />
    </div>
  )
}
