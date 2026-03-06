import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ParticipationReport, AnalyticsReport } from '../models/models';

const API_URL = 'http://localhost:8081/api';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private http = inject(HttpClient);

  /**
   * Get participation report for a survey
   */
  getParticipationReport(surveyId: number): Observable<ParticipationReport> {
    return this.http.get<ParticipationReport>(
      `${API_URL}/reports/participation/${surveyId}`
    );
  }

  /**
   * Get participation report by department
   */
  getParticipationByDepartment(deptName: string): Observable<ParticipationReport[]> {
    return this.http.get<ParticipationReport[]>(
      `${API_URL}/reports/participation/department/${deptName}`
    );
  }

  /**
   * Get analytics report for a survey
   */
  getAnalyticsReport(surveyId: number): Observable<AnalyticsReport> {
    return this.http.get<AnalyticsReport>(
      `${API_URL}/reports/analytics/${surveyId}`
    );
  }
}
