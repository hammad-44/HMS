export type UserRole = "admin" | "doctor" | "patient";

export interface User {
  uid: string;
  email: string;
  displayName?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface Doctor extends User {
  role: "doctor";
  specialization: string;
  licenseNumber: string;
  department: string;
  experience: number;
  phoneNumber: string;
  isAvailable: boolean;
}

export interface Patient extends User {
  role: "patient";
  dateOfBirth: Date;
  phoneNumber: string;
  address: string;
  emergencyContact: {
    name: string;
    phoneNumber: string;
    relationship: string;
  };
  bloodGroup?: string;
  allergies?: string[];
  medicalHistory?: string[];
}

export interface Admin extends User {
  role: "admin";
  permissions: string[];
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  patientName: string;
  doctorName: string;
  department: string;
  date: Date;
  timeSlot: string;
  status: "scheduled" | "completed" | "cancelled" | "rescheduled";
  reason: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface MedicalRecord {
  id: string;
  patientId: string;
  doctorId: string;
  appointmentId: string;
  diagnosis: string;
  symptoms: string[];
  treatment: string;
  prescription: Prescription[];
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Prescription {
  medicationName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  message: string;
  timestamp: Date;
  read: boolean;
  type: "text" | "image" | "file";
}

export interface Department {
  id: string;
  name: string;
  description: string;
  head: string;
  doctorsCount: number;
}

export interface SystemStats {
  totalPatients: number;
  totalDoctors: number;
  totalAppointments: number;
  todayAppointments: number;
  pendingAppointments: number;
  completedAppointments: number;
  revenue: number;
  departmentStats: Array<{
    department: string;
    appointmentCount: number;
    revenue: number;
  }>;
}
