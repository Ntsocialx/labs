import { bcryptHash, bcryptCompare } from './cryptoUtils.js';

export interface UserData {
  id: string;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  role: 'STUDENT' | 'LAB_TUTOR' | 'LAB_TECHNICIAN' | 'ADMIN';
  studentNumber?: string | null;
  staffNumber?: string | null;
}

export interface LabData {
  id: string;
  code: string;
  name: string;
  building: string;
  capacity: number;
}

export interface ClassScheduleData {
  id: string;
  labId: string;
  moduleCode: string;
  moduleName: string;
  lecturer: string;
  dayOfWeek: string; // 'MONDAY', 'TUESDAY', etc.
  startTime: string; // "09:00"
  endTime: string;   // "11:00"
}

export interface LabSessionData {
  id: string;
  labId: string;
  tutorId: string;
  tutorName: string;
  signInAt: string; // ISO string
  signOutAt?: string | null;
  status: 'ACTIVE' | 'CLOSED';
  notes?: string | null;
}

export interface EquipmentReportData {
  id: string;
  labId: string;
  labCode: string;
  labName: string;
  reporterId: string;
  reporterName: string;
  assigneeId?: string | null;
  assigneeName?: string | null;
  assetTag: string;
  description: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
  createdAt: string;
  resolvedAt?: string | null;
}

export type LabAvailabilityStatus = 'AVAILABLE' | 'UNSTAFFED' | 'CLASS_IN_SESSION' | 'CLOSED_OUTSIDE_HOURS';

export interface LabWithStatus extends LabData {
  status: LabAvailabilityStatus;
  statusReason: string;
  operatingHours: { open: string; close: string };
  activeSession: LabSessionData | null;
  currentClass: ClassScheduleData | null;
  upcomingClass: ClassScheduleData | null;
  openReportCount: number;
}

// In-Memory Data Store with default TUT South Campus seed data
class Store {
  private users: UserData[] = [];
  private labs: LabData[] = [];
  private classSchedules: ClassScheduleData[] = [];
  private sessions: LabSessionData[] = [];
  private reports: EquipmentReportData[] = [];

  constructor() {
    this.seedDefaults();
  }

