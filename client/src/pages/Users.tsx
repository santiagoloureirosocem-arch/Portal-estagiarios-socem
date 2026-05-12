import React, { useState } from 'react';
import { trpc } from '@/lib/trpc';
import DashboardLayout from '@/components/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Plus, Edit2, Trash2, User } from 'lucide-react';
import { toast } from 'sonner';

interface UserFormData {
  name: string;
  email: string;
  department?: string;
  position?: string;
  role: 'user' | 'admin';
}

export default function Users() {
  const { data: users, isLoading, refetch } = trpc.users.list.useQuery();
  const createUserMutation = trpc.users.create.useMutation();
  const updateUserMutation = trpc.users.update.useMutation();
  const deactivateUserMutation = trpc.users.deactivate.useMutation();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<UserFormData>({
    name: '',
    email: '',
    department: '',
    position: '',
    role: 'user',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateUserMutation.mutateAsync({ id: editingId, ...formData });
        toast.success('Utilizador atualizado com sucesso');
      } else {
        await createUserMutation.mutateAsync(formData);
        toast.success('Utilizador criado com sucesso');
      }
      setFormData({ name: '', email: '', department: '', position: '', role: 'user' });
      setShowForm(false);
      setEditingId(null);
      refetch();
    } catch (error) {
      toast.error('Erro ao guardar utilizador');
    }
  };

  const handleDeactivate = async (id: number) => {
    if (confirm('Tem a certeza que deseja desativar este utilizador?')) {
      try {
        await deactivateUserMutation.mutateAsync({ id });
        toast.success('Utilizador desativado com sucesso');
        refetch();
      } catch (error) {
        toast.error('Erro ao desativar utilizador');
      }
    }
  };

  const handleEdit = (user: any) => {
    setFormData({
      name: user.name || '',
      email: user.email || '',
      department: user.department || '',
      position: user.position || '',
      role: user.role,
    });
    setEditingId(user.id);
    setShowForm(true);
  };

  return (
    <DashboardLayout title="Gestão de Utilizadores">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-playfair font-bold text-foreground">
              Utilizadores
            </h1>
            <p className="text-muted-foreground mt-2">
              Gerencie os utilizadores do sistema
            </p>
          </div>
          <Button
            onClick={() => {
              setShowForm(!showForm);
              if (showForm) {
                setEditingId(null);
                setFormData({ name: '', email: '', department: '', position: '', role: 'user' });
              }
            }}
            className="gap-2"
          >
            <Plus size={20} />
            Novo Utilizador
          </Button>
        </div>

        {/* Form */}
        {showForm && (
          <Card className="p-6 card-elevated">
            <h2 className="text-xl font-semibold mb-4">
              {editingId ? 'Editar Utilizador' : 'Criar Novo Utilizador'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Input
                  placeholder="Nome"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
                <Input
                  placeholder="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                />
                <Input
                  placeholder="Departamento"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                />
                <Input
                  placeholder="Posição"
                  name="position"
                  value={formData.position}
                  onChange={handleInputChange}
                />
              </div>
              <div className="flex gap-2">
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleInputChange}
                  className="px-4 py-2 border border-border rounded-lg bg-background text-foreground"
                >
                  <option value="user">Utilizador</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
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
                    setFormData({ name: '', email: '', department: '', position: '', role: 'user' });
                  }}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Users List */}
        <Card className="card-elevated overflow-hidden">
          {isLoading ? (
            <div className="p-8 text-center text-muted-foreground">
              Carregando utilizadores...
            </div>
          ) : users && users.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted border-b border-border">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Nome</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Email</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Departamento</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Função</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Tipo</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((user: any) => (
                    <tr key={user.id} className="hover:bg-muted/50 transition-colors">
                      <td className="px-6 py-4 text-sm">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                            <User size={16} className="text-primary" />
                          </div>
                          {user.name}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{user.email}</td>
                      <td className="px-6 py-4 text-sm">{user.department || '-'}</td>
                      <td className="px-6 py-4 text-sm">{user.position || '-'}</td>
                      <td className="px-6 py-4 text-sm">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                            user.role === 'admin'
                              ? 'bg-primary/20 text-primary'
                              : 'bg-secondary/20 text-secondary'
                          }`}
                        >
                          {user.role === 'admin' ? 'Admin' : 'Utilizador'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEdit(user)}
                            className="p-2 hover:bg-muted rounded-lg transition-colors"
                            title="Editar"
                          >
                            <Edit2 size={16} className="text-primary" />
                          </button>
                          <button
                            onClick={() => handleDeactivate(user.id)}
                            className="p-2 hover:bg-muted rounded-lg transition-colors"
                            title="Desativar"
                          >
                            <Trash2 size={16} className="text-destructive" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              Nenhum utilizador encontrado
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
