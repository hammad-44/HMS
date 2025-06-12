import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  Users,
  Plus,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  AlertCircle,
  MoreHorizontal,
  Edit,
  Trash2,
  Phone,
  Mail,
  CalendarDays,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Appointment } from "@/types";

const mockAppointments: Appointment[] = [
  {
    id: "1",
    patientId: "p1",
    doctorId: "d1",
    patientName: "Sarah Johnson",
    doctorName: "Dr. Michael Chen",
    department: "Cardiology",
    date: new Date("2024-01-20"),
    timeSlot: "10:00 AM",
    status: "scheduled",
    reason: "Regular checkup",
    notes: "Patient has been experiencing chest pain",
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-15"),
  },
  {
    id: "2",
    patientId: "p2",
    doctorId: "d2",
    patientName: "John Smith",
    doctorName: "Dr. Emily Davis",
    department: "Neurology",
    date: new Date("2024-01-20"),
    timeSlot: "2:30 PM",
    status: "completed",
    reason: "Headache consultation",
    notes: "Recurring headaches for 2 weeks",
    createdAt: new Date("2024-01-18"),
    updatedAt: new Date("2024-01-20"),
  },
  {
    id: "3",
    patientId: "p3",
    doctorId: "d1",
    patientName: "Maria Garcia",
    doctorName: "Dr. Michael Chen",
    department: "Cardiology",
    date: new Date("2024-01-21"),
    timeSlot: "11:30 AM",
    status: "cancelled",
    reason: "Heart palpitations",
    notes: "Patient cancelled due to emergency",
    createdAt: new Date("2024-01-16"),
    updatedAt: new Date("2024-01-19"),
  },
  {
    id: "4",
    patientId: "p4",
    doctorId: "d3",
    patientName: "David Wilson",
    doctorName: "Dr. Anna Rodriguez",
    department: "Orthopedics",
    date: new Date("2024-01-22"),
    timeSlot: "9:00 AM",
    status: "scheduled",
    reason: "Knee injury follow-up",
    notes: "Post-surgery checkup",
    createdAt: new Date("2024-01-17"),
    updatedAt: new Date("2024-01-17"),
  },
  {
    id: "5",
    patientId: "p5",
    doctorId: "d4",
    patientName: "Lisa Brown",
    doctorName: "Dr. James Thompson",
    department: "Pediatrics",
    date: new Date("2024-01-22"),
    timeSlot: "3:00 PM",
    status: "rescheduled",
    reason: "Child vaccination",
    notes: "Rescheduled from previous date",
    createdAt: new Date("2024-01-14"),
    updatedAt: new Date("2024-01-19"),
  },
];

const mockDoctors = [
  { id: "d1", name: "Dr. Michael Chen", department: "Cardiology" },
  { id: "d2", name: "Dr. Emily Davis", department: "Neurology" },
  { id: "d3", name: "Dr. Anna Rodriguez", department: "Orthopedics" },
  { id: "d4", name: "Dr. James Thompson", department: "Pediatrics" },
];

const timeSlots = [
  "9:00 AM",
  "9:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "11:30 AM",
  "2:00 PM",
  "2:30 PM",
  "3:00 PM",
  "3:30 PM",
  "4:00 PM",
  "4:30 PM",
];

