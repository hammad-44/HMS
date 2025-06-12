import React, { useState } from "react";
import {
  FileText,
  Plus,
  Search,
  Calendar,
  User,
  Stethoscope,
  Eye,
  Download,
  Edit,
  Trash2,
  MoreHorizontal,
  Heart,
  Activity,
  Pill,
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
import { MedicalRecord, Prescription } from "@/types";

const mockMedicalRecords: MedicalRecord[] = [
  {
    id: "1",
    patientId: "p1",
    doctorId: "d1",
    appointmentId: "a1",
    diagnosis: "Hypertension Stage 1",
    symptoms: ["High blood pressure", "Headache", "Dizziness"],
    treatment: "Lifestyle modifications and ACE inhibitors",
    prescription: [
      {
        medicationName: "Lisinopril",
        dosage: "10mg",
        frequency: "Once daily",
        duration: "30 days",
        instructions: "Take with or without food",
      },
    ],
    notes:
      "Patient advised on dietary changes and regular exercise. Follow up in 4 weeks.",
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-01-15"),
  },
  {
    id: "2",
    patientId: "p2",
    doctorId: "d2",
    appointmentId: "a2",
    diagnosis: "Migraine with Aura",
    symptoms: ["Severe headache", "Visual disturbances", "Nausea"],
    treatment: "Acute treatment with triptans and preventive therapy",
    prescription: [
      {
        medicationName: "Sumatriptan",
        dosage: "50mg",
        frequency: "As needed",
        duration: "PRN",
        instructions: "Maximum 2 doses per day",
      },
      {
        medicationName: "Propranolol",
        dosage: "40mg",
        frequency: "Twice daily",
        duration: "3 months",
        instructions: "Take with food",
      },
    ],
    notes:
      "Patient educated on migraine triggers. MRI scheduled to rule out secondary causes.",
    createdAt: new Date("2024-01-12"),
    updatedAt: new Date("2024-01-12"),
  },
  {
    id: "3",
    patientId: "p3",
    doctorId: "d3",
    appointmentId: "a3",
    diagnosis: "Osteoarthritis - Right Knee",
    symptoms: ["Joint pain", "Stiffness", "Reduced mobility"],
    treatment: "Conservative management with physiotherapy and NSAIDs",
    prescription: [
      {
        medicationName: "Ibuprofen",
        dosage: "400mg",
        frequency: "Three times daily",
        duration: "2 weeks",
        instructions: "Take after meals",
      },
    ],
    notes:
      "Patient referred to physiotherapy. Consider joint injection if no improvement.",
    createdAt: new Date("2024-01-10"),
    updatedAt: new Date("2024-01-10"),
  },
];

const mockPatients = [
  { id: "p1", name: "Sarah Johnson", age: 45, gender: "Female" },
  { id: "p2", name: "John Smith", age: 35, gender: "Male" },
  { id: "p3", name: "Maria Garcia", age: 62, gender: "Female" },
];

const mockDoctors = [
  { id: "d1", name: "Dr. Michael Chen", specialization: "Cardiology" },
  { id: "d2", name: "Dr. Emily Davis", specialization: "Neurology" },
  { id: "d3", name: "Dr. Anna Rodriguez", specialization: "Orthopedics" },
];

export const MedicalRecords: React.FC = () => {
  const [records, setRecords] = useState<MedicalRecord[]>(mockMedicalRecords);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<string>("all");
  const [selectedDoctor, setSelectedDoctor] = useState<string>("all");
  const [isAddRecordOpen, setIsAddRecordOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(
    null,
  );
  const [isViewRecordOpen, setIsViewRecordOpen] = useState(false);

  const [newRecord, setNewRecord] = useState({
    patientId: "",
    doctorId: "",
    diagnosis: "",
    symptoms: "",
    treatment: "",
    notes: "",
    medications: [
      {
        medicationName: "",
        dosage: "",
        frequency: "",
        duration: "",
        instructions: "",
      },
    ],
  });

  const filteredRecords = records.filter((record) => {
    const patient = mockPatients.find((p) => p.id === record.patientId);
    const doctor = mockDoctors.find((d) => d.id === record.doctorId);

    const matchesSearch =
      record.diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doctor?.name.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesPatient =
      selectedPatient === "all" || record.patientId === selectedPatient;
    const matchesDoctor =
      selectedDoctor === "all" || record.doctorId === selectedDoctor;

    return matchesSearch && matchesPatient && matchesDoctor;
  });

  const handleAddRecord = () => {
    const record: MedicalRecord = {
      id: Date.now().toString(),
      patientId: newRecord.patientId,
      doctorId: newRecord.doctorId,
      appointmentId: "new-appointment",
      diagnosis: newRecord.diagnosis,
      symptoms: newRecord.symptoms.split(",").map((s) => s.trim()),
      treatment: newRecord.treatment,
      prescription: newRecord.medications.filter(
        (m) => m.medicationName && m.dosage,
      ),
      notes: newRecord.notes,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    setRecords([...records, record]);
    setNewRecord({
      patientId: "",
      doctorId: "",
      diagnosis: "",
      symptoms: "",
      treatment: "",
      notes: "",
      medications: [
        {
          medicationName: "",
          dosage: "",
          frequency: "",
          duration: "",
          instructions: "",
        },
      ],
    });
    setIsAddRecordOpen(false);
  };

  const handleDeleteRecord = (recordId: string) => {
    setRecords(records.filter((r) => r.id !== recordId));
  };

  const addMedication = () => {
    setNewRecord({
      ...newRecord,
      medications: [
        ...newRecord.medications,
        {
          medicationName: "",
          dosage: "",
          frequency: "",
          duration: "",
          instructions: "",
        },
      ],
    });
  };

  const updateMedication = (index: number, field: string, value: string) => {
    const updatedMedications = [...newRecord.medications];
    updatedMedications[index] = {
      ...updatedMedications[index],
      [field]: value,
    };
    setNewRecord({ ...newRecord, medications: updatedMedications });
  };

  const getPatientName = (patientId: string) => {
    return mockPatients.find((p) => p.id === patientId)?.name || "Unknown";
  };

  const getDoctorName = (doctorId: string) => {
    return mockDoctors.find((d) => d.id === doctorId)?.name || "Unknown";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Medical Records</h1>
          <p className="text-gray-600 mt-1">
            Manage patient medical records, diagnoses, and treatment history.
          </p>
        </div>
        <Dialog open={isAddRecordOpen} onOpenChange={setIsAddRecordOpen}>
          <DialogTrigger asChild>
            <Button className="mt-4 lg:mt-0 bg-blue-600 hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Add Record
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-screen overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Add New Medical Record</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="patient">Patient</Label>
                  <Select
                    value={newRecord.patientId}
                    onValueChange={(value) =>
                      setNewRecord({ ...newRecord, patientId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select patient" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockPatients.map((patient) => (
                        <SelectItem key={patient.id} value={patient.id}>
                          {patient.name} - {patient.age}y, {patient.gender}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="doctor">Doctor</Label>
                  <Select
                    value={newRecord.doctorId}
                    onValueChange={(value) =>
                      setNewRecord({ ...newRecord, doctorId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select doctor" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockDoctors.map((doctor) => (
                        <SelectItem key={doctor.id} value={doctor.id}>
                          {doctor.name} - {doctor.specialization}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="diagnosis">Diagnosis</Label>
                <Input
                  id="diagnosis"
                  value={newRecord.diagnosis}
                  onChange={(e) =>
                    setNewRecord({ ...newRecord, diagnosis: e.target.value })
                  }
                  placeholder="Primary diagnosis"
                />
              </div>

              <div>
                <Label htmlFor="symptoms">Symptoms (comma separated)</Label>
                <Input
                  id="symptoms"
                  value={newRecord.symptoms}
                  onChange={(e) =>
                    setNewRecord({ ...newRecord, symptoms: e.target.value })
                  }
                  placeholder="Headache, Nausea, Dizziness"
                />
              </div>

              <div>
                <Label htmlFor="treatment">Treatment Plan</Label>
                <Textarea
                  id="treatment"
                  value={newRecord.treatment}
                  onChange={(e) =>
                    setNewRecord({ ...newRecord, treatment: e.target.value })
                  }
                  placeholder="Describe the treatment plan"
                  rows={3}
                />
              </div>

              {/* Medications */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <Label>Medications</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addMedication}
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Medication
                  </Button>
                </div>
                {newRecord.medications.map((medication, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 p-3 bg-gray-50 rounded-lg mb-3"
                  >
                    <Input
                      placeholder="Medication name"
                      value={medication.medicationName}
                      onChange={(e) =>
                        updateMedication(
                          index,
                          "medicationName",
                          e.target.value,
                        )
                      }
                    />
                    <Input
                      placeholder="Dosage"
                      value={medication.dosage}
                      onChange={(e) =>
                        updateMedication(index, "dosage", e.target.value)
                      }
                    />
                    <Input
                      placeholder="Frequency"
                      value={medication.frequency}
                      onChange={(e) =>
                        updateMedication(index, "frequency", e.target.value)
                      }
                    />
                    <Input
                      placeholder="Duration"
                      value={medication.duration}
                      onChange={(e) =>
                        updateMedication(index, "duration", e.target.value)
                      }
                    />
                    <Input
                      placeholder="Instructions"
                      value={medication.instructions}
                      onChange={(e) =>
                        updateMedication(index, "instructions", e.target.value)
                      }
                      className="md:col-span-2"
                    />
                  </div>
                ))}
              </div>

              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={newRecord.notes}
                  onChange={(e) =>
                    setNewRecord({ ...newRecord, notes: e.target.value })
                  }
                  placeholder="Additional notes and recommendations"
                  rows={3}
                />
              </div>

              <Button onClick={handleAddRecord} className="w-full">
                Create Medical Record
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
                  Total Records
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {records.length}
                </p>
              </div>
              <FileText className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Active Patients
                </p>
                <p className="text-3xl font-bold text-green-600">
                  {mockPatients.length}
                </p>
              </div>
              <User className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">This Month</p>
                <p className="text-3xl font-bold text-purple-600">8</p>
              </div>
              <Activity className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Prescriptions
                </p>
                <p className="text-3xl font-bold text-orange-600">
                  {records.reduce((sum, r) => sum + r.prescription.length, 0)}
                </p>
              </div>
              <Pill className="w-8 h-8 text-orange-500" />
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
                placeholder="Search by diagnosis, patient, or doctor..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedPatient} onValueChange={setSelectedPatient}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Filter by patient" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Patients</SelectItem>
                {mockPatients.map((patient) => (
                  <SelectItem key={patient.id} value={patient.id}>
                    {patient.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={selectedDoctor} onValueChange={setSelectedDoctor}>
              <SelectTrigger className="w-full lg:w-48">
                <SelectValue placeholder="Filter by doctor" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Doctors</SelectItem>
                {mockDoctors.map((doctor) => (
                  <SelectItem key={doctor.id} value={doctor.id}>
                    {doctor.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Records Table */}
      <Card>
        <CardHeader>
          <CardTitle>Medical Records ({filteredRecords.length})</CardTitle>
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
                    Diagnosis
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Date
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">
                    Medications
                  </th>
                  <th className="text-right py-3 px-4 font-medium text-gray-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id} className="border-b border-gray-100">
                    <td className="py-4 px-4">
                      <div className="font-medium text-gray-900">
                        {getPatientName(record.patientId)}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-medium text-gray-900">
                        {getDoctorName(record.doctorId)}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-medium text-gray-900">
                        {record.diagnosis}
                      </div>
                      <div className="text-sm text-gray-600">
                        {record.symptoms.slice(0, 2).join(", ")}
                        {record.symptoms.length > 2 && "..."}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600">
                      {record.createdAt.toLocaleDateString()}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex flex-wrap gap-1">
                        {record.prescription.slice(0, 2).map((med, index) => (
                          <Badge key={index} variant="outline">
                            {med.medicationName}
                          </Badge>
                        ))}
                        {record.prescription.length > 2 && (
                          <Badge variant="outline">
                            +{record.prescription.length - 2}
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedRecord(record);
                              setIsViewRecordOpen(true);
                            }}
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="w-4 h-4 mr-2" />
                            Edit Record
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Download className="w-4 h-4 mr-2" />
                            Download PDF
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            className="text-red-600"
                            onClick={() => handleDeleteRecord(record.id)}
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

      {/* View Record Modal */}
      <Dialog open={isViewRecordOpen} onOpenChange={setIsViewRecordOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Medical Record Details</DialogTitle>
          </DialogHeader>
          {selectedRecord && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Patient</Label>
                  <p className="font-medium">
                    {getPatientName(selectedRecord.patientId)}
                  </p>
                </div>
                <div>
                  <Label>Doctor</Label>
                  <p className="font-medium">
                    {getDoctorName(selectedRecord.doctorId)}
                  </p>
                </div>
              </div>

              <div>
                <Label>Diagnosis</Label>
                <p className="font-medium">{selectedRecord.diagnosis}</p>
              </div>

              <div>
                <Label>Symptoms</Label>
                <div className="flex flex-wrap gap-2">
                  {selectedRecord.symptoms.map((symptom, index) => (
                    <Badge key={index} variant="secondary">
                      {symptom}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <Label>Treatment</Label>
                <p className="text-gray-700">{selectedRecord.treatment}</p>
              </div>

              <div>
                <Label>Prescriptions</Label>
                <div className="space-y-3">
                  {selectedRecord.prescription.map((med, index) => (
                    <div
                      key={index}
                      className="p-3 bg-gray-50 rounded-lg border"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium">{med.medicationName}</h4>
                        <Badge variant="outline">{med.dosage}</Badge>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>
                          <strong>Frequency:</strong> {med.frequency}
                        </p>
                        <p>
                          <strong>Duration:</strong> {med.duration}
                        </p>
                        <p>
                          <strong>Instructions:</strong> {med.instructions}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedRecord.notes && (
                <div>
                  <Label>Notes</Label>
                  <p className="text-gray-700">{selectedRecord.notes}</p>
                </div>
              )}

              <div className="text-sm text-gray-500">
                <p>
                  Created: {selectedRecord.createdAt.toLocaleDateString()}{" "}
                  {selectedRecord.createdAt.toLocaleTimeString()}
                </p>
                <p>
                  Last Updated: {selectedRecord.updatedAt.toLocaleDateString()}{" "}
                  {selectedRecord.updatedAt.toLocaleTimeString()}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
