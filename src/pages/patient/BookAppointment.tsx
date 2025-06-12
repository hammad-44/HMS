import React, { useState } from "react";
import {
  Calendar,
  Clock,
  User,
  Stethoscope,
  Search,
  MapPin,
  Star,
  CheckCircle,
  ArrowRight,
  Phone,
  Mail,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  department: string;
  experience: number;
  rating: number;
  consultationFee: number;
  availableSlots: string[];
  nextAvailable: string;
  bio: string;
  qualifications: string[];
}

const mockDoctors: Doctor[] = [
  {
    id: "d1",
    name: "Dr. Michael Chen",
    specialization: "Cardiologist",
    department: "Cardiology",
    experience: 12,
    rating: 4.8,
    consultationFee: 150,
    availableSlots: ["9:00 AM", "10:30 AM", "2:00 PM", "3:30 PM"],
    nextAvailable: "Today",
    bio: "Specializing in interventional cardiology with over 12 years of experience in treating complex heart conditions.",
    qualifications: ["MD Cardiology", "FACC", "FSCAI"],
  },
  {
    id: "d2",
    name: "Dr. Emily Davis",
    specialization: "Neurologist",
    department: "Neurology",
    experience: 8,
    rating: 4.9,
    consultationFee: 140,
    availableSlots: ["11:00 AM", "1:00 PM", "4:00 PM"],
    nextAvailable: "Tomorrow",
    bio: "Expert in treating neurological disorders including epilepsy, migraine, and movement disorders.",
    qualifications: ["MD Neurology", "DM Neurology"],
  },
  {
    id: "d3",
    name: "Dr. Anna Rodriguez",
    specialization: "Orthopedic Surgeon",
    department: "Orthopedics",
    experience: 15,
    rating: 4.7,
    consultationFee: 180,
    availableSlots: ["9:30 AM", "11:30 AM", "2:30 PM"],
    nextAvailable: "Jan 22",
    bio: "Specialized in joint replacement surgery and sports medicine with extensive experience in minimally invasive procedures.",
    qualifications: ["MS Orthopedics", "Fellowship in Joint Replacement"],
  },
  {
    id: "d4",
    name: "Dr. James Thompson",
    specialization: "Pediatrician",
    department: "Pediatrics",
    experience: 10,
    rating: 4.6,
    consultationFee: 100,
    availableSlots: ["10:00 AM", "12:00 PM", "3:00 PM", "4:30 PM"],
    nextAvailable: "Today",
    bio: "Dedicated pediatrician with a gentle approach to caring for children from newborns to adolescents.",
    qualifications: ["MD Pediatrics", "DCH"],
  },
];

const departments = [
  "All Departments",
  "Cardiology",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
  "Dermatology",
  "General Medicine",
];

