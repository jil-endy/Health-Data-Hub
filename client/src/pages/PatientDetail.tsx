import { usePatient } from "@/hooks/use-patients";
import { useVitals, useRecordVital } from "@/hooks/use-clinical";
import { Sidebar } from "@/components/Navigation";
import { useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { VitalCard } from "@/components/VitalCard";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Plus, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function PatientDetail() {
  const params = useParams();
  const id = Number(params.id);
  const { data: patient, isLoading: loadingPatient } = usePatient(id);
  const { data: vitals, isLoading: loadingVitals } = useVitals(id);
  const [isRecordOpen, setIsRecordOpen] = useState(false);

  if (loadingPatient || loadingVitals) {
    return <div className="p-8">Loading patient record...</div>;
  }

  if (!patient) return <div>Patient not found</div>;

  // Group vitals by type for charts
  const heartRateData = vitals?.filter(v => v.type === 'heart_rate')
    .map(v => ({ date: new Date(v.timestamp).toLocaleTimeString(), value: v.value }))
    .slice(-10) || [];

  const latestVitals = {
    hr: vitals?.find(v => v.type === 'heart_rate'),
    bp: vitals?.find(v => v.type === 'bp_systolic'),
    spo2: vitals?.find(v => v.type === 'spo2'),
    temp: vitals?.find(v => v.type === 'temp'),
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 p-8 overflow-auto">
        <Link href="/patients" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ArrowLeft className="mr-1 h-4 w-4" /> Back to Patient List
        </Link>

        <header className="flex justify-between items-start mb-8">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-display font-bold text-slate-900">
                {patient.userId}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-medium border border-slate-200">
                NHS: {patient.nhsNumber}
              </span>
            </div>
            <p className="text-slate-500">
              DOB: {new Date(patient.dateOfBirth).toLocaleDateString()} • {patient.gender}
            </p>
          </div>
          <Dialog open={isRecordOpen} onOpenChange={setIsRecordOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" /> Record Vitals
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Record New Vitals</DialogTitle>
              </DialogHeader>
              <RecordVitalForm patientId={id} onSuccess={() => setIsRecordOpen(false)} />
            </DialogContent>
          </Dialog>
        </header>

        <div className="grid gap-6 md:grid-cols-4 mb-8">
          <VitalCard 
            type="heart_rate" 
            value={Number(latestVitals.hr?.value || 0)} 
            unit="bpm" 
            severity={latestVitals.hr?.severity as any || 'normal'} 
          />
          <VitalCard 
            type="bp_systolic" 
            value={Number(latestVitals.bp?.value || 0)} 
            unit="mmHg" 
            severity={latestVitals.bp?.severity as any || 'normal'} 
          />
          <VitalCard 
            type="spo2" 
            value={Number(latestVitals.spo2?.value || 0)} 
            unit="%" 
            severity={latestVitals.spo2?.severity as any || 'normal'} 
          />
          <VitalCard 
            type="temp" 
            value={Number(latestVitals.temp?.value || 0)} 
            unit="°C" 
            severity={latestVitals.temp?.severity as any || 'normal'} 
          />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="shadow-sm border-slate-200">
            <CardHeader>
              <CardTitle>Heart Rate Trend</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={heartRateData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="value" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2} 
                    dot={{ fill: 'hsl(var(--primary))' }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          
          <Card className="shadow-sm border-slate-200">
            <CardHeader>
              <CardTitle>Recent History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {vitals?.slice(0, 5).map(vital => (
                  <div key={vital.id} className="flex justify-between items-center py-2 border-b last:border-0">
                    <div>
                      <span className="font-medium capitalize text-slate-900">
                        {vital.type.replace('_', ' ')}
                      </span>
                      <p className="text-xs text-muted-foreground">
                        {new Date(vital.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-lg">{vital.value}</span>
                      <span className="text-xs text-muted-foreground ml-1">{vital.unit}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

function RecordVitalForm({ patientId, onSuccess }: { patientId: number, onSuccess: () => void }) {
  const { mutate, isPending } = useRecordVital();
  const [formData, setFormData] = useState({
    type: 'heart_rate',
    value: '',
    unit: 'bpm',
    severity: 'normal'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutate({
      patientId,
      type: formData.type,
      value: formData.value, // Will be cast by schema if needed, schema expects number/numeric string
      unit: formData.unit,
      severity: formData.severity,
    }, { onSuccess });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label>Vital Type</Label>
        <select 
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={formData.type}
          onChange={e => {
            const units: Record<string, string> = { 
              heart_rate: 'bpm', 
              bp_systolic: 'mmHg', 
              spo2: '%', 
              temp: '°C' 
            };
            setFormData({...formData, type: e.target.value, unit: units[e.target.value] || '' });
          }}
        >
          <option value="heart_rate">Heart Rate</option>
          <option value="bp_systolic">BP (Systolic)</option>
          <option value="spo2">SpO2</option>
          <option value="temp">Temperature</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Value</Label>
          <Input 
            type="number" 
            step="0.1" 
            required
            value={formData.value}
            onChange={e => setFormData({...formData, value: e.target.value})}
          />
        </div>
        <div className="space-y-2">
          <Label>Unit</Label>
          <Input value={formData.unit} disabled className="bg-slate-50" />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Severity Assessment</Label>
        <select 
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          value={formData.severity}
          onChange={e => setFormData({...formData, severity: e.target.value})}
        >
          <option value="normal">Normal</option>
          <option value="amber">Amber (Warning)</option>
          <option value="red">Red (Critical)</option>
        </select>
      </div>

      <Button type="submit" className="w-full" disabled={isPending}>
        {isPending ? "Recording..." : "Save Reading"}
      </Button>
    </form>
  );
}
