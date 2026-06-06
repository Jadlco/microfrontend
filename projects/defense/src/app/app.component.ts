import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Invoice {
  id: string;
  vendor: string;
  concept: string;
  amount: number;
  status: 'Auditada' | 'Pendiente' | 'Rechazada';
}

@Component({
  selector: 'app-defense-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit, OnDestroy {
  // Budget Allocations
  budgets = [
    { name: 'Nómina & Sueldos', allocated: 50000, spent: 32000, color: 'success' },
    { name: 'Operación & Hosting', allocated: 30000, spent: 18500, color: 'info' },
    { name: 'I+D y Tecnología', allocated: 40000, spent: 22400, color: 'purple' },
    { name: 'Marketing y Ventas', allocated: 20000, spent: 14500, color: 'warning' }
  ];

  invoices: Invoice[] = [
    { id: 'FAC-9011', vendor: 'Stark Industries', concept: 'SaaS Enterprise Licenses', amount: 4500, status: 'Auditada' },
    { id: 'FAC-9012', vendor: 'Wayne Enterprises', concept: 'Cloud Consulting', amount: 2300, status: 'Auditada' },
    { id: 'FAC-9013', vendor: 'Acme Corp', concept: 'API Infrastructure SSO', amount: 5650, status: 'Auditada' },
    { id: 'FAC-9014', vendor: 'Amazon Web Services', concept: 'Cloud Hosting & S3 Storage', amount: 1200, status: 'Pendiente' },
    { id: 'FAC-9015', vendor: 'Slack Technologies', concept: 'Enterprise Chat SSO Integration', amount: 850, status: 'Pendiente' }
  ];

  auditActive: boolean = false;

  ngOnInit() {
    this.dispatchEvent('core-log', {
      source: 'CONTABILIDAD',
      message: 'Sistema contable inicializado. Libro diario general abierto para el Q2.',
      type: 'info'
    });

    // Sync with the global Audit Mode (Red Alert under the hood)
    window.addEventListener('red-alert', this.handleGlobalAudit as EventListener);
  }

  ngOnDestroy() {
    window.removeEventListener('red-alert', this.handleGlobalAudit as EventListener);
  }

  handleGlobalAudit = (event: CustomEvent) => {
    this.auditActive = !!event.detail?.active;
  };

  toggleAuditMode() {
    // Fire event to the global window. The Shell and all other MFEs will catch it!
    this.dispatchEvent('red-alert', { active: !this.auditActive });
  }

  triggerReconciliation() {
    // Settle all "Pendiente" invoices to "Auditada"
    this.invoices.forEach(inv => {
      if (inv.status === 'Pendiente') {
        inv.status = 'Auditada';
      }
    });

    this.dispatchEvent('core-log', {
      source: 'CONTABILIDAD',
      message: 'CONCILIACIÓN INTEGRAL: Todas las facturas pendientes han sido validadas contra el libro diario.',
      type: 'success'
    });
  }

  private dispatchEvent(name: string, detail: any) {
    const customEvent = new CustomEvent(name, { detail });
    window.dispatchEvent(customEvent);
  }
}