export const BookAppointment: React.FC = () => {
  const [selectedDepartment, setSelectedDepartment] =
    useState("All Departments");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [appointmentReason, setAppointmentReason] = useState("");
  const [notes, setNotes] = useState("");
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const filteredDoctors = mockDoctors.filter((doctor) => {
    const matchesDepartment =
      selectedDepartment === "All Departments" ||
      doctor.department === selectedDepartment;
    const matchesSearch =
      doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesDepartment && matchesSearch;
  });

  const handleBookAppointment = () => {
    // Here you would typically send the appointment data to your backend
    console.log("Booking appointment:", {
      doctor: selectedDoctor,
      date: selectedDate,
      slot: selectedSlot,
      reason: appointmentReason,
      notes,
    });

    setBookingSuccess(true);
    setShowBookingForm(false);

    // Reset form
    setTimeout(() => {
      setSelectedDoctor(null);
      setSelectedDate("");
      setSelectedSlot("");
      setAppointmentReason("");
      setNotes("");
      setBookingSuccess(false);
    }, 3000);
  };

  const handleSelectDoctor = (doctor: Doctor) => {
    setSelectedDoctor(doctor);
    setShowBookingForm(true);
  };

  // Generate available dates (next 7 days)
  const getAvailableDates = () => {
    const dates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      dates.push({
        value: date.toISOString().split("T")[0],
        label:
          i === 0 ? "Today" : i === 1 ? "Tomorrow" : date.toLocaleDateString(),
      });
    }
    return dates;
  };

  if (bookingSuccess) {
    return (
      <div className="space-y-6">
        <div className="max-w-md mx-auto">
          <Card className="border-green-200 bg-green-50">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-green-800 mb-2">
                Appointment Booked Successfully!
              </h2>
              <p className="text-green-600 mb-4">
                Your appointment with {selectedDoctor?.name} has been scheduled
                for {selectedDate} at {selectedSlot}.
              </p>
              <div className="space-y-2 text-sm text-green-600">
                <p>📧 Confirmation email sent</p>
                <p>📱 SMS reminder will be sent</p>
                <p>🏥 Please arrive 15 minutes early</p>
              </div>
              <Button className="mt-6" onClick={() => setBookingSuccess(false)}>
                Book Another Appointment
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Book Appointment</h1>
        <p className="text-gray-600 mt-1">
          Find and book appointments with our expert doctors.
        </p>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search doctors by name or specialization..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={selectedDepartment}
              onValueChange={setSelectedDepartment}
            >
              <SelectTrigger className="w-full lg:w-64">
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((dept) => (
                  <SelectItem key={dept} value={dept}>
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Doctors List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredDoctors.map((doctor) => (
          <Card key={doctor.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start space-x-4">
                <Avatar className="w-16 h-16">
                  <AvatarImage
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${doctor.name}`}
                  />
                  <AvatarFallback>
                    {doctor.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-lg text-gray-900">
                        {doctor.name}
                      </h3>
                      <p className="text-blue-600 font-medium">
                        {doctor.specialization}
                      </p>
                      <p className="text-gray-600 text-sm">
                        {doctor.department} • {doctor.experience} years exp.
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="font-medium">{doctor.rating}</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        ${doctor.consultationFee}
                      </p>
                    </div>
                  </div>

                  <p className="text-gray-600 text-sm mt-2 line-clamp-2">
                    {doctor.bio}
                  </p>

                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>Next: {doctor.nextAvailable}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>{doctor.availableSlots.length} slots</span>
                      </div>
                    </div>
                    <Button
                      onClick={() => handleSelectDoctor(doctor)}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Book Now
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredDoctors.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Stethoscope className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No doctors found
            </h3>
            <p className="text-gray-600">
              Try adjusting your search criteria or browse all departments.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Booking Form Modal */}
      <Dialog open={showBookingForm} onOpenChange={setShowBookingForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              Book Appointment with {selectedDoctor?.name}
            </DialogTitle>
          </DialogHeader>

          {selectedDoctor && (
            <div className="space-y-6">
              {/* Doctor Info */}
              <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                <Avatar className="w-12 h-12">
                  <AvatarImage
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${selectedDoctor.name}`}
                  />
                  <AvatarFallback>
                    {selectedDoctor.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h4 className="font-semibold">{selectedDoctor.name}</h4>
                  <p className="text-blue-600">
                    {selectedDoctor.specialization}
                  </p>
                  <p className="text-sm text-gray-600">
                    Consultation Fee: ${selectedDoctor.consultationFee}
                  </p>
                </div>
              </div>

              {/* Booking Form */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">Select Date</Label>
                  <Select value={selectedDate} onValueChange={setSelectedDate}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose date" />
                    </SelectTrigger>
                    <SelectContent>
                      {getAvailableDates().map((date) => (
                        <SelectItem key={date.value} value={date.value}>
                          {date.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="time">Select Time</Label>
                  <Select value={selectedSlot} onValueChange={setSelectedSlot}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose time" />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedDoctor.availableSlots.map((slot) => (
                        <SelectItem key={slot} value={slot}>
                          {slot}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="reason">Reason for Visit</Label>
                <Select
                  value={appointmentReason}
                  onValueChange={setAppointmentReason}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select reason" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="consultation">
                      General Consultation
                    </SelectItem>
                    <SelectItem value="followup">Follow-up</SelectItem>
                    <SelectItem value="checkup">Regular Checkup</SelectItem>
                    <SelectItem value="emergency">Emergency</SelectItem>
                    <SelectItem value="second-opinion">
                      Second Opinion
                    </SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="notes">Additional Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Describe your symptoms or any specific concerns..."
                  rows={3}
                />
              </div>

              {/* Summary */}
              {selectedDate && selectedSlot && appointmentReason && (
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-blue-800 mb-2">
                    Appointment Summary
                  </h4>
                  <div className="space-y-1 text-sm text-blue-700">
                    <p>
                      <strong>Doctor:</strong> {selectedDoctor.name}
                    </p>
                    <p>
                      <strong>Date:</strong>{" "}
                      {
                        getAvailableDates().find(
                          (d) => d.value === selectedDate,
                        )?.label
                      }
                    </p>
                    <p>
                      <strong>Time:</strong> {selectedSlot}
                    </p>
                    <p>
                      <strong>Reason:</strong> {appointmentReason}
                    </p>
                    <p>
                      <strong>Fee:</strong> ${selectedDoctor.consultationFee}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setShowBookingForm(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleBookAppointment}
                  disabled={
                    !selectedDate || !selectedSlot || !appointmentReason
                  }
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  Confirm Booking
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
