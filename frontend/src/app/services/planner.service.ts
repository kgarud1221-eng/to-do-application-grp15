
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class PlannerService {

  private apiUrl = 'http://localhost:3000/api/planner';

  constructor(private http: HttpClient) {}

  generatePlan(startTime: string, endTime: string) {
    const token = localStorage.getItem('token');

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    return this.http.post(
      `${this.apiUrl}/generate`,
      { startTime, endTime },
      { headers }
    );
  }
}
