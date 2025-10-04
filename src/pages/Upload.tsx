import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload as UploadIcon, FileCheck } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

export default function Upload() {
  const [subject, setSubject] = useState("");
  const [date, setDate] = useState("");
  const [faculty, setFaculty] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !date || !faculty) {
      toast({
        title: "Missing Information",
        description: "Please fill all required fields",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Create attendance sheet record
      const { data: sheet, error: sheetError } = await supabase
        .from("attendance_sheets")
        .insert({
          subject,
          date,
          faculty_name: faculty,
          status: "processing",
        })
        .select()
        .single();

      if (sheetError) throw sheetError;

      // Simulate OCR processing and create attendance records
      const { data: students } = await supabase.from("students").select("*");

      if (students) {
        // Create random attendance for demonstration
        const records = students.flatMap((student) =>
          [1, 2, 3].map((lecture) => ({
            sheet_id: sheet.id,
            student_id: student.id,
            lecture_number: lecture,
            status: Math.random() > 0.2 ? "Present" : Math.random() > 0.5 ? "Absent" : "Unclear",
          }))
        );

        await supabase.from("attendance_records").insert(records);

        // Create some sample anomalies
        const anomalyStudents = students.slice(0, 3);
        const anomalies = anomalyStudents.map((student, idx) => ({
          sheet_id: sheet.id,
          student_id: student.id,
          anomaly_type: idx === 0 ? "Duplicate Signature" : idx === 1 ? "Unclear Mark" : "Proxy Suspected",
          description: `Detected anomaly in ${subject} attendance`,
          severity: idx === 2 ? "high" : "medium",
        }));

        await supabase.from("anomalies").insert(anomalies);
      }

      // Update sheet status
      await supabase
        .from("attendance_sheets")
        .update({ status: "processed" })
        .eq("id", sheet.id);

      toast({
        title: "Success!",
        description: "Attendance sheet processed successfully",
      });

      setTimeout(() => navigate("/"), 1500);
    } catch (error) {
      console.error("Error:", error);
      toast({
        title: "Error",
        description: "Failed to process attendance sheet",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h2 className="text-3xl font-bold">Upload Attendance Sheet</h2>
          <p className="text-muted-foreground mt-2">
            Upload and process paper-based attendance sheets
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Sheet Information</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="subject">Subject Name *</Label>
                <Input
                  id="subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Data Structures, DBMS"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="date">Date *</Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="faculty">Faculty Name *</Label>
                <Input
                  id="faculty"
                  value={faculty}
                  onChange={(e) => setFaculty(e.target.value)}
                  placeholder="Faculty name"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="file">Attendance Sheet (Optional)</Label>
                <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary transition-colors">
                  <input
                    id="file"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                  <label htmlFor="file" className="cursor-pointer">
                    <UploadIcon className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-sm font-medium">
                      {file ? file.name : "Click to upload or drag and drop"}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      PNG, JPG, PDF up to 10MB
                    </p>
                  </label>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={isProcessing}
                size="lg"
              >
                {isProcessing ? (
                  <>Processing...</>
                ) : (
                  <>
                    <FileCheck className="mr-2 h-5 w-5" />
                    Process Attendance Sheet
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}