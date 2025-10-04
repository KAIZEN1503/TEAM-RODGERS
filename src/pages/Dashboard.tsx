import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FileCheck, AlertTriangle, TrendingUp } from "lucide-react";

export default function Dashboard() {
  const { data: stats } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const [studentsRes, sheetsRes, anomaliesRes, recordsRes] = await Promise.all([
        supabase.from("students").select("*", { count: "exact", head: true }),
        supabase.from("attendance_sheets").select("*", { count: "exact", head: true }),
        supabase.from("anomalies").select("*", { count: "exact", head: true }).eq("resolved", false),
        supabase.from("attendance_records").select("*"),
      ]);

      const totalRecords = recordsRes.data?.length || 0;
      const presentCount = recordsRes.data?.filter(r => r.status === "Present").length || 0;
      const avgAttendance = totalRecords > 0 ? (presentCount / totalRecords) * 100 : 0;

      return {
        totalStudents: studentsRes.count || 0,
        totalSheets: sheetsRes.count || 0,
        pendingAnomalies: anomaliesRes.count || 0,
        avgAttendance: avgAttendance.toFixed(1),
      };
    },
  });

  const { data: recentSheets } = useQuery({
    queryKey: ["recent-sheets"],
    queryFn: async () => {
      const { data } = await supabase
        .from("attendance_sheets")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(5);
      return data || [];
    },
  });

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold">Welcome to AAS</h2>
          <p className="text-muted-foreground mt-2">
            Attendance Anomaly System - HACKNOVA 2025
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Students</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalStudents || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Computer Engineering
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Attendance Sheets</CardTitle>
              <FileCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalSheets || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Total processed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Anomalies</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">
                {stats?.pendingAnomalies || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Needs review
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Avg Attendance</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.avgAttendance || 0}%</div>
              <p className="text-xs text-muted-foreground mt-1">
                Overall percentage
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Uploads</CardTitle>
          </CardHeader>
          <CardContent>
            {recentSheets && recentSheets.length > 0 ? (
              <div className="space-y-4">
                {recentSheets.map((sheet) => (
                  <div
                    key={sheet.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div>
                      <p className="font-medium">{sheet.subject}</p>
                      <p className="text-sm text-muted-foreground">
                        {sheet.faculty_name} • {new Date(sheet.date).toLocaleDateString()}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        sheet.status === "processed"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {sheet.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No attendance sheets uploaded yet
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}