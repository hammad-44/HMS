import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  X,
  Heart,
  Users,
  Calendar,
  FileText,
  MessageSquare,
  BarChart3,
  Settings,
  Stethoscope,
  UserCheck,
  ClipboardList,
  PlusCircle,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ open, onClose }) => {
  const { currentUser } = useAuth();
  const location = useLocation();

  const getNavigationItems = () => {
    const commonItems = [
      { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
      { name: "Messages", href: "/messages", icon: MessageSquare },
      { name: "Settings", href: "/settings", icon: Settings },
    ];

    switch (currentUser?.role) {
      case "admin":
        return [
          { name: "Dashboard", href: "/app/admin/dashboard", icon: BarChart3 },
          { name: "Manage Users", href: "/app/admin/users", icon: Users },
          {
            name: "Manage Doctors",
            href: "/app/admin/doctors",
            icon: Stethoscope,
          },
          {
            name: "Appointments",
            href: "/app/admin/appointments",
            icon: Calendar,
          },
          {
            name: "Departments",
            href: "/app/admin/departments",
            icon: ClipboardList,
          },
          { name: "Reports", href: "/app/admin/reports", icon: FileText },
          { name: "Messages", href: "/app/messages", icon: MessageSquare },
        ];
      case "doctor":
        return [
          { name: "Dashboard", href: "/app/admin/dashboard", icon: BarChart3 },
          { name: "Manage Users", href: "/app/admin/users", icon: Users },
          { name: "Manage Doctors", href: "/app/admin/doctors", icon: Stethoscope },
          { name: "Manage Patients", href: "/app/admin/patients", icon: Users },
          { name: "Appointments", href: "/app/admin/appointments", icon: Calendar },
          {
            name: "Departments",
            href: "/app/admin/departments",
            icon: ClipboardList,
          },
          { name: "Reports", href: "/app/admin/reports", icon: FileText },
          { name: "Messages", href: "/app/messages", icon: MessageSquare },
        ];
            href: "/app/doctor/records",
            icon: FileText,
          },
          {
            name: "Schedule",
            href: "/app/doctor/schedule",
            icon: ClipboardList,
          },
          { name: "Messages", href: "/app/messages", icon: MessageSquare },
          { name: "Settings", href: "/app/settings", icon: Settings },
        ];
      case "patient":
        return [
          {
            name: "Dashboard",
            href: "/app/patient/dashboard",
            icon: BarChart3,
          },
          {
            name: "Book Appointment",
            href: "/app/patient/book-appointment",
            icon: PlusCircle,
          },
          {
            name: "My Appointments",
            href: "/app/patient/appointments",
            icon: Calendar,
          },
          {
            name: "Medical History",
            href: "/app/patient/medical-history",
            icon: FileText,
          },
          {
            name: "Prescriptions",
            href: "/app/patient/prescriptions",
            icon: ClipboardList,
          },
          {
            name: "Find Doctors",
            href: "/app/patient/doctors",
            icon: UserCheck,
          },
          { name: "Messages", href: "/app/messages", icon: MessageSquare },
          { name: "Settings", href: "/app/settings", icon: Settings },
        ];
      default:
        return [
          { name: "Dashboard", href: "/app/dashboard", icon: BarChart3 },
          { name: "Messages", href: "/app/messages", icon: MessageSquare },
        ];
    }
  };

  const navigation = getNavigationItems();

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-gray-600 bg-opacity-75 lg:hidden z-40"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between h-16 px-4 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <div className="flex items-center justify-center w-8 h-8 bg-blue-600 rounded-lg">
                <Heart className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">
                MediCare HMS
              </span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={onClose}
            >
              <X className="w-6 h-6" />
            </Button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <NavLink
                  key={item.name}
                  to={item.href}
                  className={cn(
                    "flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors duration-150",
                    isActive
                      ? "bg-blue-50 text-blue-700 border-r-2 border-blue-700"
                      : "text-gray-700 hover:bg-gray-50 hover:text-gray-900",
                  )}
                  onClick={() => {
                    if (window.innerWidth < 1024) {
                      onClose();
                    }
                  }}
                >
                  <item.icon className="w-5 h-5 mr-3" />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="text-sm text-gray-600">
                System Status: Online
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};