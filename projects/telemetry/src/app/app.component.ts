import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Employee {
  id: string;
  name: string;
  role: string;
  department: string;
  salary: number;
  status: 'Activo' | 'Remoto' | 'Vacaciones' | 'Licencia';
}

@Component({
  selector: 'app-telemetry-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  employees: Employee[] = [
    { id: '1', name: 'Sofía Martínez', role: 'Staff Software Engineer', department: 'Tecnología', salary: 115000, status: 'Activo' },
    { id: '2', name: 'Alejandro Ruiz', role: 'Gerente Contable', department: 'Finanzas', salary: 92000, status: 'Activo' },
    { id: '3', name: 'Camila López', role: 'Talent Acquisition', department: 'Recursos Humanos', salary: 65000, status: 'Remoto' },
    { id: '4', name: 'Mateo Silva', role: 'Soporte Nivel 2', department: 'Soporte', salary: 48000, status: 'Vacaciones' },
    { id: '5', name: 'Lucía Fernández', role: 'UX Designer', department: 'Tecnología', salary: 74000, status: 'Remoto' }
  ];

  // Hire Form Model
  newName: string = '';
  newRole: string = '';
  newDept: string = 'Tecnología';
  newSalary: number | null = null;
  newStatus: 'Activo' | 'Remoto' | 'Vacaciones' | 'Licencia' = 'Activo';

  ngOnInit() {
    // Send a startup log to the Shell
    this.dispatchEvent('core-log', {
      source: 'RECURSOS HUMANOS',
      message: 'Base de datos de Recursos Humanos conectada. 5 perfiles activos leídos.',
      type: 'info'
    });
  }

  hireEmployee() {
    if (!this.newName || !this.newRole || !this.newSalary) {
      alert('Por favor, rellene todos los campos requeridos.');
      return;
    }

    const newEmp: Employee = {
      id: (this.employees.length + 1).toString(),
      name: this.newName,
      role: this.newRole,
      department: this.newDept,
      salary: this.newSalary,
      status: this.newStatus
    };

    this.employees.push(newEmp);

    // Dispatch Event Bus message to write to central Activity Log AND increment global count
    this.dispatchEvent('core-log', {
      source: 'RECURSOS HUMANOS',
      message: `CONTRATACIÓN COMPLETA: ${newEmp.name} se une como ${newEmp.role} en el área de ${newEmp.department} (Sueldo: $${newEmp.salary.toLocaleString()}/año).`,
      type: 'success',
      eventType: 'hire', // triggers live counter on shell
      val: 1
    });

    // Reset Form
    this.newName = '';
    this.newRole = '';
    this.newDept = 'Tecnología';
    this.newSalary = null;
    this.newStatus = 'Activo';
  }

  private dispatchEvent(name: string, detail: any) {
    const customEvent = new CustomEvent(name, { detail });
    window.dispatchEvent(customEvent);
  }
}
