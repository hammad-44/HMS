import React, { useState, useEffect } from "react";
import {
  Pill,
  Download,
  Calendar,
  Clock,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Search,
  Filter,
  Eye,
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
import { useAuth } from "@/contexts/AuthContext";
import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  updateDoc,
  doc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Prescription } from "@/types";

interface PrescriptionWithDetails extends Prescription {
  id: string;
  doctorName: string;
  prescribedDate: Date;
  status: "active" | "completed" | "refill_needed" | "discontinued";
  refillsRemaining: number;
  totalRefills: number;
  notes?: string;
}

export const PrescriptionManagement: React.FC = () => {
  const { currentUser } = useAuth();
  const [prescriptions, setPrescriptions] = useState<PrescriptionWithDetails[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedPrescription, setSelectedPrescription] =
    useState<PrescriptionWithDetails | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  // Mock data for demonstration
  const mockPrescriptions: PrescriptionWithDetails[] = [
    {
      id: "1",
      medicationName: "Lisinopril",
      dosage: "10mg",
      frequency: "Once daily",
      duration: "30 days",
      instructions: "Take with or without food, preferably in the morning",
      doctorName: "Dr. Michael Chen",
      prescribedDate: new Date("2024-01-15"),
      status: "active",
      refillsRemaining: 3,
      totalRefills: 5,
      notes: "Monitor blood pressure regularly",
    },
    {
      id: "2",
      medicationName: "Metformin",
      dosage: "500mg",
      frequency: "Twice daily",
      duration: "90 days",
      instructions: "Take with meals to reduce stomach upset",
      doctorName: "Dr. Emily Davis",
      prescribedDate: new Date("2024-01-10"),
      status: "active",
      refillsRemaining: 2,
      totalRefills: 3,
      notes: "Check blood sugar levels daily",
    },
    {
      id: "3",
      medicationName: "Ibuprofen",
      dosage: "400mg",
      frequency: "As needed",
      duration: "PRN",
      instructions: "Take with food, maximum 3 times daily",
      doctorName: "Dr. Anna Rodriguez",
      prescribedDate: new Date("2024-01-05"),
      status: "completed",
      refillsRemaining: 0,
      totalRefills: 1,
      notes: "For pain management only",
    },
    {
      id: "4",
      medicationName: "Atorvastatin",
      dosage: "20mg",
      frequency: "Once daily",
      duration: "30 days",
      instructions: "Take in the evening",
      doctorName: "Dr. Michael Chen",
      prescribedDate: new Date("2023-12-20"),
      status: "refill_needed",
      refillsRemaining: 0,
      totalRefills: 6,
      notes: "Monitor liver function",
    },
    {
      id: "5",
      medicationName: "Aspirin",
      dosage: "81mg",
      frequency: "Once daily",
      duration: "Ongoing",
      instructions: "Take with breakfast",
      doctorName: "Dr. Michael Chen",
      prescribedDate: new Date("2023-11-15"),
      status: "discontinued",
      refillsRemaining: 0,
      totalRefills: 0,
      notes: "Discontinued due to stomach irritation",
    },
  ];

  useEffect(() => {
    const fetchPrescriptions = async () => {
      setLoading(true);
      // In a real app, fetch from Firebase
      setTimeout(() => {
        setPrescriptions(mockPrescriptions);
        setLoading(false);
      }, 1000);
    };

    fetchPrescriptions();
  }, [currentUser]);

  const filteredPrescriptions = prescriptions.filter((prescription) => {
    const matchesSearch =
      prescription.medicationName
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      prescription.doctorName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || prescription.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Active
          </Badge>
        );
      case "completed":
        return (
          <Badge className="bg-blue-100 text-blue-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Completed
          </Badge>
        );
      case "refill_needed":
        return (
          <Badge className="bg-orange-100 text-orange-800">
            <RefreshCw className="w-3 h-3 mr-1" />
            Refill Needed
          </Badge>
        );
      case "discontinued":
        return (
          <Badge className="bg-red-100 text-red-800">
            <AlertTriangle className="w-3 h-3 mr-1" />
            Discontinued
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const handleRequestRefill = async (prescriptionId: string) => {
    // In a real app, create a refill request
    alert("Refill request sent to your doctor");
  };

  const handleDownloadPrescription = (
    prescription: PrescriptionWithDetails,
  ) => {
    // In a real app, generate and download PDF
    const content = `
PRESCRIPTION
-----------
Patient: ${currentUser?.displayName}
Doctor: ${prescription.doctorName}
Date: ${prescription.prescribedDate.toLocaleDateString()}

Medication: ${prescription.medicationName}
Dosage: ${prescription.dosage}
Frequency: ${prescription.frequency}
Duration: ${prescription.duration}
Instructions: ${prescription.instructions}

Refills: ${prescription.refillsRemaining}/${prescription.totalRefills}
Status: ${prescription.status}
Notes: ${prescription.notes || "None"}
`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `prescription-${prescription.medicationName}-${prescription.prescribedDate.toISOString().split("T")[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const prescriptionStats = {
    total: prescriptions.length,
    active: prescriptions.filter((p) => p.status === "active").length,
    refillNeeded: prescriptions.filter((p) => p.status === "refill_needed")
      .length,
    completed: prescriptions.filter((p) => p.status === "completed").length,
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
          <h1 className="text-3xl font-bold text-gray-900">My Prescriptions</h1>
          <p className="text-gray-600 mt-1">
            Manage your medications, refills, and prescription history.
          </p>
        </div>
        <div className="flex items-center space-x-3 mt-4 lg:mt-0">
          <Button variant="outline">
            <Calendar className="w-4 h-4 mr-2" />
            Set Reminders
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Download className="w-4 h-4 mr-2" />
            Download All
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Prescriptions
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {prescriptionStats.total}
                </p>
              </div>
              <Pill className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Active Medications
                </p>
                <p className="text-3xl font-bold text-green-600">
                  {prescriptionStats.active}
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
                  Refills Needed
                </p>
                <p className="text-3xl font-bold text-orange-600">
                  {prescriptionStats.refillNeeded}
                </p>
              </div>
              <RefreshCw className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Completed</p>
                <p className="text-3xl font-bold text-blue-600">
                  {prescriptionStats.completed}
                </p>
              </div>
              <Clock className="w-8 h-8 text-blue-500" />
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
                placeholder="Search medications or doctors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="refill_needed">Refill Needed</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="discontinued">Discontinued</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Prescriptions List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredPrescriptions.map((prescription) => (
          <Card
            key={prescription.id}
            className="hover:shadow-lg transition-shadow"
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">
                    {prescription.medicationName}
                  </CardTitle>
                  <p className="text-sm text-gray-600">
                    Prescribed by {prescription.doctorName}
                  </p>
                </div>
                {getStatusBadge(prescription.status)}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Dosage:</span>
                  <p>{prescription.dosage}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Frequency:</span>
                  <p>{prescription.frequency}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Duration:</span>
                  <p>{prescription.duration}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Refills:</span>
                  <p>
                    {prescription.refillsRemaining}/{prescription.totalRefills}
                  </p>
                </div>
              </div>

              <div className="bg-gray-50 p-3 rounded-lg">
                <span className="font-medium text-gray-700">Instructions:</span>
                <p className="text-sm mt-1">{prescription.instructions}</p>
              </div>

              {prescription.notes && (
                <div className="bg-blue-50 p-3 rounded-lg">
                  <span className="font-medium text-blue-700">Notes:</span>
                  <p className="text-sm mt-1 text-blue-600">
                    {prescription.notes}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between pt-3 border-t">
                <span className="text-sm text-gray-500">
                  Prescribed: {prescription.prescribedDate.toLocaleDateString()}
                </span>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setSelectedPrescription(prescription);
                      setIsViewModalOpen(true);
                    }}
                  >
                    <Eye className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDownloadPrescription(prescription)}
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                  {prescription.status === "refill_needed" && (
                    <Button
                      size="sm"
                      onClick={() => handleRequestRefill(prescription.id)}
                      className="bg-orange-600 hover:bg-orange-700"
                    >
                      <RefreshCw className="w-4 h-4 mr-1" />
                      Refill
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredPrescriptions.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Pill className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No prescriptions found
            </h3>
            <p className="text-gray-600">
              {searchTerm || statusFilter !== "all"
                ? "Try adjusting your search criteria."
                : "Your prescriptions will appear here when doctors prescribe medications."}
            </p>
          </CardContent>
        </Card>
      )}

      {/* View Prescription Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Prescription Details</DialogTitle>
          </DialogHeader>
          {selectedPrescription && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="font-medium text-gray-700">Medication:</span>
                  <p className="text-lg">
                    {selectedPrescription.medicationName}
                  </p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Status:</span>
                  <div className="mt-1">
                    {getStatusBadge(selectedPrescription.status)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="font-medium text-gray-700">
                    Prescribed by:
                  </span>
                  <p>{selectedPrescription.doctorName}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Date:</span>
                  <p>
                    {selectedPrescription.prescribedDate.toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <span className="font-medium text-gray-700">Dosage:</span>
                  <p>{selectedPrescription.dosage}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Frequency:</span>
                  <p>{selectedPrescription.frequency}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Duration:</span>
                  <p>{selectedPrescription.duration}</p>
                </div>
              </div>

              <div>
                <span className="font-medium text-gray-700">Instructions:</span>
                <div className="bg-gray-50 p-3 rounded-lg mt-2">
                  <p>{selectedPrescription.instructions}</p>
                </div>
              </div>

              {selectedPrescription.notes && (
                <div>
                  <span className="font-medium text-gray-700">Notes:</span>
                  <div className="bg-blue-50 p-3 rounded-lg mt-2">
                    <p className="text-blue-600">
                      {selectedPrescription.notes}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t">
                <div>
                  <span className="font-medium text-gray-700">Refills:</span>
                  <p className="text-lg">
                    {selectedPrescription.refillsRemaining} of{" "}
                    {selectedPrescription.totalRefills} remaining
                  </p>
                </div>
                <div className="flex space-x-3">
                  <Button
                    variant="outline"
                    onClick={() =>
                      handleDownloadPrescription(selectedPrescription)
                    }
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                  {selectedPrescription.status === "refill_needed" && (
                    <Button
                      onClick={() =>
                        handleRequestRefill(selectedPrescription.id)
                      }
                      className="bg-orange-600 hover:bg-orange-700"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Request Refill
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
