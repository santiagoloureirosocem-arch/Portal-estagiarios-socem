import React from 'react';
import { trpc } from '@/lib/trpc';
import DashboardLayout from '@/components/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Users, FileText, CheckCircle, TrendingUp } from 'lucide-react';
import { useLocation } from 'wouter';

export default function Dashboard() {
  const { data: metrics, isLoading } = trpc.dashboard.metrics.useQuery();
  const { data: plans } = trpc.plans.list.useQuery();
  const [, setLocation] = useLocation();

  const stats = [
    {
      label: 'Estagiários Ativos',
      value: metrics?.activeInterns || 0,
      icon: Users,
      color: 'bg-blue-100',
      textColor: 'text-blue-600',
    },
    {
      label: 'Planos em Curso',
      value: metrics?.activePlans || 0,
      icon: FileText,
      color: 'bg-green-100',
      textColor: 'text-green-600',
    },
    {
      label: 'Tarefas Pendentes',
      value: metrics?.pendingTasks || 0,
      icon: CheckCircle,
      color: 'bg-yellow-100',
      textColor: 'text-yellow-600',
    },
    {
      label: 'Taxa de Conclusão',
      value: '85%',
      icon: TrendingUp,
      color: 'bg-purple-100',
      textColor: 'text-purple-600',
    },
  ];

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-primary to-accent rounded-lg p-8 text-white shadow-lg">
          <h1 className="text-4xl font-playfair font-bold mb-2">
            Bem-vindo ao Portal de Onboarding
          </h1>
          <p className="text-white/90 text-lg">
            Gerencie eficientemente o processo de integração de estagiários
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="card-elevated p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">
                      {stat.label}
                    </p>
                    <p className="text-3xl font-bold text-foreground mt-2">
                      {isLoading ? '-' : stat.value}
                    </p>
                  </div>
                  <div className={`${stat.color} p-3 rounded-lg`}>
                    <Icon size={24} className={stat.textColor} />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Recent Plans */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="card-elevated p-6">
              <h2 className="text-xl font-semibold text-foreground mb-4">
                Planos Recentes
              </h2>
              {plans && plans.length > 0 ? (
                <div className="space-y-3">
                  {plans.slice(0, 5).map((plan: any) => (
                    <div
                      key={plan.id}
                      className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors cursor-pointer"
                      onClick={() => setLocation(`/plans/${plan.id}`)}
                    >
                      <div className="flex-1">
                        <p className="font-medium text-foreground">{plan.title}</p>
                        <p className="text-sm text-muted-foreground">
                          Criado em {new Date(plan.createdAt).toLocaleDateString('pt-PT')}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          plan.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : plan.status === 'draft'
                            ? 'bg-gray-100 text-gray-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {plan.status === 'active'
                          ? 'Ativo'
                          : plan.status === 'draft'
                          ? 'Rascunho'
                          : 'Concluído'}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">
                  Nenhum plano encontrado
                </p>
              )}
            </Card>
          </div>

          {/* Quick Actions */}
          <Card className="card-elevated p-6">
            <h2 className="text-xl font-semibold text-foreground mb-4">
              Ações Rápidas
            </h2>
            <div className="space-y-3">
              <button
                onClick={() => setLocation('/users')}
                className="w-full px-4 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
              >
                Gerir Utilizadores
              </button>
              <button
                onClick={() => setLocation('/plans')}
                className="w-full px-4 py-3 bg-secondary text-secondary-foreground rounded-lg font-medium hover:bg-secondary/90 transition-colors"
              >
                Criar Plano
              </button>
              <button
                onClick={() => setLocation('/assign-plan')}
                className="w-full px-4 py-3 border border-border text-foreground rounded-lg font-medium hover:bg-muted transition-colors"
              >
                Atribuir Plano
              </button>
              <button
                onClick={() => setLocation('/plans')}
                className="w-full px-4 py-3 border border-border text-foreground rounded-lg font-medium hover:bg-muted transition-colors"
              >
                Ver Todos os Planos
              </button>
            </div>
          </Card>
        </div>

        {/* Info Section */}
        <Card className="card-elevated p-6 bg-accent/5 border-accent/20">
          <h3 className="font-semibold text-foreground mb-2">
            💡 Dica: Comece por aqui
          </h3>
          <p className="text-sm text-muted-foreground">
            Para começar, crie um novo plano de integração e atribua-o aos estagiários. 
            Adicione tarefas específicas para cada etapa do processo de onboarding.
          </p>
        </Card>
      </div>
    </DashboardLayout>
  );
}
