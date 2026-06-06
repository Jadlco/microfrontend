import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface SupportTicket {
  id: string;
  customer: string;
  description: string;
  priority: 'ALTA' | 'MEDIA' | 'BAJA';
  status: 'ABIERTO' | 'EN PROCESO' | 'RESUELTO';
  agent: string;
}

interface ActivityLog {
  timestamp: string;
  agent: string;
  action: string;
}

@Component({
  selector: 'app-crew-logs-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  tickets: SupportTicket[] = [];
  logs: ActivityLog[] = [];
  
  // New Ticket Form State
  newCustomer: string = '';
  newDescription: string = '';
  newPriority: 'ALTA' | 'MEDIA' | 'BAJA' = 'MEDIA';
  newAgent: string = 'Soporte Nivel 1';

  ngOnInit() {
    this.loadTickets();
    this.loadLogs();
  }

  loadTickets() {
    const saved = localStorage.getItem('omnierp_support_tickets');
    if (saved) {
      try {
        this.tickets = JSON.parse(saved);
      } catch (e) {
        this.loadDefaultTickets();
      }
    } else {
      this.loadDefaultTickets();
    }
  }

  loadDefaultTickets() {
    this.tickets = [
      {
        id: '4011',
        customer: 'Grupo Bimbo',
        description: 'Falla de inicio de sesión SSO con Azure AD en portales de sucursal',
        priority: 'ALTA',
        status: 'EN PROCESO',
        agent: 'Carlos Gómez'
      },
      {
        id: '4012',
        customer: 'Walmart México',
        description: 'Discrepancia de centavos en timbrado de factura fiscal de fin de mes',
        priority: 'ALTA',
        status: 'ABIERTO',
        agent: 'Lucía Fernández'
      },
      {
        id: '4013',
        customer: 'FEMSA Corp',
        description: 'Solicitud de capacitación remota para el nuevo módulo de Nómina de RH',
        priority: 'MEDIA',
        status: 'RESUELTO',
        agent: 'Alberto Cruz'
      },
      {
        id: '4014',
        customer: 'AeroMéxico',
        description: 'Error 502 al exportar balanza contable consolidadas a PDF',
        priority: 'BAJA',
        status: 'ABIERTO',
        agent: 'Sofía Martínez'
      }
    ];
    this.saveTicketsToStorage();
  }

  loadLogs() {
    const saved = localStorage.getItem('omnierp_support_logs');
    if (saved) {
      try {
        this.logs = JSON.parse(saved);
      } catch (e) {
        this.loadDefaultLogs();
      }
    } else {
      this.loadDefaultLogs();
    }
  }

  loadDefaultLogs() {
    this.logs = [
      {
        timestamp: '2026-06-05 12:30:15',
        agent: 'SISTEMA ERP',
        action: 'Sincronización de tickets de soporte con CRM completada.'
      },
      {
        timestamp: '2026-06-05 16:45:02',
        agent: 'L. Fernández',
        action: 'Asignó tique #4012 a equipo de Ingeniería de Integración.'
      }
    ];
    this.saveLogsToStorage();
  }

  submitTicket() {
    if (!this.newCustomer.trim() || !this.newDescription.trim()) return;

    const newId = (4000 + Math.floor(Math.random() * 1000)).toString();
    const newEntry: SupportTicket = {
      id: newId,
      customer: this.newCustomer.trim(),
      description: this.newDescription.trim(),
      priority: this.newPriority,
      status: 'ABIERTO',
      agent: this.newAgent
    };

    this.tickets = [newEntry, ...this.tickets];
    this.saveTicketsToStorage();

    // Log the action
    this.addLogEntry(this.newAgent, `Creó el ticket #${newId} para ${this.newCustomer}`);

    // Dispatch event to parent shell to increase the unresolved tickets counter
    this.dispatchEvent('core-log', {
      source: 'SOPORTE',
      message: `Nuevo ticket creado (#${newId}) para ${this.newCustomer}: "${this.newDescription.substring(0, 35)}..."`,
      type: 'warning',
      eventType: 'ticket'
    });

    // Reset Form
    this.newCustomer = '';
    this.newDescription = '';
    this.newPriority = 'MEDIA';
  }

  cycleStatus(ticket: SupportTicket) {
    const previousStatus = ticket.status;
    const statuses: SupportTicket['status'][] = ['ABIERTO', 'EN PROCESO', 'RESUELTO'];
    const currIndex = statuses.indexOf(ticket.status);
    const nextIndex = (currIndex + 1) % statuses.length;
    ticket.status = statuses[nextIndex];

    this.saveTicketsToStorage();

    this.addLogEntry(ticket.agent, `Cambió estado del ticket #${ticket.id} de ${previousStatus} a ${ticket.status}`);

    // Sync shell KPI:
    // If it becomes 'RESUELTO' and was previously open/in-progress, we emit 'ticket-resolve'
    // If it was 'RESUELTO' and now is 'ABIERTO' or 'EN PROCESO', we emit 'ticket'
    if (ticket.status === 'RESUELTO' && previousStatus !== 'RESUELTO') {
      this.dispatchEvent('core-log', {
        source: 'SOPORTE',
        message: `Ticket #${ticket.id} de ${ticket.customer} ha sido RESUELTO de forma definitiva.`,
        type: 'success',
        eventType: 'ticket-resolve'
      });
    } else if (previousStatus === 'RESUELTO' && ticket.status !== 'RESUELTO') {
      this.dispatchEvent('core-log', {
        source: 'SOPORTE',
        message: `Ticket #${ticket.id} reabierto para atención: [${ticket.status}]`,
        type: 'warning',
        eventType: 'ticket'
      });
    } else {
      this.dispatchEvent('core-log', {
        source: 'SOPORTE',
        message: `Ticket #${ticket.id} cambiado a estado: [${ticket.status}]`,
        type: 'info'
      });
    }
  }

  purgeTickets() {
    this.loadDefaultTickets();
    this.loadDefaultLogs();
    
    this.dispatchEvent('core-log', {
      source: 'SOPORTE',
      message: 'Base de datos de tiques de soporte restaurada a valores por defecto.',
      type: 'info'
    });
  }

  private addLogEntry(agent: string, action: string) {
    const now = new Date();
    const dateStr = now.toISOString().replace('T', ' ').substring(0, 19);
    
    const log: ActivityLog = {
      timestamp: dateStr,
      agent,
      action
    };

    this.logs = [log, ...this.logs].slice(0, 15);
    this.saveLogsToStorage();
  }

  private saveTicketsToStorage() {
    localStorage.setItem('omnierp_support_tickets', JSON.stringify(this.tickets));
  }

  private saveLogsToStorage() {
    localStorage.setItem('omnierp_support_logs', JSON.stringify(this.logs));
  }

  private dispatchEvent(name: string, detail: any) {
    const customEvent = new CustomEvent(name, { detail });
    window.dispatchEvent(customEvent);
  }
}

