import React, { useState, useEffect } from "react";
import {
  FileText,
  Download,
  Calendar,
  TrendingUp,
  Users,
  DollarSign,
  Activity,
  BarChart3,
  PieChart,
  LineChart,
  Filter,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart as RechartsLineChart,
  Line,
  Area,
  AreaChart,
} from "recharts";
import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#8884D8",
  "#82CA9D",
];

interface ReportData {
  totalRevenue: number;
  totalAppointments: number;
  totalPatients: number;
  totalDoctors: number;
  monthlyGrowth: number;
  departmentStats: Array<{
    name: string;
    appointments: number;
    revenue: number;
    patients: number;
  }>;
  appointmentTrends: Array<{
    month: string;
    appointments: number;
    revenue: number;
  }>;
  patientDemographics: Array<{
    ageGroup: string;
    count: number;
  }>;
  doctorPerformance: Array<{
    name: string;
    appointments: number;
    rating: number;
    revenue: number;
  }>;
}

export const ReportsAnalytics: React.FC = () => {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("30days");
  const [reportType, setReportType] = useState("overview");

  // Mock data for demonstration
  const mockReportData: ReportData = {
    totalRevenue: 485600,
    totalAppointments: 1247,
    totalPatients: 892,
    totalDoctors: 45,
    monthlyGrowth: 12.5,
    departmentStats: [
      { name: "Cardiology", appointments: 234, revenue: 89400, patients: 156 },
      { name: "Neurology", appointments: 189, revenue: 67200, patients: 132 },
      { name: "Orthopedics", appointments: 156, revenue: 78900, patients: 118 },
      { name: "Pediatrics", appointments: 298, revenue: 45600, patients: 201 },
      { name: "Dermatology", appointments: 134, revenue: 34800, patients: 89 },
      {
        name: "General Medicine",
        appointments: 236,
        revenue: 56700,
        patients: 196,
      },
    ],
    appointmentTrends: [
      { month: "Jan", appointments: 89, revenue: 23400 },
      { month: "Feb", appointments: 97, revenue: 26700 },
      { month: "Mar", appointments: 108, revenue: 29800 },
      { month: "Apr", appointments: 112, revenue: 31200 },
      { month: "May", appointments: 119, revenue: 34500 },
      { month: "Jun", appointments: 134, revenue: 38900 },
      { month: "Jul", appointments: 142, revenue: 42100 },
      { month: "Aug", appointments: 156, revenue: 45600 },
      { month: "Sep", appointments: 148, revenue: 43800 },
      { month: "Oct", appointments: 167, revenue: 48200 },
      { month: "Nov", apartments: 178, revenue: 51400 },
      { month: "Dec", appointments: 187, revenue: 54600 },
    ],
    patientDemographics: [
      { ageGroup: "0-18", count: 156 },
      { ageGroup: "19-35", count: 243 },
      { ageGroup: "36-50", count: 198 },
      { ageGroup: "51-65", count: 167 },
      { ageGroup: "65+", count: 128 },
    ],
    doctorPerformance: [
      {
        name: "Dr. Michael Chen",
        appointments: 89,
        rating: 4.8,
        revenue: 23400,
      },
      {
        name: "Dr. Emily Davis",
        appointments: 76,
        rating: 4.9,
        revenue: 19800,
      },
      {
        name: "Dr. Anna Rodriguez",
        appointments: 82,
        rating: 4.7,
        revenue: 22100,
      },
      {
        name: "Dr. James Thompson",
        appointments: 94,
        rating: 4.6,
        revenue: 18900,
      },
      {
        name: "Dr. Sarah Wilson",
        appointments: 71,
        rating: 4.8,
        revenue: 17600,
      },
    ],
  };

  useEffect(() => {
    const fetchReportData = async () => {
      setLoading(true);
      // In a real app, fetch from Firebase based on dateRange and reportType
      setTimeout(() => {
        setReportData(mockReportData);
        setLoading(false);
      }, 1000);
    };

    fetchReportData();
  }, [dateRange, reportType]);

  const handleExportReport = (format: string) => {
    // In a real app, generate and download the report
    const data = JSON.stringify(reportData, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hospital-report-${dateRange}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!reportData) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Reports & Analytics
          </h1>
          <p className="text-gray-600 mt-1">
            Comprehensive hospital performance analytics and reporting.
          </p>
        </div>
        <div className="flex items-center space-x-3 mt-4 lg:mt-0">
          <Select value={reportType} onValueChange={setReportType}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="overview">Overview</SelectItem>
              <SelectItem value="financial">Financial</SelectItem>
              <SelectItem value="operational">Operational</SelectItem>
              <SelectItem value="clinical">Clinical</SelectItem>
            </SelectContent>
          </Select>
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 days</SelectItem>
              <SelectItem value="30days">Last 30 days</SelectItem>
              <SelectItem value="90days">Last 3 months</SelectItem>
              <SelectItem value="1year">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            onClick={() => handleExportReport("pdf")}
            className="flex items-center"
          >
            <Download className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
          <Button
            onClick={() => handleExportReport("xlsx")}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Revenue
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  ${(reportData.totalRevenue / 1000).toFixed(0)}K
                </p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                  <span className="text-sm font-medium text-green-600">
                    +{reportData.monthlyGrowth}%
                  </span>
                  <span className="text-sm text-gray-600 ml-1">
                    vs last period
                  </span>
                </div>
              </div>
              <DollarSign className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Appointments
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {reportData.totalAppointments}
                </p>
              </div>
              <Calendar className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Patients
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {reportData.totalPatients}
                </p>
              </div>
              <Users className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Active Doctors
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {reportData.totalDoctors}
                </p>
              </div>
              <Activity className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appointment Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Appointment Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={reportData.appointmentTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="appointments"
                  stroke="#3B82F6"
                  fill="#3B82F6"
                  fillOpacity={0.2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Revenue Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsLineChart data={reportData.appointmentTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip formatter={(value) => [`$${value}`, "Revenue"]} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10B981"
                  strokeWidth={3}
                  dot={{ fill: "#10B981" }}
                />
              </RechartsLineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Department Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={reportData.departmentStats}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="name"
                  angle={-45}
                  textAnchor="end"
                  height={60}
                  fontSize={12}
                />
                <YAxis />
                <Tooltip />
                <Bar
                  dataKey="appointments"
                  fill="#3B82F6"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Patient Demographics */}
        <Card>
          <CardHeader>
            <CardTitle>Patient Demographics</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <RechartsPieChart>
                <Pie
                  data={reportData.patientDemographics}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ ageGroup, percent }) =>
                    `${ageGroup} ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="count"
                  fontSize={12}
                >
                  {reportData.patientDemographics.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </RechartsPieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Department Stats Table */}
      <Card>
        <CardHeader>
          <CardTitle>Department Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Department
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Appointments
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Patients
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Revenue
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Avg. Revenue/Patient
                  </th>
                </tr>
              </thead>
              <tbody>
                {reportData.departmentStats.map((dept, index) => (
                  <tr key={index} className="border-b border-gray-100">
                    <td className="py-4 px-4 font-medium text-gray-900">
                      {dept.name}
                    </td>
                    <td className="py-4 px-4 text-gray-600">
                      {dept.appointments}
                    </td>
                    <td className="py-4 px-4 text-gray-600">{dept.patients}</td>
                    <td className="py-4 px-4 text-gray-600">
                      ${dept.revenue.toLocaleString()}
                    </td>
                    <td className="py-4 px-4 text-gray-600">
                      ${(dept.revenue / dept.patients).toFixed(0)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Doctor Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Top Performing Doctors</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {reportData.doctorPerformance.map((doctor, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-semibold text-blue-600">
                      #{index + 1}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{doctor.name}</h4>
                    <p className="text-sm text-gray-600">
                      {doctor.appointments} appointments
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-6">
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-900">
                      ⭐ {doctor.rating}
                    </p>
                    <p className="text-xs text-gray-600">Rating</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium text-gray-900">
                      ${doctor.revenue.toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-600">Revenue</p>
                  </div>
                  <Badge variant="outline">Top Performer</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
