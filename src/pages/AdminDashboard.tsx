import React, { useState, useEffect } from "react";
import {
  Users,
  Calendar,
  Activity,
  DollarSign,
  TrendingUp,
  TrendingDown,
  UserPlus,
  Stethoscope,
  ClipboardList,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

interface DashboardStats {
  totalPatients: number;
  totalDoctors: number;
  todayAppointments: number;
  pendingAppointments: number;
  completedAppointments: number;
  totalRevenue: number;
  monthlyGrowth: number;
}

const mockStats: DashboardStats = {
  totalPatients: 1247,
  totalDoctors: 45,
  todayAppointments: 23,
  pendingAppointments: 8,
  completedAppointments: 15,
  totalRevenue: 125400,
  monthlyGrowth: 12.5,
};

const departmentData = [
  { name: "Cardiology", patients: 234, revenue: 45600 },
  { name: "Neurology", patients: 189, revenue: 38200 },
  { name: "Orthopedics", patients: 156, revenue: 31800 },
  { name: "Pediatrics", patients: 298, revenue: 28400 },
  { name: "Dermatology", patients: 134, revenue: 22100 },
  { name: "General Medicine", patients: 456, revenue: 35900 },
];

const appointmentTrends = [
  { month: "Jan", appointments: 234, revenue: 23400 },
  { month: "Feb", appointments: 267, revenue: 26700 },
  { month: "Mar", appointments: 298, revenue: 29800 },
  { month: "Apr", appointments: 312, revenue: 31200 },
  { month: "May", appointments: 289, revenue: 28900 },
  { month: "Jun", apartments: 345, revenue: 34500 },
];

const recentActivities = [
  {
    id: 1,
    type: "appointment",
    message: "New appointment booked by Sarah Johnson",
    time: "2 minutes ago",
    priority: "normal",
  },
  {
    id: 2,
    type: "user",
    message: "Dr. Michael Chen completed patient consultation",
    time: "15 minutes ago",
    priority: "normal",
  },
  {
    id: 3,
    type: "alert",
    message: "System maintenance scheduled for tonight",
    time: "1 hour ago",
    priority: "high",
  },
  {
    id: 4,
    type: "user",
    message: "New doctor registration: Dr. Emily Davis",
    time: "2 hours ago",
    priority: "normal",
  },
];

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#8884D8",
  "#82CA9D",
];

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>(mockStats);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // In a real app, fetch dashboard data from Firebase
    const fetchDashboardData = async () => {
      setLoading(true);
      // Simulate API call
      setTimeout(() => {
        setStats(mockStats);
        setLoading(false);
      }, 1000);
    };

    fetchDashboardData();
  }, []);

  const StatCard: React.FC<{
    title: string;
    value: string;
    change?: string;
    changeType?: "positive" | "negative";
    icon: React.ReactNode;
    color: string;
  }> = ({ title, value, change, changeType, icon, color }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-3xl font-bold text-gray-900">{value}</p>
            {change && (
              <div className="flex items-center mt-2">
                {changeType === "positive" ? (
                  <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
                ) : (
                  <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
                )}
                <span
                  className={`text-sm font-medium ${
                    changeType === "positive"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {change}
                </span>
                <span className="text-sm text-gray-600 ml-1">
                  vs last month
                </span>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-lg ${color}`}>{icon}</div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Welcome back! Here's what's happening at your hospital today.
          </p>
        </div>
        <div className="flex items-center space-x-3 mt-4 lg:mt-0">
          <Button variant="outline" className="flex items-center">
            <ClipboardList className="w-4 h-4 mr-2" />
            Generate Report
          </Button>
          <Button className="flex items-center bg-blue-600 hover:bg-blue-700">
            <UserPlus className="w-4 h-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Patients"
          value={stats.totalPatients.toLocaleString()}
          change="+8.2%"
          changeType="positive"
          icon={<Users className="w-6 h-6 text-white" />}
          color="bg-blue-500"
        />
        <StatCard
          title="Active Doctors"
          value={stats.totalDoctors.toString()}
          change="+3.1%"
          changeType="positive"
          icon={<Stethoscope className="w-6 h-6 text-white" />}
          color="bg-green-500"
        />
        <StatCard
          title="Today's Appointments"
          value={stats.todayAppointments.toString()}
          change="-2.4%"
          changeType="negative"
          icon={<Calendar className="w-6 h-6 text-white" />}
          color="bg-purple-500"
        />
        <StatCard
          title="Monthly Revenue"
          value={`$${(stats.totalRevenue / 1000).toFixed(0)}K`}
          change="+12.5%"
          changeType="positive"
          icon={<DollarSign className="w-6 h-6 text-white" />}
          color="bg-orange-500"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Department Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={departmentData}>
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
                <Bar dataKey="patients" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Revenue Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue by Department</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={departmentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="revenue"
                  fontSize={12}
                >
                  {departmentData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [`$${value}`, "Revenue"]} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Appointment Status */}
        <Card>
          <CardHeader>
            <CardTitle>Today's Appointments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Completed</span>
              <span className="text-sm text-gray-600">
                {stats.completedAppointments}/{stats.todayAppointments}
              </span>
            </div>
            <Progress
              value={
                (stats.completedAppointments / stats.todayAppointments) * 100
              }
              className="h-2"
            />

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Pending</span>
              <span className="text-sm text-gray-600">
                {stats.pendingAppointments}/{stats.todayAppointments}
              </span>
            </div>
            <Progress
              value={
                (stats.pendingAppointments / stats.todayAppointments) * 100
              }
              className="h-2"
            />

            <div className="pt-4 border-t">
              <div className="flex items-center space-x-2">
                <Activity className="w-4 h-4 text-green-500" />
                <span className="text-sm text-gray-600">
                  System running smoothly
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-shrink-0">
                    {activity.type === "appointment" && (
                      <Calendar className="w-5 h-5 text-blue-500 mt-0.5" />
                    )}
                    {activity.type === "user" && (
                      <Users className="w-5 h-5 text-green-500 mt-0.5" />
                    )}
                    {activity.type === "alert" && (
                      <AlertTriangle className="w-5 h-5 text-orange-500 mt-0.5" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">
                      {activity.message}
                    </p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                  {activity.priority === "high" && (
                    <Badge variant="destructive">High</Badge>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
