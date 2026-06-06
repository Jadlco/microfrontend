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
  title = 'CosmoOS Core';
  currentTime: string = '';
  private clockInterval: any;
  
  // Simulated System Stats
  cpuUsage: number = 42;
  memUsage: number = 68;
  gravityCore: number = 100;
  reactorCore: number = 85;
  shieldLevel: number = 100;
  
  isRedAlert: boolean = false;
  
  // Notification Feed
  notifications: SystemNotification[] = [
    {
      id: '1',
      time: '08:14:02',
      source: 'CORE',
      message: 'CosmoOS v4.2 boot sequence completed successfully.',
      type: 'success'
    },
    {
      id: '2',
      time: '08:15:30',
      source: 'BIOSPHERE',
      message: 'Oxygen synthesis grid adjusted to optimal daylight levels.',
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
    
    // Add periodic warning simulations to keep the interface lively!
    setTimeout(() => {
      this.addNotification('TELEMETRY', 'Reactor chamber heat flux +/- 1.2%. Stabilizers active.', 'warning');
    }, 5000);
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
    // Subtle fluctuations to look alive
    const deltaCpu = (Math.random() - 0.5) * 4;
    this.cpuUsage = Math.min(100, Math.max(10, Math.round(this.cpuUsage + deltaCpu)));
    
    const deltaMem = (Math.random() - 0.5) * 2;
    this.memUsage = Math.min(100, Math.max(10, Math.round(this.memUsage + deltaMem)));
    
    if (this.isRedAlert) {
      this.shieldLevel = Math.max(40, Math.round(this.shieldLevel - Math.random() * 2));
      this.reactorCore = Math.min(100, Math.max(90, Math.round(this.reactorCore + (Math.random() - 0.3) * 3)));
    } else {
      if (this.shieldLevel < 100) {
        this.shieldLevel = Math.min(100, this.shieldLevel + 1);
      }
      this.reactorCore = Math.min(90, Math.max(70, Math.round(this.reactorCore + (Math.random() - 0.5) * 2)));
    }
  }

  handleRedAlertEvent = (event: CustomEvent) => {
    const active = !!event.detail?.active;
    this.isRedAlert = active;
    
    // Toggle class on body for global CSS warning styling
    if (active) {
      document.body.classList.add('red-alert');
      this.addNotification('TACTICAL', 'RED ALERT INITIATED! Weapon systems charging, shields on high standby.', 'danger');
      this.speak('Red alert initiated. Weapon systems charging. Deflectors active.');
    } else {
      document.body.classList.remove('red-alert');
      this.addNotification('TACTICAL', 'Red alert canceled. Standby state restored.', 'success');
      this.speak('Threat neutralized. Standby state restored.');
    }
  };

  handleCoreLogEvent = (event: CustomEvent) => {
    const { source, message, type } = event.detail || {};
    if (source && message) {
      this.addNotification(source, message, type || 'info');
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
      utterance.rate = 1.05;
      utterance.pitch = 0.9;
      // Force an english/sci-fi female sounding voice if possible, or just default
      const voices = window.speechSynthesis.getVoices();
      const siriVoice = voices.find(v => v.name.includes('Samantha') || v.name.includes('Google US English'));
      if (siriVoice) utterance.voice = siriVoice;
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
