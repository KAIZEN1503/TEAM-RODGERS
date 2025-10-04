import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";
import { Search } from "lucide-react";

export default function Students() {
  const [search, setSearch] = useState("");

  const { data: students } = useQuery({
    queryKey: ["students-with-attendance"],
    queryFn: async () => {
      const { data: studentsData } = await supabase
        .from("students")
        .select("*")
        .order("roll_no");

      if (!studentsData) return [];

      const studentsWithStats = await Promise.all(
        studentsData.map(async (student) => {
          const { data: records } = await supabase
            .from("attendance_records")
            .select("status")
            .eq("student_id", student.id);

          const total = records?.length || 0;
          const present = records?.filter((r) => r.status === "Present").length || 0;
          const percentage = total > 0 ? (present / total) * 100 : 0;

          return {
            ...student,
            totalLectures: total,
            presentCount: present,
            percentage: percentage.toFixed(1),
            isDefaulter: percentage < 75,
          };
        })
      );

      return studentsWithStats;
    },
  });

  const filteredStudents = students?.filter(
    (student) =>
      student.name.toLowerCase().includes(search.toLowerCase()) ||
      student.roll_no.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold">Student Records</h2>
          <p className="text-muted-foreground mt-2">
            View and manage student attendance records
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Search Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or roll number..."
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>All Students</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-4 font-semibold">Roll No</th>
                    <th className="text-left p-4 font-semibold">Name</th>
                    <th className="text-left p-4 font-semibold">Department</th>
                    <th className="text-right p-4 font-semibold">Lectures</th>
                    <th className="text-right p-4 font-semibold">Present</th>
                    <th className="text-right p-4 font-semibold">Attendance %</th>
                    <th className="text-left p-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents?.map((student) => (
                    <tr key={student.id} className="border-b hover:bg-accent/50 transition-colors">
                      <td className="p-4 font-medium">{student.roll_no}</td>
                      <td className="p-4">{student.name}</td>
                      <td className="p-4 text-muted-foreground">{student.department}</td>
                      <td className="p-4 text-right">{student.totalLectures}</td>
                      <td className="p-4 text-right">{student.presentCount}</td>
                      <td className="p-4 text-right">
                        <span
                          className={`font-semibold ${
                            student.isDefaulter ? "text-destructive" : "text-green-600"
                          }`}
                        >
                          {student.percentage}%
                        </span>
                      </td>
                      <td className="p-4">
                        {student.isDefaulter ? (
                          <Badge variant="destructive">Defaulter</Badge>
                        ) : (
                          <Badge className="bg-green-100 text-green-800">Regular</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {(!filteredStudents || filteredStudents.length === 0) && (
              <p className="text-center text-muted-foreground py-8">
                No students found
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}