import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Heart, Thermometer, Wind } from "lucide-react";
import { cn } from "@/lib/utils";

type VitalType = 'heart_rate' | 'bp_systolic' | 'spo2' | 'temp' | 'resp_rate';

interface VitalCardProps {
  type: VitalType;
  value: number;
  unit: string;
  severity: 'normal' | 'amber' | 'red';
  trend?: 'up' | 'down' | 'stable';
}

const vitalConfig = {
  heart_rate: { label: 'Heart Rate', icon: Heart, color: 'text-rose-500' },
  bp_systolic: { label: 'Blood Pressure', icon: Activity, color: 'text-blue-500' },
  spo2: { label: 'SpO2', icon: Wind, color: 'text-cyan-500' },
  temp: { label: 'Temperature', icon: Thermometer, color: 'text-amber-500' },
  resp_rate: { label: 'Resp. Rate', icon: Wind, color: 'text-emerald-500' },
};

export function VitalCard({ type, value, unit, severity }: VitalCardProps) {
  const config = vitalConfig[type] || vitalConfig.heart_rate;
  const Icon = config.icon;

  return (
    <Card className={cn(
      "border-l-4 transition-all duration-300 hover:shadow-md",
      severity === 'red' ? "border-l-destructive bg-destructive/5" :
      severity === 'amber' ? "border-l-warning bg-warning/5" :
      "border-l-success bg-white"
    )}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {config.label}
        </CardTitle>
        <Icon className={cn("h-4 w-4", config.color)} />
      </CardHeader>
      <CardContent>
        <div className="flex items-baseline space-x-2">
          <div className="text-2xl font-bold">{value}</div>
          <span className="text-xs text-muted-foreground">{unit}</span>
        </div>
        {severity !== 'normal' && (
          <p className={cn(
            "mt-1 text-xs font-medium",
            severity === 'red' ? "text-destructive" : "text-warning-foreground"
          )}>
            {severity === 'red' ? 'Critical Range' : 'Attention Needed'}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