export const AppointmentManagement: React.FC = () => {
  const [appointments, setAppointments] =
    useState<Appointment[]>(mockAppointments);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [isAddAppointmentOpen, setIsAddAppointmentOpen] = useState(false);

  const [newAppointment, setNewAppointment] = useState({
    patientName: "",
    doctorId: "",
    department: "",
    date: "",
    timeSlot: "",
    reason: "",
    notes: "",
  });

  const filteredAppointments = appointments.filter((appointment) => {
    const matchesSearch =
      appointment.patientName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      appointment.doctorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.department.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || appointment.status === statusFilter;
    const matchesDepartment =
      departmentFilter === "all" || appointment.department === departmentFilter;

    let matchesDate = true;
    if (dateFilter === "today") {
      const today = new Date();
      matchesDate = appointment.date.toDateString() === today.toDateString();
    } else if (dateFilter === "week") {
      const today = new Date();
      const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
      matchesDate =
        appointment.date >= today && appointment.date <= weekFromNow;
    }

    return matchesSearch && matchesStatus && matchesDepartment && matchesDate;
  });

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      case "rescheduled":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "scheduled":
        return <Clock className="w-4 h-4" />;
      case "completed":
        return <CheckCircle className="w-4 h-4" />;
      case "cancelled":
        return <XCircle className="w-4 h-4" />;
      case "rescheduled":
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const handleAddAppointment = () => {
    const selectedDoctor = mockDoctors.find(
      (d) => d.id === newAppointment.doctorId,
    );

    const appointment: Appointment = {
      id: Date.now().toString(),
      patientId: "new-patient",
      doctorId: newAppointment.doctorId,
      patientName: newAppointment.patientName,
      doctorName: selectedDoctor?.name || "",
      department: selectedDoctor?.department || newAppointment.department,
      date: new Date(newAppointment.date),
      timeSlot: newAppointment.timeSlot,
      status: "scheduled",
      reason: newAppointment.reason,
      notes: newAppointment.notes,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setAppointments([...appointments, appointment]);
    setNewAppointment({
      patientName: "",
      doctorId: "",
      department: "",
      date: "",
      timeSlot: "",
      reason: "",
      notes: "",
    });
    setIsAddAppointmentOpen(false);
  };

  const handleStatusChange = (appointmentId: string, newStatus: string) => {
    setAppointments(
      appointments.map((apt) =>
        apt.id === appointmentId
          ? { ...apt, status: newStatus as any, updatedAt: new Date() }
          : apt,
      ),
    );
  };

  const handleDeleteAppointment = (appointmentId: string) => {
    setAppointments(appointments.filter((apt) => apt.id !== appointmentId));
  };

  const appointmentStats = {
    total: appointments.length,
    scheduled: appointments.filter((a) => a.status === "scheduled").length,
    completed: appointments.filter((a) => a.status === "completed").length,
    cancelled: appointments.filter((a) => a.status === "cancelled").length,
    today: appointments.filter((a) => {
      const today = new Date();
      return a.date.toDateString() === today.toDateString();
    }).length,
  };

  const departments = [...new Set(appointments.map((a) => a.department))];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Appointment Management
          </h1>
          <p className="text-gray-600 mt-1">
            Schedule, manage, and track patient appointments across all
            departments.
          </p>
        </div>
        <Dialog
          open={isAddAppointmentOpen}
          onOpenChange={setIsAddAppointmentOpen}
        >
          <DialogTrigger asChild>
            <Button className="mt-4 lg:mt-0 bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Schedule Appointment
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Schedule New Appointment</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="patientName">Patient Name</Label>
                <Input
                  id="patientName"
                  value={newAppointment.patientName}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      patientName: e.target.value,
                    })
                  }
                  placeholder="Enter patient name"
                />
              </div>
              <div>
                <Label htmlFor="doctor">Doctor</Label>
                <Select
                  value={newAppointment.doctorId}
                  onValueChange={(value) => {
                    const doctor = mockDoctors.find((d) => d.id === value);
                    setNewAppointment({
                      ...newAppointment,
                      doctorId: value,
                      department: doctor?.department || "",
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockDoctors.map((doctor) => (
                      <SelectItem key={doctor.id} value={doctor.id}>
                        {doctor.name} - {doctor.department}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={newAppointment.date}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      date: e.target.value,
                    })
                  }
                />
              </div>
              <div>
                <Label htmlFor="timeSlot">Time</Label>
                <Select
                  value={newAppointment.timeSlot}
                  onValueChange={(value) =>
                    setNewAppointment({ ...newAppointment, timeSlot: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select time" />
                  </SelectTrigger>
                  <SelectContent>
                    {timeSlots.map((slot) => (
                      <SelectItem key={slot} value={slot}>
                        {slot}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="reason">Reason for Visit</Label>
                <Input
                  id="reason"
                  value={newAppointment.reason}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      reason: e.target.value,
                    })
                  }
                  placeholder="e.g., Regular checkup"
                />
              </div>
              <div>
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={newAppointment.notes}
                  onChange={(e) =>
                    setNewAppointment({
                      ...newAppointment,
                      notes: e.target.value,
                    })
                  }
                  placeholder="Additional notes..."
                  rows={2}
                />
              </div>
              <Button onClick={handleAddAppointment} className="w-full">
                Schedule Appointment
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Appointments
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {appointmentStats.total}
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
                <p className="text-sm font-medium text-gray-600">Scheduled</p>
                <p className="text-3xl font-bold text-blue-600">
                  {appointmentStats.scheduled}
                </p>
              </div>
              <Clock className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-3xl font-bold text-green-600">
                  {appointmentStats.completed}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Cancelled</p>
                <p className="text-3xl font-bold text-red-600">
                  {appointmentStats.cancelled}
                </p>
              </div>
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Today</p>
                <p className="text-3xl font-bold text-purple-600">
                  {appointmentStats.today}
                </p>
              </div>
              <CalendarDays className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search appointments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full lg:w-40">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="rescheduled">Rescheduled</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={departmentFilter}
              onValueChange={setDepartmentFilter}
            >
              <SelectTrigger className="w-full lg:w-40">
                <SelectValue placeholder="Filter by department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments.map((dept) => (
                  <SelectItem key={dept} value={dept}>
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-full lg:w-40">
                <SelectValue placeholder="Filter by date" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Dates</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Appointments Table */}
      <Card>
        <CardHeader>
          <CardTitle>Appointments ({filteredAppointments.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Patient
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Doctor
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Department
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Date & Time
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Reason
                  </th>
                  <th className="text-right py-3 px-4 font-medium text-gray-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((appointment) => (
                  <tr key={appointment.id} className="border-b border-gray-100">
                    <td className="py-4 px-4">
                      <div className="font-medium text-gray-900">
                        {appointment.patientName}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-medium text-gray-900">
                        {appointment.doctorName}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant="outline">{appointment.department}</Badge>
                    </td>
                    <td className="py-4 px-4">
                      <div className="text-sm">
                        <div className="font-medium">
                          {appointment.date.toLocaleDateString()}
                        </div>
                        <div className="text-gray-600">
                          {appointment.timeSlot}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <Badge
                        className={getStatusBadgeColor(appointment.status)}
                      >
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(appointment.status)}
                          <span className="capitalize">
                            {appointment.status}
                          </span>
                        </div>
                      </Badge>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {appointment.reason}
                    </td>
                    <td className="py-4 px-4">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Edit className="w-4 h-4 mr-2" />
                            Edit Appointment
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              handleStatusChange(appointment.id, "completed")
                            }
                          >
                            <CheckCircle className="w-4 h-4 mr-2" />
                            Mark Completed
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              handleStatusChange(appointment.id, "rescheduled")
                            }
                          >
                            <AlertCircle className="w-4 h-4 mr-2" />
                            Reschedule
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              handleStatusChange(appointment.id, "cancelled")
                            }
                          >
                            <XCircle className="w-4 h-4 mr-2" />
                            Cancel
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Phone className="w-4 h-4 mr-2" />
                            Call Patient
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Mail className="w-4 h-4 mr-2" />
                            Send Reminder
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() =>
                              handleDeleteAppointment(appointment.id)
                            }
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
