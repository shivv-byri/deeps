import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export function ProgressCard({ title, value, detail }: { title: string; value: number; detail?: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{detail}</span>
          <span className="font-medium">{value}%</span>
        </div>
        <Progress value={value} />
      </CardContent>
    </Card>
  );
}
