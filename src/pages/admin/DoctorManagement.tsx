import React, { useState, useEffect } from "react";
import {
  Stethoscope,
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  UserCheck,
  UserX,
  Mail,
  Phone,
  Award,
  Clock,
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { createUserWithEmailAndPassword } from "firebase/auth";
import { db, auth } from "@/lib/firebase";
import { Doctor } from "@/types";

interface DoctorWithStats extends Doctor {
  appointmentsCount?: number;
  patientsCount?: number;
  rating?: number;
}

const departments = [
  "Cardiology",
  "Neurology",
  "Orthopedics",
  "Pediatrics",
  "Dermatology",
  "General Medicine",
  "Surgery",
  "Radiology",
  "Pathology",
  "Emergency Medicine",
];

export const DoctorManagement: React.FC = () => {
  const [doctors, setDoctors] = useState<DoctorWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isAddDoctorOpen, setIsAddDoctorOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<DoctorWithStats | null>(
    null,
  );

  const [newDoctor, setNewDoctor] = useState({
    email: "",
    password: "",
    displayName: "",
    specialization: "",
    department: "",
    licenseNumber: "",
    experience: "",
    phoneNumber: "",
    qualifications: "",
    bio: "",
    consultationFee: "",
  });

  // Fetch doctors from Firebase
  const fetchDoctors = async () => {
    try {
      setLoading(true);
      const doctorsQuery = query(
        collection(db, "users"),
        where("role", "==", "doctor"),
      );
      const doctorsSnapshot = await getDocs(doctorsQuery);

      const doctorsList = doctorsSnapshot.docs.map((doc) => ({
        ...doc.data(),
        uid: doc.id,
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
        // Mock additional stats - in real app, you'd calculate these
        appointmentsCount: Math.floor(Math.random() * 150) + 50,
        patientsCount: Math.floor(Math.random() * 200) + 100,
        rating: (Math.random() * 2 + 3).toFixed(1), // Rating between 3-5
      })) as DoctorWithStats[];

      setDoctors(doctorsList);
    } catch (error) {
      console.error("Error fetching doctors:", error);
      setDoctors([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const filteredDoctors = doctors.filter((doctor) => {
    const matchesSearch =
      doctor.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor.specialization?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment =
      departmentFilter === "all" || doctor.department === departmentFilter;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && doctor.isAvailable) ||
      (statusFilter === "inactive" && !doctor.isAvailable);

    return matchesSearch && matchesDepartment && matchesStatus;
  });

  const handleAddDoctor = async () => {
    try {
      // Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        newDoctor.email,
        newDoctor.password,
      );

      // Add doctor to Firestore
      const doctorData = {
        uid: userCredential.user.uid,
        email: newDoctor.email,
        displayName: newDoctor.displayName,
        role: "doctor",
        specialization: newDoctor.specialization,
        department: newDoctor.department,
        licenseNumber: newDoctor.licenseNumber,
        experience: parseInt(newDoctor.experience),
        phoneNumber: newDoctor.phoneNumber,
        isAvailable: true,
        qualifications: newDoctor.qualifications
          .split(",")
          .map((q) => q.trim()),
        bio: newDoctor.bio,
        consultationFee: parseFloat(newDoctor.consultationFee),
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await addDoc(collection(db, "users"), doctorData);

      // Reset form and refresh list
      setNewDoctor({
        email: "",
        password: "",
        displayName: "",
        specialization: "",
        department: "",
        licenseNumber: "",
        experience: "",
        phoneNumber: "",
        qualifications: "",
        bio: "",
        consultationFee: "",
      });
      setIsAddDoctorOpen(false);
      fetchDoctors();
    } catch (error) {
      console.error("Error adding doctor:", error);
      alert("Error adding doctor: " + (error as Error).message);
    }
  };

  const handleToggleDoctorStatus = async (
    doctorId: string,
    currentStatus: boolean,
  ) => {
    try {
      await updateDoc(doc(db, "users", doctorId), {
        isAvailable: !currentStatus,
        updatedAt: new Date(),
      });
      fetchDoctors();
    } catch (error) {
      console.error("Error updating doctor status:", error);
    }
  };

  const handleDeleteDoctor = async (doctorId: string) => {
    if (window.confirm("Are you sure you want to delete this doctor?")) {
      try {
        await deleteDoc(doc(db, "users", doctorId));
        fetchDoctors();
      } catch (error) {
        console.error("Error deleting doctor:", error);
      }
    }
  };

  const doctorStats = {
    total: doctors.length,
    active: doctors.filter((d) => d.isAvailable).length,
    departments: [...new Set(doctors.map((d) => d.department))].length,
    avgRating:
      doctors.reduce((sum, d) => sum + parseFloat(d.rating || "0"), 0) /
        doctors.length || 0,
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
            Doctor Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage doctor profiles, specializations, and availability.
          </p>
        </div>
        <Dialog open={isAddDoctorOpen} onOpenChange={setIsAddDoctorOpen}>
          <DialogTrigger asChild>
            <Button className="mt-4 lg:mt-0 bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Doctor
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-screen overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Doctor</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newDoctor.email}
                    onChange={(e) =>
                      setNewDoctor({ ...newDoctor, email: e.target.value })
                    }
                    placeholder="doctor@hospital.com"
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={newDoctor.password}
                    onChange={(e) =>
                      setNewDoctor({ ...newDoctor, password: e.target.value })
                    }
                    placeholder="Secure password"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="displayName">Full Name</Label>
                  <Input
                    id="displayName"
                    value={newDoctor.displayName}
                    onChange={(e) =>
                      setNewDoctor({
                        ...newDoctor,
                        displayName: e.target.value,
                      })
                    }
                    placeholder="Dr. John Smith"
                  />
                </div>
                <div>
                  <Label htmlFor="phoneNumber">Phone Number</Label>
                  <Input
                    id="phoneNumber"
                    value={newDoctor.phoneNumber}
                    onChange={(e) =>
                      setNewDoctor({
                        ...newDoctor,
                        phoneNumber: e.target.value,
                      })
                    }
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="department">Department</Label>
                  <Select
                    value={newDoctor.department}
                    onValueChange={(value) =>
                      setNewDoctor({ ...newDoctor, department: value })
                    }
                  >
                    <SelectTrigger>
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
                <div>
                  <Label htmlFor="specialization">Specialization</Label>
                  <Input
                    id="specialization"
                    value={newDoctor.specialization}
                    onChange={(e) =>
                      setNewDoctor({
                        ...newDoctor,
                        specialization: e.target.value,
                      })
                    }
                    placeholder="Cardiologist"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="licenseNumber">License Number</Label>
                  <Input
                    id="licenseNumber"
                    value={newDoctor.licenseNumber}
                    onChange={(e) =>
                      setNewDoctor({
                        ...newDoctor,
                        licenseNumber: e.target.value,
                      })
                    }
                    placeholder="MD123456"
                  />
                </div>
                <div>
                  <Label htmlFor="experience">Years of Experience</Label>
                  <Input
                    id="experience"
                    type="number"
                    value={newDoctor.experience}
                    onChange={(e) =>
                      setNewDoctor({ ...newDoctor, experience: e.target.value })
                    }
                    placeholder="10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="consultationFee">Consultation Fee ($)</Label>
                  <Input
                    id="consultationFee"
                    type="number"
                    value={newDoctor.consultationFee}
                    onChange={(e) =>
                      setNewDoctor({
                        ...newDoctor,
                        consultationFee: e.target.value,
                      })
                    }
                    placeholder="150"
                  />
                </div>
                <div>
                  <Label htmlFor="qualifications">
                    Qualifications (comma separated)
                  </Label>
                  <Input
                    id="qualifications"
                    value={newDoctor.qualifications}
                    onChange={(e) =>
                      setNewDoctor({
                        ...newDoctor,
                        qualifications: e.target.value,
                      })
                    }
                    placeholder="MD, FACC, FSCAI"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="bio">Bio</Label>
                <Input
                  id="bio"
                  value={newDoctor.bio}
                  onChange={(e) =>
                    setNewDoctor({ ...newDoctor, bio: e.target.value })
                  }
                  placeholder="Brief professional biography"
                />
              </div>

              <Button onClick={handleAddDoctor} className="w-full">
                Add Doctor
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Doctors
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {doctorStats.total}
                </p>
              </div>
              <Stethoscope className="w-8 h-8 text-blue-500" />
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
                <p className="text-3xl font-bold text-green-600">
                  {doctorStats.active}
                </p>
              </div>
              <UserCheck className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Departments</p>
                <p className="text-3xl font-bold text-purple-600">
                  {doctorStats.departments}
                </p>
              </div>
              <Award className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Rating</p>
                <p className="text-3xl font-bold text-orange-600">
                  {doctorStats.avgRating.toFixed(1)}
                </p>
              </div>
              <Award className="w-8 h-8 text-orange-500" />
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
                placeholder="Search doctors by name, email, or specialization..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={departmentFilter}
              onValueChange={setDepartmentFilter}
            >
              <SelectTrigger className="w-full lg:w-48">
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
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full lg:w-40">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Doctors Table */}
      <Card>
        <CardHeader>
          <CardTitle>Doctors ({filteredDoctors.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Doctor
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Department
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Experience
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Patients
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Rating
                  </th>
                  <th className="text-right py-3 px-4 font-medium text-gray-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredDoctors.map((doctor) => (
                  <tr key={doctor.uid} className="border-b border-gray-100">
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage
                            src={`https://api.dicebear.com/7.x/initials/svg?seed=${doctor.displayName}`}
                          />
                          <AvatarFallback>
                            {doctor.displayName
                              ?.split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-gray-900">
                            {doctor.displayName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {doctor.email}
                          </div>
                          <div className="text-sm text-blue-600">
                            {doctor.specialization}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant="outline">{doctor.department}</Badge>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {doctor.experience} years
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {doctor.patientsCount}
                    </td>
                    <td className="py-4 px-4">
                      <Badge
                        variant={doctor.isAvailable ? "default" : "secondary"}
                        className={
                          doctor.isAvailable
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }
                      >
                        {doctor.isAvailable ? "Active" : "Inactive"}
                      </Badge>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      ⭐ {doctor.rating}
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
                            Edit Doctor
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Mail className="w-4 h-4 mr-2" />
                            Send Email
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Phone className="w-4 h-4 mr-2" />
                            Call Doctor
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              handleToggleDoctorStatus(
                                doctor.uid,
                                doctor.isAvailable,
                              )
                            }
                          >
                            {doctor.isAvailable ? (
                              <>
                                <UserX className="w-4 h-4 mr-2" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-4 h-4 mr-2" />
                                Activate
                              </>
                            )}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() => handleDeleteDoctor(doctor.uid)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete Doctor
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
