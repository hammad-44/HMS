import React, { useState, useEffect } from "react";
import {
  Building2,
  Plus,
  Search,
  Users,
  Stethoscope,
  Edit,
  Trash2,
  MoreHorizontal,
  TrendingUp,
  Activity,
  DollarSign,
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Department } from "@/types";

interface DepartmentWithStats extends Department {
  patientsCount?: number;
  revenue?: number;
  monthlyGrowth?: number;
}

export const DepartmentManagement: React.FC = () => {
  const [departments, setDepartments] = useState<DepartmentWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDepartmentOpen, setIsAddDepartmentOpen] = useState(false);

  const [newDepartment, setNewDepartment] = useState({
    name: "",
    description: "",
    head: "",
  });

  // Fetch departments from Firebase
  const fetchDepartments = async () => {
    try {
      setLoading(true);
      const departmentsSnapshot = await getDocs(collection(db, "departments"));

      const departmentsList = departmentsSnapshot.docs.map((doc) => ({
        ...doc.data(),
        id: doc.id,
        // Mock stats - in real app, calculate from appointments/doctors
        patientsCount: Math.floor(Math.random() * 500) + 100,
        revenue: Math.floor(Math.random() * 100000) + 50000,
        monthlyGrowth: Math.random() * 20 - 5, // -5% to +15%
      })) as DepartmentWithStats[];

      setDepartments(departmentsList);
    } catch (error) {
      console.error("Error fetching departments:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  const filteredDepartments = departments.filter(
    (dept) =>
      dept.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dept.description.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleAddDepartment = async () => {
    try {
      const departmentData = {
        name: newDepartment.name,
        description: newDepartment.description,
        head: newDepartment.head,
        doctorsCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await addDoc(collection(db, "departments"), departmentData);

      setNewDepartment({
        name: "",
        description: "",
        head: "",
      });
      setIsAddDepartmentOpen(false);
      fetchDepartments();
    } catch (error) {
      console.error("Error adding department:", error);
    }
  };

  const handleDeleteDepartment = async (departmentId: string) => {
    if (window.confirm("Are you sure you want to delete this department?")) {
      try {
        await deleteDoc(doc(db, "departments", departmentId));
        fetchDepartments();
      } catch (error) {
        console.error("Error deleting department:", error);
      }
    }
  };

  const departmentStats = {
    total: departments.length,
    totalDoctors: departments.reduce((sum, d) => sum + d.doctorsCount, 0),
    totalPatients: departments.reduce(
      (sum, d) => sum + (d.patientsCount || 0),
      0,
    ),
    totalRevenue: departments.reduce((sum, d) => sum + (d.revenue || 0), 0),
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
            Department Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage hospital departments, staff allocation, and performance
            tracking.
          </p>
        </div>
        <Dialog
          open={isAddDepartmentOpen}
          onOpenChange={setIsAddDepartmentOpen}
        >
          <DialogTrigger asChild>
            <Button className="mt-4 lg:mt-0 bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Department
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Department</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Department Name</Label>
                <Input
                  id="name"
                  value={newDepartment.name}
                  onChange={(e) =>
                    setNewDepartment({ ...newDepartment, name: e.target.value })
                  }
                  placeholder="Cardiology"
                />
              </div>
              <div>
                <Label htmlFor="head">Department Head</Label>
                <Input
                  id="head"
                  value={newDepartment.head}
                  onChange={(e) =>
                    setNewDepartment({ ...newDepartment, head: e.target.value })
                  }
                  placeholder="Dr. John Smith"
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newDepartment.description}
                  onChange={(e) =>
                    setNewDepartment({
                      ...newDepartment,
                      description: e.target.value,
                    })
                  }
                  placeholder="Department description and services offered"
                  rows={3}
                />
              </div>
              <Button onClick={handleAddDepartment} className="w-full">
                Add Department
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
                  Total Departments
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {departmentStats.total}
                </p>
              </div>
              <Building2 className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Doctors
                </p>
                <p className="text-3xl font-bold text-green-600">
                  {departmentStats.totalDoctors}
                </p>
              </div>
              <Stethoscope className="w-8 h-8 text-green-500" />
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
                <p className="text-3xl font-bold text-purple-600">
                  {departmentStats.totalPatients}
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
                  Total Revenue
                </p>
                <p className="text-3xl font-bold text-orange-600">
                  ${(departmentStats.totalRevenue / 1000).toFixed(0)}K
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search departments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Departments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDepartments.map((department) => (
          <Card
            key={department.id}
            className="hover:shadow-lg transition-shadow"
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-lg font-semibold">
                {department.name}
              </CardTitle>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Department
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Users className="w-4 h-4 mr-2" />
                    View Staff
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Activity className="w-4 h-4 mr-2" />
                    View Reports
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-red-600"
                    onClick={() => handleDeleteDepartment(department.id)}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-600">{department.description}</p>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Department Head</span>
                <Badge variant="outline">{department.head}</Badge>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">
                    {department.doctorsCount}
                  </p>
                  <p className="text-xs text-gray-600">Doctors</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {department.patientsCount}
                  </p>
                  <p className="text-xs text-gray-600">Patients</p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Monthly Revenue</span>
                  <div className="flex items-center space-x-1">
                    <span className="text-lg font-bold">
                      ${(department.revenue! / 1000).toFixed(0)}K
                    </span>
                    {department.monthlyGrowth! > 0 ? (
                      <TrendingUp className="w-4 h-4 text-green-500" />
                    ) : (
                      <TrendingUp className="w-4 h-4 text-red-500 transform rotate-180" />
                    )}
                  </div>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-gray-500">vs last month</span>
                  <span
                    className={`text-xs font-medium ${
                      department.monthlyGrowth! > 0
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {department.monthlyGrowth! > 0 ? "+" : ""}
                    {department.monthlyGrowth!.toFixed(1)}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredDepartments.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Building2 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No departments found
            </h3>
            <p className="text-gray-600">
              {searchTerm
                ? "Try adjusting your search criteria."
                : "Start by adding your first department."}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};
