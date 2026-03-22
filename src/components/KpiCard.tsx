import { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function KpiCard({ title, value, tone = "default" }: { title: string; value: ReactNode; tone?: "default" | "positive" | "negative" }) {
  const toneCls = tone === "positive" ? "text-[hsl(var(--positive))]" : tone === "negative" ? "text-[hsl(var(--negative))]" : "text-foreground";
  const bgCls = tone === "positive" ? "bg-green-50 border-green-200" : tone === "negative" ? "bg-red-50 border-red-200" : "bg-card";
  
  return (
    <Card className={`rounded-xl shadow-[var(--shadow-soft)] border-2 ${bgCls}`}>
      <CardContent className="p-4">
        <div className="text-sm text-muted-foreground mb-1">{title}</div>
        <div className={`text-3xl font-bold ${toneCls}`}>{value}</div>
      </CardContent>
    </Card>
  );
}
