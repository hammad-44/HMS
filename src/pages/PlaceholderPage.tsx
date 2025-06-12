import React from "react";
import { useLocation } from "react-router-dom";
import { Construction, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PlaceholderPageProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
}

export const PlaceholderPage: React.FC<PlaceholderPageProps> = ({
  title,
  description,
  icon,
}) => {
  const location = useLocation();

  const getPageInfo = () => {
    const path = location.pathname;

    if (path.includes("/admin/users")) {
      return {
        title: "User Management",
        description:
          "Manage user accounts, assign roles, and control access permissions.",
        features: [
          "Add/edit/delete users",
          "Role assignment",
          "Permission management",
          "User activity logs",
        ],
      };
    } else if (path.includes("/admin/doctors")) {
      return {
        title: "Doctor Management",
        description:
          "Manage doctor profiles, specializations, and availability.",
        features: [
          "Doctor profiles",
          "Specialization management",
          "Schedule management",
          "Performance metrics",
        ],
      };
    } else if (path.includes("/appointments")) {
      return {
        title: "Appointment Management",
        description: "View, schedule, and manage patient appointments.",
        features: [
          "Calendar view",
          "Appointment scheduling",
          "Status tracking",
          "Patient notifications",
        ],
      };
    } else if (path.includes("/messages")) {
      return {
        title: "Real-time Messaging",
        description: "Secure communication between doctors and patients.",
        features: [
          "Real-time chat",
          "File sharing",
          "Message history",
          "Notification system",
        ],
      };
    } else if (path.includes("/medical-history") || path.includes("/records")) {
      return {
        title: "Medical Records",
        description: "Access and manage patient medical history and records.",
        features: [
          "Patient history",
          "Diagnosis records",
          "Treatment plans",
          "Document storage",
        ],
      };
    } else if (path.includes("/prescriptions")) {
      return {
        title: "Prescription Management",
        description: "Manage prescriptions and medication tracking.",
        features: [
          "Digital prescriptions",
          "Medication tracking",
          "Dosage management",
          "Refill reminders",
        ],
      };
    } else if (path.includes("/book-appointment")) {
      return {
        title: "Book Appointment",
        description: "Schedule appointments with available doctors.",
        features: [
          "Doctor search",
          "Time slot selection",
          "Appointment confirmation",
          "Reminder notifications",
        ],
      };
    } else if (path.includes("/doctors")) {
      return {
        title: "Find Doctors",
        description: "Browse and find doctors by specialization.",
        features: [
          "Doctor directory",
          "Specialization filter",
          "Availability status",
          "Doctor profiles",
        ],
      };
    } else if (path.includes("/departments")) {
      return {
        title: "Department Management",
        description: "Manage hospital departments and their operations.",
        features: [
          "Department overview",
          "Staff management",
          "Resource allocation",
          "Performance tracking",
        ],
      };
    } else if (path.includes("/reports")) {
      return {
        title: "Reports & Analytics",
        description: "Generate reports and view system analytics.",
        features: [
          "Financial reports",
          "Patient statistics",
          "Department performance",
          "Export capabilities",
        ],
      };
    } else if (path.includes("/settings")) {
      return {
        title: "Settings",
        description: "Configure system settings and user preferences.",
        features: [
          "User preferences",
          "Notification settings",
          "Security options",
          "System configuration",
        ],
      };
    }

    return {
      title: title || "Feature Coming Soon",
      description:
        description || "This feature is currently under development.",
      features: [
        "Advanced functionality",
        "User-friendly interface",
        "Real-time updates",
        "Secure data handling",
      ],
    };
  };

  const pageInfo = getPageInfo();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{pageInfo.title}</h1>
        <p className="text-gray-600 mt-1">{pageInfo.description}</p>
      </div>

      {/* Main Content */}
      <Card className="border-dashed border-2 border-gray-300">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            {icon || <Construction className="w-6 h-6 text-blue-600" />}
            <span>Under Development</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center py-8">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Construction className="w-10 h-10 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {pageInfo.title} Coming Soon
            </h3>
            <p className="text-gray-600 max-w-md mx-auto mb-6">
              We're working hard to bring you this feature. It will include all
              the tools you need for efficient hospital management.
            </p>
          </div>

          {/* Feature List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">
                Planned Features:
              </h4>
              <ul className="space-y-2">
                {pageInfo.features.map((feature, index) => (
                  <li key={index} className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold text-gray-900 mb-2">
                Development Status
              </h4>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>UI Design</span>
                    <span className="text-green-600">100%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full w-full"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Backend Integration</span>
                    <span className="text-blue-600">60%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full w-3/5"></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Testing</span>
                    <span className="text-orange-600">20%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-orange-600 h-2 rounded-full w-1/5"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center pt-4">
            <Button onClick={() => window.history.back()} variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go Back
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
