import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Anomalies() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: anomalies } = useQuery({
    queryKey: ["anomalies"],
    queryFn: async () => {
      const { data } = await supabase
        .from("anomalies")
        .select(`
          *,
          students(roll_no, name),
          attendance_sheets(subject, date, faculty_name)
        `)
        .order("created_at", { ascending: false });
      return data || [];
    },
  });

  const resolveMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("anomalies")
        .update({ resolved: true })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["anomalies"] });
      toast({
        title: "Resolved",
        description: "Anomaly marked as resolved",
      });
    },
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "bg-red-100 text-red-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "Duplicate Signature":
        return "👥";
      case "Unclear Mark":
        return "❓";
      case "Proxy Suspected":
        return "🚨";
      default:
        return "⚠️";
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold">Anomaly Detection</h2>
          <p className="text-muted-foreground mt-2">
            Review and resolve detected anomalies
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Total Anomalies</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{anomalies?.length || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">
                {anomalies?.filter((a) => !a.resolved).length || 0}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Resolved</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {anomalies?.filter((a) => a.resolved).length || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Anomaly List</CardTitle>
          </CardHeader>
          <CardContent>
            {anomalies && anomalies.length > 0 ? (
              <div className="space-y-4">
                {anomalies.map((anomaly) => (
                  <div
                    key={anomaly.id}
                    className={`p-4 border rounded-lg ${
                      anomaly.resolved ? "opacity-50" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-2xl">
                            {getTypeIcon(anomaly.anomaly_type)}
                          </span>
                          <h3 className="font-semibold">
                            {anomaly.anomaly_type}
                          </h3>
                          <Badge className={getSeverityColor(anomaly.severity)}>
                            {anomaly.severity}
                          </Badge>
                          {anomaly.resolved && (
                            <Badge className="bg-green-100 text-green-800">
                              Resolved
                            </Badge>
                          )}
                        </div>

                        <p className="text-sm text-muted-foreground mb-3">
                          {anomaly.description}
                        </p>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Student:</span>
                            <p className="font-medium">
                              {anomaly.students?.name} ({anomaly.students?.roll_no})
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Subject:</span>
                            <p className="font-medium">
                              {anomaly.attendance_sheets?.subject}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Date:</span>
                            <p className="font-medium">
                              {new Date(
                                anomaly.attendance_sheets?.date
                              ).toLocaleDateString()}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Faculty:</span>
                            <p className="font-medium">
                              {anomaly.attendance_sheets?.faculty_name}
                            </p>
                          </div>
                        </div>
                      </div>

                      {!anomaly.resolved && (
                        <Button
                          size="sm"
                          onClick={() => resolveMutation.mutate(anomaly.id)}
                          disabled={resolveMutation.isPending}
                        >
                          <Check className="h-4 w-4 mr-2" />
                          Resolve
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No anomalies detected yet
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}