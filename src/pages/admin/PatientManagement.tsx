import React, { useState, useEffect } from "react";
import {
  Users,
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
  Heart,
  Calendar,
  FileText,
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
import { Patient } from "@/types";

interface PatientWithStats extends Patient {
  appointmentsCount?: number;
  lastVisit?: Date;
  totalSpent?: number;
}

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export const PatientManagement: React.FC = () => {
  const [patients, setPatients] = useState<PatientWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [bloodGroupFilter, setBloodGroupFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isAddPatientOpen, setIsAddPatientOpen] = useState(false);

  const [newPatient, setNewPatient] = useState({
    email: "",
    password: "",
    displayName: "",
    dateOfBirth: "",
    phoneNumber: "",
    address: "",
    bloodGroup: "",
    allergies: "",
    medicalHistory: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    emergencyContactRelation: "",
  });

  // Fetch patients from Firebase
  const fetchPatients = async () => {
    try {
      setLoading(true);
      const patientsQuery = query(
        collection(db, "users"),
        where("role", "==", "patient"),
      );
      const patientsSnapshot = await getDocs(patientsQuery);

      const patientsList = patientsSnapshot.docs.map((doc) => ({
        ...doc.data(),
        uid: doc.id,
        createdAt: doc.data().createdAt?.toDate() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate() || new Date(),
        dateOfBirth: doc.data().dateOfBirth?.toDate() || new Date(),
        // Mock additional stats - in real app, you'd calculate these
        appointmentsCount: Math.floor(Math.random() * 20) + 1,
        lastVisit: new Date(
          Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000,
        ),
        totalSpent: Math.floor(Math.random() * 5000) + 500,
      })) as PatientWithStats[];

      setPatients(patientsList);
    } catch (error) {
      console.error("Error fetching patients:", error);
      setPatients([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const filteredPatients = patients.filter((patient) => {
    const matchesSearch =
      patient.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.phoneNumber?.includes(searchTerm);
    const matchesBloodGroup =
      bloodGroupFilter === "all" || patient.bloodGroup === bloodGroupFilter;
    const matchesStatus = statusFilter === "all"; // For now, all patients are considered active

    return matchesSearch && matchesBloodGroup && matchesStatus;
  });

  const handleAddPatient = async () => {
    try {
      // Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        newPatient.email,
        newPatient.password,
      );

      // Add patient to Firestore
      const patientData = {
        uid: userCredential.user.uid,
        email: newPatient.email,
        displayName: newPatient.displayName,
        role: "patient",
        dateOfBirth: new Date(newPatient.dateOfBirth),
        phoneNumber: newPatient.phoneNumber,
        address: newPatient.address,
        bloodGroup: newPatient.bloodGroup,
        allergies: newPatient.allergies
          ? newPatient.allergies.split(",").map((a) => a.trim())
          : [],
        medicalHistory: newPatient.medicalHistory
          ? newPatient.medicalHistory.split(",").map((h) => h.trim())
          : [],
        emergencyContact: {
          name: newPatient.emergencyContactName,
          phoneNumber: newPatient.emergencyContactPhone,
          relationship: newPatient.emergencyContactRelation,
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await addDoc(collection(db, "users"), patientData);

      // Reset form and refresh list
      setNewPatient({
        email: "",
        password: "",
        displayName: "",
        dateOfBirth: "",
        phoneNumber: "",
        address: "",
        bloodGroup: "",
        allergies: "",
        medicalHistory: "",
        emergencyContactName: "",
        emergencyContactPhone: "",
        emergencyContactRelation: "",
      });
      setIsAddPatientOpen(false);
      fetchPatients();
    } catch (error) {
      console.error("Error adding patient:", error);
      alert("Error adding patient: " + (error as Error).message);
    }
  };

  const handleDeletePatient = async (patientId: string) => {
    if (window.confirm("Are you sure you want to delete this patient?")) {
      try {
        await deleteDoc(doc(db, "users", patientId));
        fetchPatients();
      } catch (error) {
        console.error("Error deleting patient:", error);
      }
    }
  };

  const calculateAge = (dateOfBirth: Date) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  };

  const patientStats = {
    total: patients.length,
    newThisMonth: patients.filter((p) => {
      const now = new Date();
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      return p.createdAt >= monthStart;
    }).length,
    avgAge:
      patients.reduce((sum, p) => sum + calculateAge(p.dateOfBirth), 0) /
        patients.length || 0,
    totalRevenue: patients.reduce((sum, p) => sum + (p.totalSpent || 0), 0),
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
            Patient Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage patient records, medical history, and appointments.
          </p>
        </div>
        <Dialog open={isAddPatientOpen} onOpenChange={setIsAddPatientOpen}>
          <DialogTrigger asChild>
            <Button className="mt-4 lg:mt-0 bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Patient
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-screen overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Patient</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={newPatient.email}
                    onChange={(e) =>
                      setNewPatient({ ...newPatient, email: e.target.value })
                    }
                    placeholder="patient@email.com"
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={newPatient.password}
                    onChange={(e) =>
                      setNewPatient({ ...newPatient, password: e.target.value })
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
                    value={newPatient.displayName}
                    onChange={(e) =>
                      setNewPatient({
                        ...newPatient,
                        displayName: e.target.value,
                      })
                    }
                    placeholder="John Smith"
                  />
                </div>
                <div>
                  <Label htmlFor="dateOfBirth">Date of Birth</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={newPatient.dateOfBirth}
                    onChange={(e) =>
                      setNewPatient({
                        ...newPatient,
                        dateOfBirth: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phoneNumber">Phone Number</Label>
                  <Input
                    id="phoneNumber"
                    value={newPatient.phoneNumber}
                    onChange={(e) =>
                      setNewPatient({
                        ...newPatient,
                        phoneNumber: e.target.value,
                      })
                    }
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                <div>
                  <Label htmlFor="bloodGroup">Blood Group</Label>
                  <Select
                    value={newPatient.bloodGroup}
                    onValueChange={(value) =>
                      setNewPatient({ ...newPatient, bloodGroup: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select blood group" />
                    </SelectTrigger>
                    <SelectContent>
                      {bloodGroups.map((bg) => (
                        <SelectItem key={bg} value={bg}>
                          {bg}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={newPatient.address}
                  onChange={(e) =>
                    setNewPatient({ ...newPatient, address: e.target.value })
                  }
                  placeholder="123 Main St, City, State, ZIP"
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="allergies">Allergies (comma separated)</Label>
                  <Input
                    id="allergies"
                    value={newPatient.allergies}
                    onChange={(e) =>
                      setNewPatient({
                        ...newPatient,
                        allergies: e.target.value,
                      })
                    }
                    placeholder="Penicillin, Peanuts"
                  />
                </div>
                <div>
                  <Label htmlFor="medicalHistory">
                    Medical History (comma separated)
                  </Label>
                  <Input
                    id="medicalHistory"
                    value={newPatient.medicalHistory}
                    onChange={(e) =>
                      setNewPatient({
                        ...newPatient,
                        medicalHistory: e.target.value,
                      })
                    }
                    placeholder="Diabetes, Hypertension"
                  />
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="text-lg font-medium mb-3">Emergency Contact</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="emergencyContactName">Name</Label>
                    <Input
                      id="emergencyContactName"
                      value={newPatient.emergencyContactName}
                      onChange={(e) =>
                        setNewPatient({
                          ...newPatient,
                          emergencyContactName: e.target.value,
                        })
                      }
                      placeholder="Jane Smith"
                    />
                  </div>
                  <div>
                    <Label htmlFor="emergencyContactPhone">Phone</Label>
                    <Input
                      id="emergencyContactPhone"
                      value={newPatient.emergencyContactPhone}
                      onChange={(e) =>
                        setNewPatient({
                          ...newPatient,
                          emergencyContactPhone: e.target.value,
                        })
                      }
                      placeholder="+1 (555) 987-6543"
                    />
                  </div>
                  <div>
                    <Label htmlFor="emergencyContactRelation">
                      Relationship
                    </Label>
                    <Select
                      value={newPatient.emergencyContactRelation}
                      onValueChange={(value) =>
                        setNewPatient({
                          ...newPatient,
                          emergencyContactRelation: value,
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select relationship" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="spouse">Spouse</SelectItem>
                        <SelectItem value="parent">Parent</SelectItem>
                        <SelectItem value="child">Child</SelectItem>
                        <SelectItem value="sibling">Sibling</SelectItem>
                        <SelectItem value="friend">Friend</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <Button onClick={handleAddPatient} className="w-full">
                Add Patient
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
                  Total Patients
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {patientStats.total}
                </p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  New This Month
                </p>
                <p className="text-3xl font-bold text-green-600">
                  {patientStats.newThisMonth}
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
                <p className="text-sm font-medium text-gray-600">Average Age</p>
                <p className="text-3xl font-bold text-purple-600">
                  {Math.round(patientStats.avgAge)}
                </p>
              </div>
              <Heart className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Revenue
                </p>
                <p className="text-3xl font-bold text-orange-600">
                  ${(patientStats.totalRevenue / 1000).toFixed(0)}K
                </p>
              </div>
              <FileText className="w-8 h-8 text-orange-500" />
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
                placeholder="Search patients by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={bloodGroupFilter}
              onValueChange={setBloodGroupFilter}
            >
              <SelectTrigger className="w-full lg:w-40">
                <SelectValue placeholder="Blood group" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Blood Groups</SelectItem>
                {bloodGroups.map((bg) => (
                  <SelectItem key={bg} value={bg}>
                    {bg}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Patients Table */}
      <Card>
        <CardHeader>
          <CardTitle>Patients ({filteredPatients.length})</CardTitle>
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
                    Age
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Blood Group
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Phone
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Appointments
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Last Visit
                  </th>
                  <th className="text-right py-3 px-4 font-medium text-gray-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.map((patient) => (
                  <tr key={patient.uid} className="border-b border-gray-100">
                    <td className="py-4 px-4">
                      <div className="flex items-center space-x-3">
                        <Avatar className="w-10 h-10">
                          <AvatarImage
                            src={`https://api.dicebear.com/7.x/initials/svg?seed=${patient.displayName}`}
                          />
                          <AvatarFallback>
                            {patient.displayName
                              ?.split(" ")
                              .map((n) => n[0])
                              .join("")}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium text-gray-900">
                            {patient.displayName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {patient.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {calculateAge(patient.dateOfBirth)} years
                    </td>
                    <td className="py-4 px-4">
                      <Badge variant="outline">{patient.bloodGroup}</Badge>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {patient.phoneNumber}
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {patient.appointmentsCount}
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {patient.lastVisit?.toLocaleDateString()}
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
                            Edit Patient
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <FileText className="w-4 h-4 mr-2" />
                            Medical Records
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Calendar className="w-4 h-4 mr-2" />
                            View Appointments
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Mail className="w-4 h-4 mr-2" />
                            Send Email
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Phone className="w-4 h-4 mr-2" />
                            Call Patient
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() => handleDeletePatient(patient.uid)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete Patient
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
