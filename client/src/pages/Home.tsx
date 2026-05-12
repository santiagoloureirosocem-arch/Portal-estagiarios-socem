import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { ArrowRight, CheckCircle, Users, FileText, BarChart3 } from "lucide-react";

export default function Home() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-border border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  if (user) {
    // Redirect authenticated users to dashboard
    setLocation(user.role === 'admin' ? '/dashboard' : '/profile');
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white font-playfair font-bold text-lg">O</span>
            </div>
            <h1 className="font-playfair font-bold text-xl text-foreground">OnBoard</h1>
          </div>
          <Button
            onClick={() => (window.location.href = getLoginUrl())}
            className="gap-2"
          >
            Entrar
            <ArrowRight size={16} />
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-5xl font-playfair font-bold text-foreground leading-tight">
              Integração de Estagiários Simplificada
            </h2>
            <p className="text-xl text-muted-foreground leading-relaxed">
              Gerencie o processo de onboarding de forma profissional e eficiente. 
              Crie planos personalizados, atribua tarefas e acompanhe o progresso em tempo real.
            </p>
            <div className="flex gap-4 pt-4">
              <Button
                size="lg"
                onClick={() => (window.location.href = getLoginUrl())}
                className="gap-2"
              >
                Começar Agora
                <ArrowRight size={20} />
              </Button>
              <Button
                size="lg"
                variant="outline"
              >
                Saiba Mais
              </Button>
            </div>
          </div>
          <div className="relative">
            <div className="w-full h-96 bg-gradient-to-br from-primary/20 to-accent/20 rounded-2xl flex items-center justify-center">
              <div className="text-center">
                <BarChart3 size={80} className="text-primary/40 mx-auto mb-4" />
                <p className="text-muted-foreground">Dashboard Profissional</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-card border-t border-border py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-playfair font-bold text-foreground text-center mb-12">
            Funcionalidades Principais
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Users,
                title: "Gestão de Utilizadores",
                description: "Crie e gerencie contas de estagiários e tutores com controlo de acesso baseado em funções.",
              },
              {
                icon: FileText,
                title: "Planos de Integração",
                description: "Defina planos personalizados com tarefas, prazos e responsáveis atribuídos.",
              },
              {
                icon: BarChart3,
                title: "Acompanhamento de Progresso",
                description: "Monitore o progresso em tempo real com dashboards intuitivos e métricas detalhadas.",
              },
            ].map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="p-6 rounded-lg border border-border hover:border-primary/50 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4">
                    <Icon size={24} className="text-primary" />
                  </div>
                  <h4 className="font-semibold text-lg text-foreground mb-2">
                    {feature.title}
                  </h4>
                  <p className="text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h3 className="text-3xl font-playfair font-bold text-foreground text-center mb-12">
          Por Que Escolher OnBoard?
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[
            "Interface elegante e intuitiva",
            "Segurança e controlo de acesso rigoroso",
            "Relatórios e análises detalhadas",
            "Suporte a múltiplos utilizadores",
            "Personalização completa de planos",
            "Integração fácil com sistemas existentes",
          ].map((benefit, index) => (
            <div key={index} className="flex gap-4 items-start">
              <CheckCircle size={24} className="text-green-600 flex-shrink-0 mt-1" />
              <p className="text-lg text-foreground">{benefit}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-primary to-accent text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h3 className="text-4xl font-playfair font-bold">
            Pronto para Começar?
          </h3>
          <p className="text-lg text-white/90">
            Integre os seus estagiários de forma profissional e eficiente
          </p>
          <Button
            size="lg"
            onClick={() => (window.location.href = getLoginUrl())}
            className="gap-2 bg-white text-primary hover:bg-white/90"
          >
            Entrar Agora
            <ArrowRight size={20} />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-white font-playfair font-bold">O</span>
              </div>
              <span className="font-playfair font-bold text-foreground">OnBoard</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 Portal de Onboarding. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
