import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  Plus,
  Edit,
  Trash2,
  Save,
  X,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { useAuth } from "@/contexts/AuthContext";
import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

interface TimeSlot {
  id: string;
  doctorId: string;
  date: Date;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  isBooked: boolean;
  patientId?: string;
  patientName?: string;
  appointmentReason?: string;
}

interface Schedule {
  id: string;
  doctorId: string;
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, etc.
  startTime: string;
  endTime: string;
  isActive: boolean;
  breakStart?: string;
  breakEnd?: string;
}

const daysOfWeek = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export const ScheduleManagement: React.FC = () => {
  const { currentUser } = useAuth();
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [isAddScheduleOpen, setIsAddScheduleOpen] = useState(false);

  const [newSchedule, setNewSchedule] = useState({
    dayOfWeek: 1,
    startTime: "09:00",
    endTime: "17:00",
    breakStart: "12:00",
    breakEnd: "13:00",
  });

  // Fetch doctor's schedules and time slots
  const fetchScheduleData = async () => {
    if (!currentUser) return;

    try {
      setLoading(true);

      // Fetch regular schedules
      const schedulesQuery = query(
        collection(db, "schedules"),
        where("doctorId", "==", currentUser.uid),
      );
      const schedulesSnapshot = await getDocs(schedulesQuery);
      const schedulesList = schedulesSnapshot.docs.map((doc) => ({
        ...doc.data(),
        id: doc.id,
      })) as Schedule[];

      // Fetch time slots for selected date
      const slotsQuery = query(
        collection(db, "timeSlots"),
        where("doctorId", "==", currentUser.uid),
      );
      const slotsSnapshot = await getDocs(slotsQuery);
      const slotsList = slotsSnapshot.docs.map((doc) => ({
        ...doc.data(),
        id: doc.id,
        date: doc.data().date.toDate(),
      })) as TimeSlot[];

      setSchedules(schedulesList);
      setTimeSlots(slotsList);
    } catch (error) {
      console.error("Error fetching schedule data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScheduleData();
  }, [currentUser]);

  // Generate time slots for selected date based on schedule
  const generateTimeSlots = async (date: string) => {
    if (!currentUser) return;

    const selectedDateObj = new Date(date);
    const dayOfWeek = selectedDateObj.getDay();

    // Find schedule for this day
    const daySchedule = schedules.find(
      (s) => s.dayOfWeek === dayOfWeek && s.isActive,
    );

    if (!daySchedule) return;

    const slots: Omit<TimeSlot, "id">[] = [];
    const start = new Date(`${date}T${daySchedule.startTime}`);
    const end = new Date(`${date}T${daySchedule.endTime}`);
    const breakStart = daySchedule.breakStart
      ? new Date(`${date}T${daySchedule.breakStart}`)
      : null;
    const breakEnd = daySchedule.breakEnd
      ? new Date(`${date}T${daySchedule.breakEnd}`)
      : null;

    // Generate 30-minute slots
    let current = new Date(start);
    while (current < end) {
      const slotEnd = new Date(current.getTime() + 30 * 60000); // 30 minutes

      // Skip break time
      const isBreakTime =
        breakStart && breakEnd && current >= breakStart && current < breakEnd;

      if (!isBreakTime) {
        slots.push({
          doctorId: currentUser.uid,
          date: selectedDateObj,
          startTime: current.toTimeString().slice(0, 5),
          endTime: slotEnd.toTimeString().slice(0, 5),
          isAvailable: true,
          isBooked: false,
        });
      }

      current = slotEnd;
    }

    // Save slots to Firebase
    try {
      for (const slot of slots) {
        await addDoc(collection(db, "timeSlots"), slot);
      }
      fetchScheduleData();
    } catch (error) {
      console.error("Error generating time slots:", error);
    }
  };

  const handleAddSchedule = async () => {
    if (!currentUser) return;

    try {
      const scheduleData = {
        doctorId: currentUser.uid,
        dayOfWeek: newSchedule.dayOfWeek,
        startTime: newSchedule.startTime,
        endTime: newSchedule.endTime,
        breakStart: newSchedule.breakStart,
        breakEnd: newSchedule.breakEnd,
        isActive: true,
        createdAt: new Date(),
      };

      await addDoc(collection(db, "schedules"), scheduleData);

      setNewSchedule({
        dayOfWeek: 1,
        startTime: "09:00",
        endTime: "17:00",
        breakStart: "12:00",
        breakEnd: "13:00",
      });
      setIsAddScheduleOpen(false);
      fetchScheduleData();
    } catch (error) {
      console.error("Error adding schedule:", error);
    }
  };

  const handleToggleSchedule = async (
    scheduleId: string,
    isActive: boolean,
  ) => {
    try {
      await updateDoc(doc(db, "schedules", scheduleId), {
        isActive: !isActive,
        updatedAt: new Date(),
      });
      fetchScheduleData();
    } catch (error) {
      console.error("Error updating schedule:", error);
    }
  };

  const handleDeleteSchedule = async (scheduleId: string) => {
    if (window.confirm("Are you sure you want to delete this schedule?")) {
      try {
        await deleteDoc(doc(db, "schedules", scheduleId));
        fetchScheduleData();
      } catch (error) {
        console.error("Error deleting schedule:", error);
      }
    }
  };

  const getSelectedDateSlots = () => {
    const selected = new Date(selectedDate);
    return timeSlots.filter(
      (slot) =>
        slot.date.toDateString() === selected.toDateString() &&
        slot.doctorId === currentUser?.uid,
    );
  };

  const scheduleStats = {
    totalSlots: timeSlots.length,
    bookedSlots: timeSlots.filter((s) => s.isBooked).length,
    availableSlots: timeSlots.filter((s) => s.isAvailable && !s.isBooked)
      .length,
    activeSchedules: schedules.filter((s) => s.isActive).length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Schedule Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage your working hours, availability, and appointments.
          </p>
        </div>
        <div className="flex items-center space-x-3 mt-4 lg:mt-0">
          <Button
            variant="outline"
            onClick={() => generateTimeSlots(selectedDate)}
          >
            <Clock className="w-4 h-4 mr-2" />
            Generate Slots
          </Button>
          <Dialog open={isAddScheduleOpen} onOpenChange={setIsAddScheduleOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Schedule
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Weekly Schedule</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="dayOfWeek">Day of Week</Label>
                  <Select
                    value={newSchedule.dayOfWeek.toString()}
                    onValueChange={(value) =>
                      setNewSchedule({
                        ...newSchedule,
                        dayOfWeek: parseInt(value),
                      })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {daysOfWeek.map((day, index) => (
                        <SelectItem key={index} value={index.toString()}>
                          {day}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="startTime">Start Time</Label>
                    <Input
                      id="startTime"
                      type="time"
                      value={newSchedule.startTime}
                      onChange={(e) =>
                        setNewSchedule({
                          ...newSchedule,
                          startTime: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="endTime">End Time</Label>
                    <Input
                      id="endTime"
                      type="time"
                      value={newSchedule.endTime}
                      onChange={(e) =>
                        setNewSchedule({
                          ...newSchedule,
                          endTime: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="breakStart">Break Start</Label>
                    <Input
                      id="breakStart"
                      type="time"
                      value={newSchedule.breakStart}
                      onChange={(e) =>
                        setNewSchedule({
                          ...newSchedule,
                          breakStart: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="breakEnd">Break End</Label>
                    <Input
                      id="breakEnd"
                      type="time"
                      value={newSchedule.breakEnd}
                      onChange={(e) =>
                        setNewSchedule({
                          ...newSchedule,
                          breakEnd: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <Button onClick={handleAddSchedule} className="w-full">
                  Add Schedule
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Active Schedules
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {scheduleStats.activeSchedules}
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
                  Booked Slots
                </p>
                <p className="text-3xl font-bold text-green-600">
                  {scheduleStats.bookedSlots}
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
                <p className="text-sm font-medium text-gray-600">
                  Available Slots
                </p>
                <p className="text-3xl font-bold text-blue-600">
                  {scheduleStats.availableSlots}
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
                <p className="text-sm font-medium text-gray-600">Total Slots</p>
                <p className="text-3xl font-bold text-purple-600">
                  {scheduleStats.totalSlots}
                </p>
              </div>
              <AlertCircle className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Schedule */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {schedules.map((schedule) => (
                <div
                  key={schedule.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    schedule.isActive
                      ? "bg-green-50 border-green-200"
                      : "bg-gray-50 border-gray-200"
                  }`}
                >
                  <div>
                    <h4 className="font-medium">
                      {daysOfWeek[schedule.dayOfWeek]}
                    </h4>
                    <p className="text-sm text-gray-600">
                      {schedule.startTime} - {schedule.endTime}
                    </p>
                    {schedule.breakStart && schedule.breakEnd && (
                      <p className="text-xs text-gray-500">
                        Break: {schedule.breakStart} - {schedule.breakEnd}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge
                      variant={schedule.isActive ? "default" : "secondary"}
                      className={
                        schedule.isActive
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }
                    >
                      {schedule.isActive ? "Active" : "Inactive"}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        handleToggleSchedule(schedule.id, schedule.isActive)
                      }
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteSchedule(schedule.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}

              {schedules.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No schedules configured</p>
                  <p className="text-sm mt-1">
                    Add your weekly schedule to get started
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Daily Time Slots */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Daily Time Slots</CardTitle>
              <Input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-auto"
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {getSelectedDateSlots().map((slot) => (
                <div
                  key={slot.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    slot.isBooked
                      ? "bg-red-50 border-red-200"
                      : slot.isAvailable
                        ? "bg-green-50 border-green-200"
                        : "bg-gray-50 border-gray-200"
                  }`}
                >
                  <div>
                    <p className="font-medium">
                      {slot.startTime} - {slot.endTime}
                    </p>
                    {slot.isBooked && slot.patientName && (
                      <p className="text-sm text-gray-600">
                        Patient: {slot.patientName}
                      </p>
                    )}
                    {slot.appointmentReason && (
                      <p className="text-xs text-gray-500">
                        {slot.appointmentReason}
                      </p>
                    )}
                  </div>
                  <Badge
                    variant={
                      slot.isBooked
                        ? "destructive"
                        : slot.isAvailable
                          ? "default"
                          : "secondary"
                    }
                    className={
                      slot.isBooked
                        ? "bg-red-100 text-red-800"
                        : slot.isAvailable
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                    }
                  >
                    {slot.isBooked
                      ? "Booked"
                      : slot.isAvailable
                        ? "Available"
                        : "Unavailable"}
                  </Badge>
                </div>
              ))}

              {getSelectedDateSlots().length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>No time slots for this date</p>
                  <p className="text-sm mt-1">
                    Generate slots based on your schedule
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
