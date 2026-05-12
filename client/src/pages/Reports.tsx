import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  Download,
  Calendar,
  TrendingUp,
  Users,
  CheckCircle2,
} from "lucide-react";

export default function Reports() {
  return (
    <DashboardLayout title="Relatórios - Portal de Estagiários SOCEM">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Relatórios</h1>
            <p className="text-slate-600 mt-1">
              Análises e estatísticas de desempenho
            </p>
          </div>
          <Button className="gap-2">
            <Download className="h-4 w-4" />
            Exportar
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium">
                  Taxa de Conclusão
                </p>
                <p className="text-3xl font-bold text-slate-900 mt-2">85%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium">
                  Estagiários Concluídos
                </p>
                <p className="text-3xl font-bold text-slate-900 mt-2">17</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-green-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium">
                  Tempo Médio
                </p>
                <p className="text-3xl font-bold text-slate-900 mt-2">
                  3.2 meses
                </p>
              </div>
              <Calendar className="h-8 w-8 text-purple-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 font-medium">
                  Em Progresso
                </p>
                <p className="text-3xl font-bold text-slate-900 mt-2">12</p>
              </div>
              <Users className="h-8 w-8 text-orange-600 opacity-20" />
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-600" />
              Progresso por Departamento
            </h3>
            <div className="space-y-4">
              {[
                { name: "Recursos Humanos", progress: 90 },
                { name: "Tecnologia", progress: 75 },
                { name: "Financeiro", progress: 85 },
                { name: "Marketing", progress: 60 },
              ].map((dept) => (
                <div key={dept.name}>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium text-slate-700">
                      {dept.name}
                    </span>
                    <span className="text-sm text-slate-600">{dept.progress}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all"
                      style={{ width: `${dept.progress}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-600" />
              Estatísticas Mensais
            </h3>
            <div className="space-y-4">
              {[
                { month: "Janeiro", completed: 3, started: 5 },
                { month: "Fevereiro", completed: 4, started: 6 },
                { month: "Março", completed: 5, started: 7 },
                { month: "Abril", completed: 5, started: 8 },
              ].map((stat) => (
                <div key={stat.month} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">
                    {stat.month}
                  </span>
                  <div className="flex gap-4">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-green-600 rounded-full" />
                      <span className="text-sm text-slate-600">
                        {stat.completed} concluídos
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-blue-600 rounded-full" />
                      <span className="text-sm text-slate-600">
                        {stat.started} iniciados
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <Card className="p-6">
          <h3 className="font-semibold text-slate-900 mb-4">
            Estagiários com Melhor Desempenho
          </h3>
          <div className="space-y-3">
            {[
              {
                name: "João Silva",
                department: "Tecnologia",
                progress: 100,
                completedDate: "2026-04-15",
              },
              {
                name: "Maria Santos",
                department: "RH",
                progress: 95,
                completedDate: "2026-04-20",
              },
              {
                name: "Pedro Costa",
                department: "Financeiro",
                progress: 90,
                completedDate: "2026-04-25",
              },
            ].map((intern) => (
              <div
                key={intern.name}
                className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
              >
                <div>
                  <p className="font-medium text-slate-900">{intern.name}</p>
                  <p className="text-sm text-slate-600">{intern.department}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-slate-900">
                    {intern.progress}%
                  </p>
                  <p className="text-sm text-slate-600">
                    {intern.completedDate}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