  private seedDefaults() {
    // 1. Initial Users (Demo Accounts for TUT workflow)
    const defaultPasswordHash = bcryptHash('password123');

    this.users = [
      {
        id: 'usr_student_1',
        email: 'student@tut.ac.za',
        passwordHash: defaultPasswordHash,
        firstName: 'Sibusiso',
        lastName: 'Nkosi',
        role: 'STUDENT',
        studentNumber: '219012345',
      },
      {
        id: 'usr_tutor_1',
        email: 'tutor@tut.ac.za',
        passwordHash: defaultPasswordHash,
        firstName: 'Thabo',
        lastName: 'Mokoena',
        role: 'LAB_TUTOR',
        staffNumber: 'TUT-T-8841',
      },
      {
        id: 'usr_tech_1',
        email: 'tech@tut.ac.za',
        passwordHash: defaultPasswordHash,
        firstName: 'Kagiso',
        lastName: 'Dlamini',
        role: 'LAB_TECHNICIAN',
        staffNumber: 'TUT-TECH-4092',
      },
      {
        id: 'usr_admin_1',
        email: 'admin@tut.ac.za',
        passwordHash: defaultPasswordHash,
        firstName: 'Prof. Lerato',
        lastName: 'Sithole',
        role: 'ADMIN',
        staffNumber: 'TUT-ADM-1001',
      },
    ];

    // 2. Initial TUT South Campus Labs (3 fixed labs)
    this.labs = [
      {
        id: 'lab_110_120',
        code: '110-120',
        name: 'Computer Sciences Lab',
        building: 'Building 10',
        capacity: 45,
      },
      {
        id: 'lab_10_g10',
        code: '10-G10',
        name: 'Multimedia Lab',
        building: 'Building 10 (Ground Floor)',
        capacity: 35,
      },
      {
        id: 'lab_10_262',
        code: '10-262',
        name: 'Computer Systems Engineering Lab',
        building: 'Building 10 (2nd Floor)',
        capacity: 40,
      },
    ];

    // 3. Sample Class Schedules
    this.classSchedules = [
      {
        id: 'cs_1',
        labId: 'lab_110_120',
        moduleCode: 'COS101',
        moduleName: 'Principles of Computer Science I',
        lecturer: 'Dr. V. Naidoo',
        dayOfWeek: 'MONDAY',
        startTime: '10:00',
        endTime: '12:00',
      },
      {
        id: 'cs_2',
        labId: 'lab_10_g10',
        moduleCode: 'MUL200',
        moduleName: 'Interactive Digital Media Design',
        lecturer: 'Ms. A. Van Der Merwe',
        dayOfWeek: 'TUESDAY',
        startTime: '14:00',
        endTime: '16:00',
      },
      {
        id: 'cs_3',
        labId: 'lab_10_262',
        moduleCode: 'CSE300',
        moduleName: 'Embedded Systems & Microcontrollers',
        lecturer: 'Prof. K. Pillay',
        dayOfWeek: 'WEDNESDAY',
        startTime: '11:00',
        endTime: '13:00',
      },
    ];

    // 4. Initial Active Lab Session (Tutor Thabo opened Lab 110-120)
    this.sessions = [
      {
        id: 'sess_1',
        labId: 'lab_110_120',
        tutorId: 'usr_tutor_1',
        tutorName: 'Thabo Mokoena',
        signInAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        signOutAt: null,
        status: 'ACTIVE',
        notes: 'Morning session open for C++ & Python practicals.',
      },
    ];

    // 5. Initial Equipment Reports
    this.reports = [
      {
        id: 'rep_1',
        labId: 'lab_110_120',
        labCode: '110-120',
        labName: 'Computer Sciences Lab',
        reporterId: 'usr_student_1',
        reporterName: 'Sibusiso Nkosi',
        assigneeId: 'usr_tech_1',
        assigneeName: 'Kagiso Dlamini',
        assetTag: 'PC-110-14',
        description: 'Monitor flickering and mouse right-click button non-responsive.',
        status: 'IN_PROGRESS',
        createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
      },
      {
        id: 'rep_2',
        labId: 'lab_10_g10',
        labCode: '10-G10',
        labName: 'Multimedia Lab',
        reporterId: 'usr_student_1',
        reporterName: 'Sibusiso Nkosi',
        assigneeId: null,
        assigneeName: null,
        assetTag: 'MAC-G10-08',
        description: 'Drawing tablet USB port dislodged; key input missing.',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 1 * 3600 * 1000).toISOString(),
      },
    ];
  }

  // --- Users ---
  getUserByEmail(email: string): UserData | undefined {
    return this.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  getUserById(id: string): UserData | undefined {
    return this.users.find((u) => u.id === id);
  }

  createUser(userData: Omit<UserData, 'id'>): UserData {
    const newUser: UserData = {
      ...userData,
      id: `usr_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    };
    this.users.push(newUser);
    return newUser;
  }

  // --- Labs ---
  getLabs(): LabData[] {
    return [...this.labs];
  }

  getLabByCode(code: string): LabData | undefined {
    return this.labs.find((l) => l.code.toLowerCase() === code.toLowerCase());
  }

  getLabById(id: string): LabData | undefined {
    return this.labs.find((l) => l.id === id);
  }

  // --- Calculate Dynamic Lab Availability ---
  getLabsWithStatus(): LabWithStatus[] {
    const now = new Date();
    const currentHours = now.getHours();
    const currentMinutes = now.getMinutes();
    const currentTimeStr = `${currentHours.toString().padStart(2, '0')}:${currentMinutes.toString().padStart(2, '0')}`;
    const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
    const currentDay = days[now.getDay()];

    const isOpenHours = currentHours >= 9 && currentHours < 21;

    return this.labs.map((lab) => {
      // Find active session
      const activeSession =
        this.sessions.find((s) => s.labId === lab.id && s.status === 'ACTIVE' && !s.signOutAt) || null;

      // Find current active class schedule for today
      const labSchedules = this.classSchedules.filter((cs) => cs.labId === lab.id && cs.dayOfWeek === currentDay);
      const currentClass =
        labSchedules.find((cs) => currentTimeStr >= cs.startTime && currentTimeStr < cs.endTime) || null;

      // Find upcoming class today
      const upcomingClass =
        labSchedules.find((cs) => cs.startTime > currentTimeStr) || null;

      // Open reports count
      const openReportCount = this.reports.filter(
        (r) => r.labId === lab.id && (r.status === 'OPEN' || r.status === 'IN_PROGRESS'),
      ).length;

      let status: LabAvailabilityStatus = 'UNSTAFFED';
      let statusReason = '';

      if (!isOpenHours) {
        status = 'CLOSED_OUTSIDE_HOURS';
        statusReason = 'Lab is closed outside operating hours (09:00 - 21:00)';
      } else if (currentClass) {
        status = 'CLASS_IN_SESSION';
        statusReason = `Class in session: ${currentClass.moduleCode} - ${currentClass.moduleName} (${currentClass.lecturer})`;
      } else if (activeSession) {
        status = 'AVAILABLE';
        statusReason = `Lab is Open! Signed in Tutor: ${activeSession.tutorName}`;
      } else {
        status = 'UNSTAFFED';
        statusReason = 'Within operating hours, but waiting for a Lab Tutor to sign in and open session.';
      }

      return {
        ...lab,
        status,
        statusReason,
        operatingHours: { open: '09:00', close: '21:00' },
        activeSession,
        currentClass,
        upcomingClass,
        openReportCount,
      };
    });
  }

  // --- Sessions ---
  getActiveSessionForLab(labId: string): LabSessionData | undefined {
    return this.sessions.find((s) => s.labId === labId && s.status === 'ACTIVE' && !s.signOutAt);
  }

  getActiveSessionForTutor(tutorId: string): LabSessionData | undefined {
    return this.sessions.find((s) => s.tutorId === tutorId && s.status === 'ACTIVE' && !s.signOutAt);
  }

  startSession(labId: string, tutorId: string, notes?: string): LabSessionData {
    const tutor = this.getUserById(tutorId);
    const tutorName = tutor ? `${tutor.firstName} ${tutor.lastName}` : 'Lab Tutor';

    // Close any previous active session for this lab
    this.sessions.forEach((s) => {
      if (s.labId === labId && s.status === 'ACTIVE') {
        s.status = 'CLOSED';
        s.signOutAt = new Date().toISOString();
      }
    });

    const newSession: LabSessionData = {
      id: `sess_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      labId,
      tutorId,
      tutorName,
      signInAt: new Date().toISOString(),
      signOutAt: null,
      status: 'ACTIVE',
      notes: notes || null,
    };

    this.sessions.unshift(newSession);
    return newSession;
  }

  endSession(sessionIdOrLabId: string): LabSessionData | undefined {
    const session = this.sessions.find(
      (s) => (s.id === sessionIdOrLabId || s.labId === sessionIdOrLabId) && s.status === 'ACTIVE',
    );

    if (session) {
      session.status = 'CLOSED';
      session.signOutAt = new Date().toISOString();
      return session;
    }

    return undefined;
  }

  // --- Equipment Reports ---
  getReports(statusFilter?: string, labIdFilter?: string): EquipmentReportData[] {
    return this.reports.filter((r) => {
      if (statusFilter && statusFilter !== 'ALL' && r.status !== statusFilter) {
        return false;
      }
      if (labIdFilter && labIdFilter !== 'ALL' && r.labId !== labIdFilter) {
        return false;
      }
      return true;
    });
  }

  createReport(
    labCodeOrId: string,
    reporterId: string,
    assetTag: string,
    description: string,
  ): EquipmentReportData {
    const lab = this.getLabByCode(labCodeOrId) || this.getLabById(labCodeOrId);
    if (!lab) {
      throw new Error(`Lab with code or ID ${labCodeOrId} not found`);
    }

    const reporter = this.getUserById(reporterId);
    const reporterName = reporter ? `${reporter.firstName} ${reporter.lastName}` : 'Student';

    const newReport: EquipmentReportData = {
      id: `rep_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      labId: lab.id,
      labCode: lab.code,
      labName: lab.name,
      reporterId,
      reporterName,
      assigneeId: null,
      assigneeName: null,
      assetTag,
      description,
      status: 'OPEN',
      createdAt: new Date().toISOString(),
    };

    this.reports.unshift(newReport);
    return newReport;
  }

  updateReportStatus(
    reportId: string,
    status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED',
    assigneeId?: string,
  ): EquipmentReportData | undefined {
    const report = this.reports.find((r) => r.id === reportId);
    if (!report) return undefined;

    report.status = status;

    if (assigneeId) {
      const assignee = this.getUserById(assigneeId);
      if (assignee) {
        report.assigneeId = assignee.id;
        report.assigneeName = `${assignee.firstName} ${assignee.lastName}`;
      }
    }

    if (status === 'RESOLVED') {
      report.resolvedAt = new Date().toISOString();
    }

    return report;
  }
}

export const store = new Store();
