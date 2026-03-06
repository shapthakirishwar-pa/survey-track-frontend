import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SurveyResponse, Answer } from '../models/models';

const API_URL = 'http://localhost:8081/api';

@Injectable({ providedIn: 'root' })
export class ResponseService {
  private http = inject(HttpClient);

  /**
   * Submit survey response
   */
  submitResponse(surveyId: number, answers: Answer[]): Observable<SurveyResponse> {
    return this.http.post<SurveyResponse>(
      `${API_URL}/surveys/${surveyId}/responses`,
      { answers }
    );
  }

  /**
   * Get survey responses (Admin/Manager)
   */
  getSurveyResponses(surveyId: number): Observable<SurveyResponse[]> {
    return this.http.get<SurveyResponse[]>(`${API_URL}/surveys/${surveyId}/responses`);
  }
}
