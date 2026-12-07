
import { Component, OnInit, ChangeDetectorRef, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from './services/employee';
import { AuthService } from './services/auth';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {

  employees: any[] = [];
  isLoggedIn: boolean = false;
  username: string = '';
  password: string = '';

  isEditing: boolean = false;
  editingEmployeeId: number | null = null;

  newEmployee = {
    name: '',
    role: '',
    salary: 0,
    departmentId: 1
  };

  constructor(
    @Inject(EmployeeService) private employeeService: EmployeeService,
    @Inject(AuthService) private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  // Load employees when the application starts
  ngOnInit(): void {
    const token = localStorage.getItem('token');

    if (token) {
      this.isLoggedIn = true;
      this.loadEmployees();
    }
  }

  login(): void {
    this.authService.login(this.username, this.password).subscribe({
      next: () => {
        this.isLoggedIn = true;
        this.password = '';
        this.loadEmployees();
        alert('Login successful!');
      },
      error: (error: any) => {
        console.error('Login failed:', error);
        alert('Invalid username or password.');
      }
    });
  }

  logout(): void {
    localStorage.removeItem('token');
    this.isLoggedIn = false;
    this.employees = [];
    this.username = '';
    this.password = '';
  }

  // Retrieve all employees
  loadEmployees(): void {
    this.employeeService.getEmployees().subscribe({
      next: (data: any) => {
        this.employees = [...data];
        this.cdr.detectChanges();
        console.log('Employees loaded:', this.employees);
      },
      error: (error: any) => {
        console.error('Error fetching employees:', error);
      }
    });
  }

  // Add a new employee
  addEmployee(): void {
    this.employeeService.addEmployee(this.newEmployee).subscribe({
      next: () => {
        alert('Employee added successfully!');
        this.resetForm();
        this.loadEmployees();
      },
      error: (error: any) => {
        console.error('Error adding employee:', error);
        alert('Unable to add employee.');
      }
    });
  }

  // Load employee details into the form for editing
  editEmployee(employee: any): void {
    this.editingEmployeeId = employee.id;
    this.isEditing = true;

    this.newEmployee = {
      name: employee.name,
      role: employee.role,
      salary: employee.salary,
      departmentId: employee.departmentId
    };

    console.log('Editing employee ID:', employee.id);
  }

  // Update an existing employee
  updateEmployee(): void {

    if (this.editingEmployeeId === null) {
      console.error('No employee selected for editing.');
      return;
    }

    const employeeId = this.editingEmployeeId;

    this.employeeService.updateEmployee(
      employeeId,
      this.newEmployee
    ).subscribe({
      next: () => {
        alert('Employee updated successfully!');
        this.resetForm();
        this.loadEmployees();
      },
      error: (error: any) => {
        console.error('Error updating employee:', error);
        alert('Unable to update employee.');
      }
    });
  }

  deleteEmployee(id: number): void {
    if (!confirm('Are you sure you want to delete this employee?')) {
      return;
    }

    this.employeeService.deleteEmployee(id).subscribe({
      next: () => {
        alert('Employee deleted successfully!');
        this.loadEmployees();
      },
      error: (error: any) => {
        console.error('Error deleting employee:', error);
        alert('Unable to delete employee.');
      }
    });
  }

  // Cancel editing
  cancelEdit(): void {
    this.resetForm();
  }

  // Reset form fields and editing state
  resetForm(): void {
    this.isEditing = false;
    this.editingEmployeeId = null;

    this.newEmployee = {
      name: '',
      role: '',
      salary: 0,
      departmentId: 1
    };
  }
}
