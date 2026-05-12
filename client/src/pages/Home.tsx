import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Home() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const createUserMutation = trpc.users.create.useMutation();

  useEffect(() => {
    if (!loading && user) {
      // Redirecionar utilizadores autenticados para o dashboard
      if (user.role === 'admin') {
        setLocation('/dashboard');
      } else {
        setLocation('/profile');
      }
    }
  }, [user, loading, setLocation]);

  const handleEnter = async () => {
    setIsCreatingUser(true);
    try {
      // Criar um utilizador de teste para demonstração
      await createUserMutation.mutateAsync({
        name: "Utilizador Demo",
        email: "demo@socem.pt",
        role: "admin",
      });
      
      // Aguardar um pouco e depois redirecionar
      setTimeout(() => {
        setLocation('/dashboard');
      }, 500);
    } catch (error) {
      // Se o utilizador já existe, apenas redirecionar
      console.log("Utilizador já existe ou erro:", error);
      setLocation('/dashboard');
    } finally {
      setIsCreatingUser(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  // Se não estiver autenticado, mostrar página de login
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg shadow-2xl p-8 space-y-6">
            {/* Logo */}
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center mx-auto shadow-lg">
                <span className="text-white font-bold text-2xl">S</span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900">Portal de Estagiários SOCEM</h1>
              <p className="text-sm text-slate-500">Gestão profissional de integração de estagiários</p>
            </div>

            {/* Login Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
              <p className="text-sm font-medium text-blue-900">Modo Demonstração</p>
              <p className="text-xs text-blue-700">
                Clique no botão abaixo para entrar na aplicação com uma conta de demonstração.
              </p>
            </div>

            {/* Login Button */}
            <button
              onClick={handleEnter}
              disabled={isCreatingUser}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-blue-400 disabled:to-blue-500 text-white font-semibold py-3 px-4 rounded-lg transition-all shadow-lg hover:shadow-xl active:scale-95 cursor-pointer flex items-center justify-center gap-2"
            >
              {isCreatingUser ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Carregando...
                </>
              ) : (
                "Entrar na Aplicação"
              )}
            </button>

            {/* Info */}
            <div className="text-center text-xs text-slate-500 space-y-1">
              <p>Versão 1.0.0</p>
              <p>© 2026 Portal de Estagiários SOCEM</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
