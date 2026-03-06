// Auth Models
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  email: string;
  role: Role;
  userId?: number;
}

export interface CurrentUser {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  department: Department;
  role: Role;
}

// Enums
export enum Role {
  EMPLOYEE = 'EMPLOYEE',
  MANAGER = 'MANAGER',
  ADMIN = 'ADMIN'
}

export enum Department {
  IT = 'IT',
  HR = 'HR',
  FINANCE = 'FINANCE',
  MARKETING = 'MARKETING',
  OPERATIONS = 'OPERATIONS',
  SALES = 'SALES',
  ENGINEERING = 'ENGINEERING',
  ADMINISTRATION = 'ADMINISTRATION'
}

export enum SurveyStatus {
  DRAFT = 'DRAFT',
  PENDING_APPROVAL = 'PENDING_APPROVAL',
  ACTIVE = 'ACTIVE',
  REJECTED = 'REJECTED',
  CLOSED = 'CLOSED'
}

export enum QuestionType {
  MCQ = 'MCQ',
  TEXT = 'TEXT',
  RATING = 'RATING'
}

// Survey Models
export interface Survey {
  id: number;
  title: string;
  description: string;
  status: SurveyStatus;
  createdBy: number;
  createdAt: string;
  updatedAt: string;
  daysLeft?: number;
  questionsCount: number;
  completed?: boolean;
  completedDaysAgo?: number;
}

export interface Question {
  id: number;
  surveyId: number;
  text: string;
  type: QuestionType;
  options?: string[]; // For MCQ
  required: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface SurveyWithQuestions extends Survey {
  questions: Question[];
}

// Response Models
export interface SurveyResponse {
  id: number;
  surveyId: number;
  respondentId: number;
  answers: Answer[];
  submittedAt: string;
}

export interface Answer {
  questionId: number;
  response: string | string[];
}

// User Models
export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  department: Department;
  role: Role;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateUserRequest {
  email: string;
  firstName: string;
  lastName: string;
  department: Department;
  role: Role;
  password?: string;
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  department?: Department;
  role?: Role;
}

// Notification Models
export interface Notification {
  id: number;
  userId: number;
  message: string;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
  relatedEntityId?: number;
  relatedEntityType?: string;
}

export enum NotificationType {
  SURVEY_PUBLISHED = 'SURVEY_PUBLISHED',
  SURVEY_REJECTED = 'SURVEY_REJECTED',
  SURVEY_COMPLETED = 'SURVEY_COMPLETED',
  USER_CREATED = 'USER_CREATED',
  SYSTEM = 'SYSTEM'
}

// Report Models
export interface ParticipationReport {
  surveyId: number;
  totalParticipants: number;
  respondedCount: number;
  pendingCount: number;
  participationRate: number;
}

export interface AnalyticsReport {
  surveyId: number;
  responseCount: number;
  avgCompletionTime: number;
  questionAnalytics: QuestionAnalytic[];
}

export interface QuestionAnalytic {
  questionId: number;
  questionText: string;
  totalResponses: number;
  responseBreakdown: Record<string, number>;
}

// API Response Wrapper
export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
}
