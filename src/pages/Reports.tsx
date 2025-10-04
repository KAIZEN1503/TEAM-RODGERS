import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, FileSpreadsheet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Reports() {
  const { toast } = useToast();

  const { data: sheets } = useQuery({
    queryKey: ["sheets-for-reports"],
    queryFn: async () => {
      const { data } = await supabase
        .from("attendance_sheets")
        .select("*")
        .order("date", { ascending: false });
      return data || [];
    },
  });

  const handleDownload = (sheetId: string, subject: string) => {
    toast({
      title: "Download Started",
      description: `Generating Excel report for ${subject}...`,
    });
    // In real implementation, this would generate and download an Excel file
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold">Reports & Export</h2>
          <p className="text-muted-foreground mt-2">
            Generate and download attendance reports
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="hover:border-primary transition-colors cursor-pointer">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Subject-wise Reports</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                Export individual subject attendance
              </p>
            </CardContent>
          </Card>

          <Card className="hover:border-primary transition-colors cursor-pointer">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Department Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                Consolidated department report
              </p>
            </CardContent>
          </Card>

          <Card className="hover:border-primary transition-colors cursor-pointer">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">Defaulter List</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">
                Students below 75% attendance
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Available Reports</CardTitle>
          </CardHeader>
          <CardContent>
            {sheets && sheets.length > 0 ? (
              <div className="space-y-3">
                {sheets.map((sheet) => (
                  <div
                    key={sheet.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <FileSpreadsheet className="h-8 w-8 text-green-600" />
                      <div>
                        <h3 className="font-semibold">{sheet.subject}</h3>
                        <p className="text-sm text-muted-foreground">
                          {new Date(sheet.date).toLocaleDateString()} • {sheet.faculty_name}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleDownload(sheet.id, sheet.subject)}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">
                No reports available yet
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}