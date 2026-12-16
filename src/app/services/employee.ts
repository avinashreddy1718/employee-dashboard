
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {

private apiUrl = 'https://employee-management-api-75hz.onrender.com/api/employees';
  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');

    return new HttpHeaders({
      Authorization: `Bearer ${token}`
    });
  }

  getEmployees() {
    return this.http.get(this.apiUrl, {
      headers: this.getHeaders()
    });
  }

  addEmployee(employee: any) {
    return this.http.post(this.apiUrl, employee, {
      headers: this.getHeaders()
    });
  }

  updateEmployee(id: number, employee: any) {
    return this.http.put(`${this.apiUrl}/${id}`, employee, {
      headers: this.getHeaders()
    });
  }

  deleteEmployee(id: number) {
    return this.http.delete(`${this.apiUrl}/${id}`, {
      headers: this.getHeaders()
    });
  }
}
