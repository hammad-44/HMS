import React from "react";
import {
  Calendar,
  Heart,
  FileText,
  MessageSquare,
  Clock,
  Plus,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const PatientDashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            My Health Dashboard
          </h1>
          <p className="text-gray-600 mt-1">
            Welcome back! Here's an overview of your health journey.
          </p>
        </div>
        <div className="flex items-center space-x-3 mt-4 lg:mt-0">
          <Button variant="outline">
            <MessageSquare className="w-4 h-4 mr-2" />
            Contact Doctor
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            Book Appointment
          </Button>
        </div>
      </div>

      {/* Health Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Next Appointment
                </p>
                <p className="text-lg font-bold text-gray-900">Tomorrow</p>
                <p className="text-sm text-gray-500">2:30 PM</p>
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
                  Health Score
                </p>
                <p className="text-3xl font-bold text-green-600">85</p>
                <p className="text-sm text-gray-500">Good</p>
              </div>
              <Heart className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Active Prescriptions
                </p>
                <p className="text-3xl font-bold text-gray-900">2</p>
              </div>
              <FileText className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Last Checkup
                </p>
                <p className="text-lg font-bold text-gray-900">2 weeks ago</p>
              </div>
              <Clock className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Appointments */}
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Appointments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <div>
                    <p className="font-medium text-gray-900">Dr. Johnson</p>
                    <p className="text-sm text-gray-600">
                      Cardiology Consultation
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">Tomorrow</p>
                  <p className="text-sm text-gray-600">2:30 PM</p>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                  <div>
                    <p className="font-medium text-gray-900">Dr. Smith</p>
                    <p className="text-sm text-gray-600">General Checkup</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">Next Week</p>
                  <p className="text-sm text-gray-600">10:00 AM</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Health Metrics */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Health Metrics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Blood Pressure</p>
                  <p className="text-sm text-gray-600">
                    Last checked: Yesterday
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-600">120/80</p>
                  <Badge
                    variant="secondary"
                    className="bg-green-100 text-green-800"
                  >
                    Normal
                  </Badge>
                </div>
              </div>

              <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Weight</p>
                  <p className="text-sm text-gray-600">
                    Last checked: 3 days ago
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-yellow-600">68 kg</p>
                  <Badge
                    variant="secondary"
                    className="bg-yellow-100 text-yellow-800"
                  >
                    Stable
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Medical History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              {
                date: "Dec 15, 2024",
                type: "Consultation",
                doctor: "Dr. Johnson",
                description: "Cardiology follow-up - All results normal",
                status: "completed",
              },
              {
                date: "Dec 1, 2024",
                type: "Lab Test",
                doctor: "Lab Technician",
                description: "Blood work and lipid panel",
                status: "completed",
              },
              {
                date: "Nov 20, 2024",
                type: "Prescription",
                doctor: "Dr. Smith",
                description: "Medication refill - Lisinopril 10mg",
                status: "active",
              },
            ].map((item, index) => (
              <div
                key={index}
                className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex-shrink-0">
                  <div
                    className={`w-3 h-3 rounded-full ${
                      item.status === "completed"
                        ? "bg-green-500"
                        : "bg-blue-500"
                    }`}
                  ></div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium text-gray-900">{item.type}</h4>
                    <span className="text-sm text-gray-500">{item.date}</span>
                  </div>
                  <p className="text-sm text-gray-600">{item.description}</p>
                  <p className="text-xs text-gray-500">by {item.doctor}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Health Tips */}
      <Card>
        <CardHeader>
          <CardTitle>Health Tips & Reminders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-800 mb-2">
                💊 Medication Reminder
              </h4>
              <p className="text-blue-600 text-sm">
                Take your morning medication with breakfast
              </p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <h4 className="font-medium text-green-800 mb-2">
                🏃‍♂️ Exercise Goal
              </h4>
              <p className="text-green-600 text-sm">
                You've completed 3 of 5 weekly exercise sessions
              </p>
            </div>
            <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
              <h4 className="font-medium text-orange-800 mb-2">
                📅 Upcoming Checkup
              </h4>
              <p className="text-orange-600 text-sm">
                Annual physical exam scheduled for next month
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
