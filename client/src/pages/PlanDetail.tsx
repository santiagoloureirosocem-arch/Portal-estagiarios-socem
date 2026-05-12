import React, { useState } from 'react';
import { useRoute, useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';
import DashboardLayout from '@/components/DashboardLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Plus, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function PlanDetail() {
  const [, params] = useRoute('/plans/:id');
  const [, setLocation] = useLocation();
  const planId = params?.id ? parseInt(params.id) : 0;

  const { data: plan, isLoading, refetch } = trpc.plans.getById.useQuery(
    { id: planId },
    { enabled: !!planId }
  );

  const { data: assignments } = trpc.assignments.getByPlanId.useQuery(
    { planId },
    { enabled: !!planId }
  );

  const createTaskMutation = trpc.tasks.create.useMutation();
  const updateTaskMutation = trpc.tasks.update.useMutation();

  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    dueDate: '',
    assignedTo: '',
  });

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createTaskMutation.mutateAsync({
        planId,
        title: taskForm.title,
        description: taskForm.description,
        order: (plan?.tasks?.length || 0) + 1,
        dueDate: taskForm.dueDate ? new Date(taskForm.dueDate) : undefined,
        assignedTo: taskForm.assignedTo ? parseInt(taskForm.assignedTo) : undefined,
      });
      toast.success('Tarefa criada com sucesso');
      setTaskForm({ title: '', description: '', dueDate: '', assignedTo: '' });
      setShowTaskForm(false);
      refetch();
    } catch (error) {
      toast.error('Erro ao criar tarefa');
    }
  };

  const handleCompleteTask = async (taskId: number) => {
    try {
      await updateTaskMutation.mutateAsync({
        id: taskId,
        status: 'completed',
      });
      toast.success('Tarefa marcada como concluída');
      refetch();
    } catch (error) {
      toast.error('Erro ao atualizar tarefa');
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout title="Detalhes do Plano">
        <div className="text-center py-8">
          <p className="text-muted-foreground">Carregando plano...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!plan) {
    return (
      <DashboardLayout title="Detalhes do Plano">
        <div className="text-center py-8">
          <p className="text-muted-foreground">Plano não encontrado</p>
          <Button onClick={() => setLocation('/plans')} className="mt-4">
            Voltar aos Planos
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  const completedTasks = plan.tasks?.filter((t: any) => t.status === 'completed').length || 0;
  const totalTasks = plan.tasks?.length || 0;
  const progressPercent = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  return (
    <DashboardLayout title={plan.title}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setLocation('/plans')}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <ArrowLeft size={24} className="text-foreground" />
          </button>
          <div className="flex-1">
            <h1 className="text-3xl font-playfair font-bold text-foreground">
              {plan.title}
            </h1>
            <p className="text-muted-foreground mt-1">{plan.description}</p>
          </div>
          <span
            className={`px-4 py-2 rounded-full text-sm font-medium ${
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

        {/* Progress */}
        <Card className="card-elevated p-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-foreground">Progresso Geral</h2>
              <span className="text-2xl font-bold text-primary">{Math.round(progressPercent)}%</span>
            </div>
            <div className="w-full h-4 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="flex gap-4 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle size={16} className="text-green-600" />
                <span className="text-foreground">{completedTasks} concluídas</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-yellow-600" />
                <span className="text-foreground">{totalTasks - completedTasks} pendentes</span>
              </div>
            </div>
          </div>
        </Card>

        {/* Assignments */}
        {assignments && assignments.length > 0 && (
          <Card className="card-elevated p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Atribuições ({assignments.length})
            </h2>
            <div className="space-y-2">
              {assignments.map((assignment: any) => (
                <div
                  key={assignment.id}
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-foreground">Utilizador #{assignment.userId}</p>
                    <p className="text-sm text-muted-foreground">
                      Progresso: {assignment.progress}%
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      assignment.status === 'active'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {assignment.status === 'active' ? 'Ativo' : 'Concluído'}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Tasks */}
        <Card className="card-elevated p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-semibold text-foreground">Tarefas</h2>
            <Button
              onClick={() => setShowTaskForm(!showTaskForm)}
              className="gap-2"
              size="sm"
            >
              <Plus size={16} />
              Nova Tarefa
            </Button>
          </div>

          {/* Task Form */}
          {showTaskForm && (
            <form onSubmit={handleAddTask} className="mb-6 p-4 bg-muted/50 rounded-lg space-y-3">
              <Input
                placeholder="Título da Tarefa"
                value={taskForm.title}
                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                required
              />
              <textarea
                placeholder="Descrição"
                value={taskForm.description}
                onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
                className="w-full px-3 py-2 border border-border rounded-lg bg-background text-foreground resize-none"
                rows={3}
              />
              <Input
                type="date"
                value={taskForm.dueDate}
                onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })}
              />
              <div className="flex gap-2">
                <Button type="submit" className="flex-1">
                  Criar Tarefa
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowTaskForm(false)}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          )}

          {/* Tasks List */}
          {plan.tasks && plan.tasks.length > 0 ? (
            <div className="space-y-3">
              {plan.tasks.map((task: any, index: number) => (
                <div
                  key={task.id}
                  className="flex items-start gap-4 p-4 bg-muted/50 rounded-lg hover:bg-muted/70 transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-muted-foreground">
                        Tarefa {index + 1}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium ${
                          task.status === 'completed'
                            ? 'bg-green-100 text-green-800'
                            : task.status === 'in_progress'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {task.status === 'completed'
                          ? 'Concluída'
                          : task.status === 'in_progress'
                          ? 'Em Progresso'
                          : 'Pendente'}
                      </span>
                    </div>
                    <h4 className="font-semibold text-foreground">{task.title}</h4>
                    {task.description && (
                      <p className="text-sm text-muted-foreground mt-1">{task.description}</p>
                    )}
                    {task.dueDate && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Prazo: {new Date(task.dueDate).toLocaleDateString('pt-PT')}
                      </p>
                    )}
                  </div>
                  {task.status !== 'completed' && (
                    <button
                      onClick={() => handleCompleteTask(task.id)}
                      className="p-2 hover:bg-muted rounded-lg transition-colors"
                      title="Marcar como concluída"
                    >
                      <CheckCircle size={20} className="text-primary" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-muted-foreground py-8">
              Nenhuma tarefa criada ainda
            </p>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
