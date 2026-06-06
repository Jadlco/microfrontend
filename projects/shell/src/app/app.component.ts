import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';

interface SystemNotification {
  id: string;
  time: string;
  source: string;
  message: string;
  type: 'info' | 'warning' | 'danger' | 'success';
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'OmniERP Hub';
  currentTime: string = '';
  private clockInterval: any;
  
  // Realtime ERP KPIs
  totalEmployees: number = 12;
  salesToday: number = 12450;
  unresolvedTickets: number = 4;
  
  // Server performance metrics
  serverLoad: number = 32;
  dbSyncStatus: number = 100;
  budgetUsedPct: number = 65;
  
  isRedAlert: boolean = false; // maps to isRedAlert/auditMode
  
  // Corporate activity feed
  notifications: SystemNotification[] = [
    {
      id: '1',
      time: '09:00:00',
      source: 'SISTEMA',
      message: 'Plataforma OmniERP v5.0 cargada con éxito. Todos los nodos remotos de base de datos están sincronizados.',
      type: 'success'
    },
    {
      id: '2',
      time: '09:02:15',
      source: 'RECURSOS HUMANOS',
      message: 'Registro de asistencia matutina cerrado. Asistencia corporativa del 98%.',
      type: 'info'
    }
  ];

  ngOnInit() {
    this.updateClock();
    this.clockInterval = setInterval(() => {
      this.updateClock();
      this.simulateStats();
    }, 1000);

    // Listen for custom events from microfrontends
    window.addEventListener('red-alert', this.handleRedAlertEvent as EventListener);
    window.addEventListener('core-log', this.handleCoreLogEvent as EventListener);
    
    // Periodical corporate activity simulations to make the dashboard feel alive!
    setTimeout(() => {
      this.addNotification('CONTABILIDAD', 'Conciliación bancaria completada para el balance de Mayo. Todo en orden.', 'success');
    }, 4000);
    
    setTimeout(() => {
      this.addNotification('SOPORTE', 'Nuevo ticket de soporte técnico asignado automáticamente (#4012 - Slack SSO).', 'warning');
    }, 12000);
  }

  ngOnDestroy() {
    if (this.clockInterval) {
      clearInterval(this.clockInterval);
    }
    window.removeEventListener('red-alert', this.handleRedAlertEvent as EventListener);
    window.removeEventListener('core-log', this.handleCoreLogEvent as EventListener);
  }

  updateClock() {
    const now = new Date();
    this.currentTime = now.toTimeString().split(' ')[0] + ' • ' + now.toLocaleDateString();
  }

  simulateStats() {
    // Subtle server load fluctuations
    const deltaLoad = (Math.random() - 0.5) * 6;
    this.serverLoad = Math.min(100, Math.max(15, Math.round(this.serverLoad + deltaLoad)));
    
    // Slow db synchronization checks
    if (Math.random() > 0.85) {
      this.dbSyncStatus = Math.min(100, Math.max(92, Math.round(100 - Math.random() * 4)));
    } else if (this.dbSyncStatus < 100) {
      this.dbSyncStatus = Math.min(100, this.dbSyncStatus + 1);
    }
  }

  handleRedAlertEvent = (event: CustomEvent) => {
    const active = !!event.detail?.active;
    this.isRedAlert = active;
    
    // Toggle class on body for global CSS warning styling
    if (active) {
      document.body.classList.add('red-alert');
      this.addNotification('AUDITORÍA', 'AUDITORÍA FISCAL INICIADA: Registros financieros congelados para conciliación general.', 'danger');
      this.speak('Atención. Auditoría fiscal y de procesos iniciada. Verificando la integridad de los balances y registros corporativos.');
    } else {
      document.body.classList.remove('red-alert');
      this.addNotification('AUDITORÍA', 'Auditoría fiscal concluida de forma satisfactoria. Modo operativo normal restaurado.', 'success');
      this.speak('Auditoría concluida. Registros validados de forma satisfactoria. Modo operativo normal restaurado.');
    }
  };

  handleCoreLogEvent = (event: CustomEvent) => {
    const { source, message, type, eventType, val } = event.detail || {};
    if (source && message) {
      this.addNotification(source, message, type || 'info');
      
      // Reactive state modification based on event types from remotes!
      if (eventType === 'hire') {
        this.totalEmployees++;
      } else if (eventType === 'sale') {
        const amount = Number(val) || 0;
        this.salesToday += amount;
      } else if (eventType === 'ticket') {
        this.unresolvedTickets++;
      } else if (eventType === 'ticket-resolve') {
        this.unresolvedTickets = Math.max(0, this.unresolvedTickets - 1);
      }
    }
  };

  addNotification(source: string, message: string, type: 'info' | 'warning' | 'danger' | 'success') {
    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    const newNotif: SystemNotification = {
      id: Math.random().toString(),
      time: timeStr,
      source: source.toUpperCase(),
      message,
      type
    };
    
    // Add to top of array, limit to 6 entries
    this.notifications = [newNotif, ...this.notifications].slice(0, 6);
  }

  speak(phrase: string) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(phrase);
      utterance.lang = 'es-ES'; // Set language to Spanish for beautiful vocalization
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      
      const voices = window.speechSynthesis.getVoices();
      const spanishVoice = voices.find(v => v.lang.includes('es') || v.name.includes('Monica') || v.name.includes('Jorge') || v.name.includes('Google Español'));
      if (spanishVoice) {
        utterance.voice = spanishVoice;
      }
      window.speechSynthesis.speak(utterance);
    }
  }

  triggerManualAlert() {
    // Send event to ourselves to test the event loop!
    const customEv = new CustomEvent('red-alert', {
      detail: { active: !this.isRedAlert }
    });
    window.dispatchEvent(customEv);
  }
}
