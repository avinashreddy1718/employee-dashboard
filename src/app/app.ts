
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  Inject
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { BaseChartDirective } from 'ng2-charts';

import {
  Chart,
  ChartConfiguration,
  registerables
} from 'chart.js';

import { EmployeeService } from './services/employee';
import { AuthService } from './services/auth';

// Register Chart.js components
Chart.register(...registerables);

@Component({
  selector: 'app-root',
  imports: [FormsModule, BaseChartDirective],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {

  // Employee records
  employees: any[] = [];

  // Login properties
  isLoggedIn: boolean = false;
  username: string = '';
  password: string = '';

  // Edit properties
  isEditing: boolean = false;
  editingEmployeeId: number | null = null;

  // New employee form
  newEmployee = {
    name: '',
    role: '',
    salary: 0,
    departmentId: 1
  };

  // Department employee bar chart
  departmentChartData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [
      {
        label: 'Employees',
        data: [],
        backgroundColor: [
          '#3B82F6',
          '#8B5CF6',
          '#10B981',
          '#F59E0B',
          '#EF4444'
        ],
        borderRadius: 8
      }
    ]
  };

  // Department doughnut chart
  departmentPieData: ChartConfiguration<'doughnut'>['data'] = {
    labels: [],
    datasets: [
      {
        data: [],
        backgroundColor: [
          '#3B82F6',
          '#8B5CF6',
          '#10B981',
          '#F59E0B',
          '#EF4444'
        ],
        borderWidth: 0
      }
    ]
  };

  // Average salary by department chart
  salaryChartData: ChartConfiguration<'bar'>['data'] = {
    labels: [],
    datasets: [
      {
        label: 'Average Salary ($)',
        data: [],
        backgroundColor: '#F59E0B',
        borderRadius: 8
      }
    ]
  };

  // Bar chart options
  chartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    }
  };

  // Doughnut chart options
  pieChartOptions: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: 'bottom'
      }
    }
  };

  // Salary chart options
  salaryChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value) => '$' + Number(value).toLocaleString()
        }
      }
    }
  };

  constructor(
    @Inject(EmployeeService) private employeeService: EmployeeService,
    @Inject(AuthService) private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  // Load employees when application starts
  ngOnInit(): void {
    const token = localStorage.getItem('token');

    if (token) {
      this.isLoggedIn = true;
      this.loadEmployees();
    }
  }

  // Login
  login(): void {
    this.authService.login(
      this.username,
      this.password
    ).subscribe({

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

  // Logout
  logout(): void {
    localStorage.removeItem('token');

    this.isLoggedIn = false;
    this.employees = [];

    this.username = '';
    this.password = '';

    this.updateCharts();
  }

  // Retrieve all employees
  loadEmployees(): void {
    this.employeeService.getEmployees().subscribe({

      next: (data: any) => {
        this.employees = [...data];

        // Refresh charts whenever employee data changes
        this.updateCharts();

        this.cdr.detectChanges();

        console.log('Employees loaded:', this.employees);
      },

      error: (error: any) => {
        console.error('Error fetching employees:', error);
      }

    });
  }

  // Update charts using actual employee records
  updateCharts(): void {

    const departmentCounts = new Map<number, number>();

    const departmentSalaryTotals = new Map<number, number>();

    this.employees.forEach(employee => {

      const departmentId = Number(employee.departmentId);

      departmentCounts.set(
        departmentId,
        (departmentCounts.get(departmentId) || 0) + 1
      );

      const salary = Number(employee.salary) || 0;

      departmentSalaryTotals.set(
        departmentId,
        (departmentSalaryTotals.get(departmentId) || 0) + salary
      );

    });

    const departments = Array.from(
      departmentCounts.entries()
    ).sort((a, b) => a[0] - b[0]);

    const labels = departments.map(
      ([id]) => `Department ${id}`
    );

    const counts = departments.map(
      ([, count]) => count
    );

    // Department bar chart data
    this.departmentChartData = {
      labels,
      datasets: [
        {
          label: 'Employees',
          data: counts,
          backgroundColor: [
            '#3B82F6',
            '#8B5CF6',
            '#10B981',
            '#F59E0B',
            '#EF4444'
          ],
          borderRadius: 8
        }
      ]
    };

    // Department doughnut chart data
    this.departmentPieData = {
      labels,
      datasets: [
        {
          data: counts,
          backgroundColor: [
            '#3B82F6',
            '#8B5CF6',
            '#10B981',
            '#F59E0B',
            '#EF4444'
          ],
          borderWidth: 0
        }
      ]
    };

    // Average salary chart data
    const averageSalaries = departments.map(([id, count]) => {
      const totalSalary = departmentSalaryTotals.get(id) || 0;

      return count > 0 ? Math.round(totalSalary / count) : 0;
    });

    this.salaryChartData = {
      labels,
      datasets: [
        {
          label: 'Average Salary ($)',
          data: averageSalaries,
          backgroundColor: '#F59E0B',
          borderRadius: 8
        }
      ]
    };
  }

  // Add a new employee
  addEmployee(): void {
    this.employeeService.addEmployee(
      this.newEmployee
    ).subscribe({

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

  // Load employee details for editing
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

  // Delete an employee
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

  // Reset form fields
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
