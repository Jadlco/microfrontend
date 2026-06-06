import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-defense-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit, OnDestroy {
  // Defensive Calibration
  shieldCapacitor: number = 85;
  phaserCharge: number = 30;
  isWeaponsArmed: boolean = false;
  
  // Tactical Radar State
  threatLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
  targetDistance: number = 1420; // light-years or km
  targetTracking: boolean = true;
  redAlertActive: boolean = false;

  private tacticalInterval: any;
  private astMoveAngle: number = 0;
  
  // Simulated Target positions inside our map
  hostileX: number = 140;
  hostileY: number = 60;
  asteroidX: number = 40;
  asteroidY: number = 130;

  ngOnInit() {
    this.tacticalInterval = setInterval(() => {
      this.simulateRadar();
    }, 100);
  }

  ngOnDestroy() {
    if (this.tacticalInterval) {
      clearInterval(this.tacticalInterval);
    }
  }

  simulateRadar() {
    this.astMoveAngle += 0.02;
    
    // Animate target asteroid in orbital path
    this.asteroidX = Math.round(100 + Math.cos(this.astMoveAngle) * 60);
    this.asteroidY = Math.round(100 + Math.sin(this.astMoveAngle) * 50);

    // Hostile ship vector drifts slowly closer
    if (this.targetTracking) {
      const targetDistMove = this.redAlertActive ? 4 : 0.8;
      this.targetDistance = Math.max(12, Math.round((this.targetDistance - targetDistMove) * 10) / 10);
      
      // Calculate screen positions based on distance
      const distanceRatio = Math.min(1000, this.targetDistance) / 1420;
      this.hostileX = Math.round(100 + (Math.cos(this.astMoveAngle * 0.4 + 2) * 50 * distanceRatio));
      this.hostileY = Math.round(100 + (Math.sin(this.astMoveAngle * 0.4 + 2) * 50 * distanceRatio));
      
      // Upgrade threat level based on distance
      if (this.targetDistance < 200) {
        this.threatLevel = 'CRITICAL';
        if (!this.redAlertActive && Math.random() > 0.95) {
          this.triggerAlertAutomatically();
        }
      } else if (this.targetDistance < 600) {
        this.threatLevel = 'HIGH';
      } else if (this.targetDistance < 1000) {
        this.threatLevel = 'MEDIUM';
      } else {
        this.threatLevel = 'LOW';
      }
    }
  }

  triggerAlertAutomatically() {
    this.dispatchEvent('core-log', {
      source: 'TACTICAL',
      message: 'AUTOMATIC SYSTEM ENGAGEMENT: Unidentified intercept vector detected within combat range. Charging deflectors!',
      type: 'danger'
    });
    this.toggleRedAlert();
  }

  toggleRedAlert() {
    this.redAlertActive = !this.redAlertActive;
    
    // Fire event to the global window. The shell will capture this and trigger full visual transitions!
    this.dispatchEvent('red-alert', { active: this.redAlertActive });
  }

  toggleWeapons() {
    this.isWeaponsArmed = !this.isWeaponsArmed;
    this.dispatchEvent('core-log', {
      source: 'TACTICAL',
      message: `Weapon system armaments: ${this.isWeaponsArmed ? 'ONLINE & CHARGED' : 'SAFE STANDBY MODE'}.`,
      type: this.isWeaponsArmed ? 'warning' : 'info'
    });
  }

  chargeShields() {
    this.shieldCapacitor = Math.min(100, this.shieldCapacitor + 15);
    this.dispatchEvent('core-log', {
      source: 'TACTICAL',
      message: `Direct power conduit diverted to deflectors. Capacitor levels: ${this.shieldCapacitor}%.`,
      type: 'success'
    });
  }

  fireFlares() {
    this.phaserCharge = Math.max(0, this.phaserCharge - 20);
    this.targetDistance = Math.min(1420, this.targetDistance + 350); // decoy flares pushed threat further away!
    this.dispatchEvent('core-log', {
      source: 'TACTICAL',
      message: 'Tactical decoy flares discharged. Tracking vector disrupted.',
      type: 'info'
    });
  }

  private dispatchEvent(name: string, detail: any) {
    const customEvent = new CustomEvent(name, { detail });
    window.dispatchEvent(customEvent);
  }
}
