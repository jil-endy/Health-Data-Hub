import { useAdmissions } from "@/hooks/use-patients";
import { useAlerts, useTasks } from "@/hooks/use-clinical";
import { useAuth } from "@/hooks/use-auth";
import { Sidebar } from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  AlertTriangle, 
  Users, 
  CheckCircle2, 
  ArrowUpRight,
  Clock 
} from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: admissions, isLoading: loadingAdmissions } = useAdmissions();
  const { data: alerts, isLoading: loadingAlerts } = useAlerts();
  const { data: tasks, isLoading: loadingTasks } = useTasks();

  if (loadingAdmissions || loadingAlerts || loadingTasks) {
    return <DashboardSkeleton />;
  }

  const activePatients = admissions?.filter(a => a.status === 'active') || [];
  const highRiskPatients = activePatients.filter(a => a.riskScore === 'high');
  const activeAlerts = alerts?.filter(a => !a.isResolved) || [];
  const pendingTasks = tasks?.filter(t => t.status === 'pending') || [];

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 p-8 overflow-auto">
        <header className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-display font-bold text-slate-900">Ward Dashboard</h1>
            <p className="text-slate-500 mt-1">Welcome back, {user?.firstName}</p>
          </div>
          <Link href="/patients">
            <Button>View All Patients</Button>
          </Link>
        </header>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <Card className="border-l-4 border-l-primary shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Patients</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activePatients.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Currently admitted
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-destructive shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Critical Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeAlerts.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Requiring attention
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-warning shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">High Risk</CardTitle>
              <ActivityIcon className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{highRiskPatients.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Patients monitored closely
              </p>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-emerald-500 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending Tasks</CardTitle>
              <ClipboardIcon className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingTasks.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Due today
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Recent Alerts */}
          <Card className="shadow-sm border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg">Recent Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {activeAlerts.slice(0, 5).map((alert) => (
                  <div key={alert.id} className="flex items-start gap-4 p-3 rounded-lg bg-white border border-slate-100 hover:border-slate-200 transition-colors">
                    <div className={`p-2 rounded-full ${alert.type === 'red' ? 'bg-destructive/10 text-destructive' : 'bg-warning/10 text-warning-foreground'}`}>
                      <AlertTriangle className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <p className="font-medium text-sm text-slate-900">{alert.patient?.user_id}</p> {/* Using userId as name placeholder */}
                        <span className="text-xs text-muted-foreground">Just now</span>
                      </div>
                      <p className="text-sm text-slate-600 mt-1">{alert.message}</p>
                    </div>
                    <Link href="/alerts">
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <ArrowUpRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                ))}
                {activeAlerts.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-emerald-500/50" />
                    <p>All clear - no active alerts</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Task List */}
          <Card className="shadow-sm border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg">My Tasks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pendingTasks.slice(0, 5).map((task) => (
                  <div key={task.id} className="flex items-center gap-4 p-3 rounded-lg bg-white border border-slate-100">
                    <div className="p-2 rounded-full bg-slate-100 text-slate-500">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-sm text-slate-900">{task.description}</p>
                      <p className="text-xs text-muted-foreground">Due: {new Date(task.dueDate || '').toLocaleDateString()}</p>
                    </div>
                    <Link href="/tasks">
                      <Button variant="outline" size="sm">View</Button>
                    </Link>
                  </div>
                ))}
                {pendingTasks.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <CheckCircle2 className="h-12 w-12 mx-auto mb-3 text-emerald-500/50" />
                    <p>No pending tasks</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <div className="w-64 border-r bg-white h-screen" />
      <div className="flex-1 p-8 space-y-8">
        <div className="h-8 w-48 bg-slate-200 rounded animate-pulse" />
        <div className="grid gap-6 md:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

// Icons
function ActivityIcon(props: any) { return <Activity {...props} /> }
function ClipboardIcon(props: any) { return <ClipboardList {...props} /> }
import { Activity, ClipboardList } from "lucide-react";
