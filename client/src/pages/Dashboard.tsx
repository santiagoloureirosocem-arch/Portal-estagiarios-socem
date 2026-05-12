import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Users,
  FileText,
  CheckCircle2,
  TrendingUp,
  Plus,
  Edit2,
  Trash2,
  Eye,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: stats } = trpc.dashboard.metrics.useQuery();
  const { data: plans } = trpc.plans.list.useQuery();
  const { data: users } = trpc.users.list.useQuery();
  // const deletePlanMutation = trpc.plans.delete.useMutation();

  // const handleDeletePlan = async (planId: number) => {
  //   if (confirm("Tem a certeza que deseja eliminar este plano?")) {
  //     try {
  //       await deletePlanMutation.mutateAsync({ id: planId });
  //       toast.success("Plano eliminado com sucesso");
  //     } catch (error) {
  //       toast.error("Erro ao eliminar plano");
  //     }
  //   }
  // };

  return (
    <DashboardLayout title="Portal de Estagiários SOCEM">
      <div className="space-y-6">
        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900 dark:to-blue-800 border-blue-200 dark:border-blue-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">Estagiários Ativos</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-slate-100 mt-2">
                  {stats?.activeInterns || 0}
                </p>
              </div>
              <Users className="w-12 h-12 text-blue-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900 dark:to-green-800 border-green-200 dark:border-green-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">Planos em Curso</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-slate-100 mt-2">
                  {stats?.activePlans || 0}
                </p>
              </div>
              <FileText className="w-12 h-12 text-green-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900 dark:to-orange-800 border-orange-200 dark:border-orange-700">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-300 font-medium">Tarefas Pendentes</p>
                <p className="text-3xl font-bold text-slate-900 dark:text-slate-100 mt-2">
                  {stats?.pendingTasks || 0}
                </p>
              </div>
              <CheckCircle2 className="w-12 h-12 text-orange-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium">Taxa de Conclusão</p>
                <p className="text-3xl font-bold text-slate-900 mt-2">
                  {stats?.completionRate || 0}%
                </p>
              </div>
              <TrendingUp className="w-12 h-12 text-purple-600 opacity-20" />
            </div>
          </Card>
        </div>

        {/* Ações Rápidas */}
        <Card className="p-6 border-slate-200">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Ações Rápidas</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <Button
              onClick={() => setLocation("/users")}
              className="gap-2 bg-blue-600 hover:bg-blue-700"
            >
              <Users size={18} />
              Gerir Utilizadores
            </Button>
            <Button
              onClick={() => setLocation("/plans")}
              variant="outline"
              className="gap-2"
            >
              <FileText size={18} />
              Ver Planos
            </Button>
            <Button
              onClick={() => {
                // Criar novo plano
                setLocation("/plans");
                toast.info("Clique em 'Novo Plano' para criar");
              }}
              variant="outline"
              className="gap-2"
            >
              <Plus size={18} />
              Novo Plano
            </Button>
            <Button
              onClick={() => setLocation("/assign-plan")}
              variant="outline"
              className="gap-2"
            >
              <Edit2 size={18} />
              Atribuir Plano
            </Button>
          </div>
        </Card>

        {/* Planos Recentes */}
        <Card className="p-6 border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">Planos Recentes</h2>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setLocation("/plans")}
            >
              Ver Todos
            </Button>
          </div>

          {plans && plans.length > 0 ? (
            <div className="space-y-3">
              {plans.slice(0, 5).map((plan: any) => (
                <div
                  key={plan.id}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900 truncate">
                      {plan.title}
                    </p>
                    <p className="text-sm text-slate-500 truncate">
                      {plan.description}
                    </p>
                    <div className="flex gap-2 mt-2">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          plan.status === "active"
                            ? "bg-green-100 text-green-700"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {plan.status === "active" ? "Ativo" : "Rascunho"}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setLocation(`/plans/${plan.id}`)}
                      title="Ver detalhes"
                    >
                      <Eye size={16} />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setLocation(`/plans/${plan.id}`)}
                      title="Editar"
                    >
                      <Edit2 size={16} />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => handleDeletePlan(plan.id)}
                      title="Eliminar"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-slate-500 mb-4">Nenhum plano criado ainda</p>
              <Button
                onClick={() => setLocation("/plans")}
                className="gap-2"
              >
                <Plus size={18} />
                Criar Primeiro Plano
              </Button>
            </div>
          )}
        </Card>

        {/* Utilizadores Recentes */}
        <Card className="p-6 border-slate-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">Utilizadores Recentes</h2>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setLocation("/users")}
            >
              Ver Todos
            </Button>
          </div>

          {users && users.length > 0 ? (
            <div className="space-y-2">
              {users.slice(0, 5).map((u: any) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900">{u.name}</p>
                    <p className="text-sm text-slate-500 truncate">{u.email}</p>
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${
                      u.role === "admin"
                        ? "bg-purple-100 text-purple-700"
                        : "bg-blue-100 text-blue-700"
                    }`}
                  >
                    {u.role === "admin" ? "Admin" : "Utilizador"}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-slate-500 mb-4">Nenhum utilizador registado</p>
              <Button
                onClick={() => setLocation("/users")}
                className="gap-2"
              >
                <Plus size={18} />
                Adicionar Utilizador
              </Button>
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
