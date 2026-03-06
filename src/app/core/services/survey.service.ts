import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import {
  Survey,
  SurveyWithQuestions,
  SurveyStatus,
  Question,
  QuestionType
} from '../models/models';

const API_URL = 'http://localhost:8081/api';

@Injectable({ providedIn: 'root' })
export class SurveyService {
  private http = inject(HttpClient);

  // Observable for surveys list
  private surveysSubject = new BehaviorSubject<Survey[]>([]);
  surveys$ = this.surveysSubject.asObservable();

  /**
   * Get all active surveys for employees
   */
  getActiveSurveys(): Observable<Survey[]> {
    return this.http.get<Survey[]>(`${API_URL}/surveys/active`).pipe(
      tap((surveys) => {
        this.surveysSubject.next(surveys);
      })
    );
  }

  /**
   * Get survey by ID with all questions
   */
  getSurveyById(id: number): Observable<SurveyWithQuestions> {
    return this.http.get<SurveyWithQuestions>(`${API_URL}/surveys/${id}`);
  }

  /**
   * Create a new survey (Manager)
   */
  createSurvey(survey: {
    title: string;
    description: string;
    category?: string;
    deadline?: string;
    publishNow?: boolean;
    questions?: any[];
  }): Observable<SurveyWithQuestions> {
    return this.http.post<SurveyWithQuestions>(`${API_URL}/surveys`, survey);
  }

  /**
   * Update survey (Manager)
   */
  updateSurvey(id: number, survey: Partial<Survey>): Observable<Survey> {
    return this.http.put<Survey>(`${API_URL}/surveys/${id}`, survey);
  }

  /**
   * Publish a survey (Manager)
   */
  publishSurvey(id: number): Observable<Survey> {
    return this.http.patch<Survey>(`${API_URL}/surveys/${id}/publish`, {});
  }

  /**
   * Submit a survey for approval (Manager)
   */
  submitSurveyForApproval(id: number): Observable<Survey> {
    return this.http.patch<Survey>(`${API_URL}/surveys/${id}/submit`, {});
  }

  /**
   * Approve survey (Admin)
   */
  approveSurvey(id: number): Observable<Survey> {
    return this.http.patch<Survey>(`${API_URL}/surveys/${id}/approve`, {});
  }

  /**
   * Reject survey (Admin)
   */
  rejectSurvey(id: number, reason?: string): Observable<Survey> {
    return this.http.patch<Survey>(`${API_URL}/surveys/${id}/reject`, { reason });
  }

  /**
   * Delete survey
   */
  deleteSurvey(id: number): Observable<any> {
    return this.http.delete(`${API_URL}/surveys/${id}/deleteSurvey`);
  }

  /**
   * Update survey questions
   */
  updateQuestions(surveyId: number, questions: Question[]): Observable<Question[]> {
    return this.http.put<Question[]>(
      `${API_URL}/surveys/${surveyId}/questions`,
      questions
    );
  }

  /**
   * Create a question in a survey
   */
  createQuestion(surveyId: number, question: Partial<Question>): Observable<Question> {
    return this.http.post<Question>(
      `${API_URL}/surveys/${surveyId}/questions`,
      question
    );
  }

  /**
   * Update a question
   */
  updateQuestion(
    surveyId: number,
    questionId: number,
    question: Partial<Question>
  ): Observable<Question> {
    return this.http.put<Question>(
      `${API_URL}/surveys/${surveyId}/questions/${questionId}`,
      question
    );
  }
}
