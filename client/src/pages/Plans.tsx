import React, { useState } from 'react';
import { trpc } from '@/lib/trpc';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Plus, Edit2, Eye, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useLocation } from 'wouter';

interface PlanFormData {
  title: string;
  description: string;
  status: 'draft' | 'active' | 'completed' | 'archived';
}

export default function Plans() {
  const { data: plans, isLoading, refetch } = trpc.plans.list.useQuery();
  const createPlanMutation = trpc.plans.create.useMutation();
  const updatePlanMutation = trpc.plans.update.useMutation();
  const [, setLocation] = useLocation();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<PlanFormData>({
    title: '',
    description: '',
    status: 'draft',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updatePlanMutation.mutateAsync({ id: editingId, ...formData });
        toast.success('Plano atualizado com sucesso');
      } else {
        await createPlanMutation.mutateAsync(formData);
        toast.success('Plano criado com sucesso');
      }
      setFormData({ title: '', description: '', status: 'draft' });
      setShowForm(false);
      setEditingId(null);
      refetch();
    } catch (error) {
      toast.error('Erro ao guardar plano');
    }
  };

  const handleEdit = (plan: any) => {
    setFormData({
      title: plan.title,
      description: plan.description || '',
      status: plan.status,
    });
    setEditingId(plan.id);
    setShowForm(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-blue-100 text-blue-800';
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'archived':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'Ativo';
      case 'completed':
        return 'Concluído';
      case 'draft':
        return 'Rascunho';
      case 'archived':
        return 'Arquivado';
      default:
        return status;
    }
  };

  return (
    <DashboardLayout title="Planos de Integração">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-playfair font-bold text-foreground">
              Planos de Integração
            </h1>
            <p className="text-muted-foreground mt-2">
              Crie e gerencie os planos de onboarding
            </p>
          </div>
          <Button
            onClick={() => {
              setShowForm(!showForm);
              if (showForm) {
                setEditingId(null);
                setFormData({ title: '', description: '', status: 'draft' });
              }
            }}
            className="gap-2"
          >
            <Plus size={20} />
            Novo Plano
          </Button>
        </div>

        {/* Form */}
        {showForm && (
          <Card className="p-6 card-elevated">
            <h2 className="text-xl font-semibold mb-4">
              {editingId ? 'Editar Plano' : 'Criar Novo Plano'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                placeholder="Título do Plano"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
              />
              <textarea
                placeholder="Descrição"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-border rounded-lg bg-background text-foreground resize-none"
                rows={4}
              />
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="px-4 py-2 border border-border rounded-lg bg-background text-foreground"
              >
                <option value="draft">Rascunho</option>
                <option value="active">Ativo</option>
                <option value="completed">Concluído</option>
                <option value="archived">Arquivado</option>
              </select>
              <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1">
                  {editingId ? 'Atualizar' : 'Criar'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                    setFormData({ title: '', description: '', status: 'draft' });
                  }}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <div className="col-span-full text-center text-muted-foreground py-8">
              Carregando planos...
            </div>
          ) : plans && plans.length > 0 ? (
            plans.map((plan: any) => (
              <Card key={plan.id} className="card-elevated p-6 flex flex-col">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-semibold text-lg text-foreground flex-1">{plan.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(plan.status)}`}>
                    {getStatusLabel(plan.status)}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground mb-4 flex-1">
                  {plan.description || 'Sem descrição'}
                </p>
                <div className="flex gap-2 pt-4 border-t border-border">
                  <button
                    onClick={() => setLocation(`/plans/${plan.id}`)}
                    className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                  >
                    <Eye size={16} />
                    Ver Detalhes
                  </button>
                  <button
                    onClick={() => handleEdit(plan)}
                    className="p-2 hover:bg-muted rounded-lg transition-colors"
                  >
                    <Edit2 size={16} className="text-primary" />
                  </button>
                </div>
              </Card>
            ))
          ) : (
            <div className="col-span-full text-center text-muted-foreground py-8">
              Nenhum plano encontrado
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
