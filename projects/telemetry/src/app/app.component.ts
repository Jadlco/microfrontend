import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-telemetry-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit, OnDestroy {
  // Slider Controls
  fuelInput: number = 72;
  magneticField: number = 85;
  coolantFlow: number = 60;
  
  // Simulated State Values
  powerOutput: number = 0;
  coreTemp: number = 0;
  coreStability: number = 100;
  isOverheating: boolean = false;
  
  private simulationInterval: any;
  private lastAlertTime: number = 0;

  ngOnInit() {
    this.calculateState();
    this.simulationInterval = setInterval(() => {
      this.calculateState();
      this.checkAlerts();
    }, 1000);
  }

  ngOnDestroy() {
    if (this.simulationInterval) {
      clearInterval(this.simulationInterval);
    }
  }

  calculateState() {
    // Subtle noise factor
    const noise = (Math.random() - 0.5) * 2;

    // Formulas
    this.powerOutput = Math.round(
      (this.fuelInput * 1.8 + noise) * (this.magneticField / 100)
    );
    
    this.coreTemp = Math.round(
      (this.fuelInput * 14) - (this.coolantFlow * 6) + 300 + noise
    );
    
    // Stability calculation: stability suffers if coolant is too low, fuel is too high, or magnetic field is too weak.
    const thermalStress = Math.max(0, this.coreTemp - 900) / 10;
    const magneticLeak = Math.max(0, this.fuelInput - this.magneticField);
    
    this.coreStability = Math.min(100, Math.max(0, Math.round(
      100 - thermalStress - (magneticLeak * 1.5)
    )));
    
    this.isOverheating = this.coreTemp > 1050;
  }

  checkAlerts() {
    const now = Date.now();
    // Throttle logs to once every 8 seconds to prevent spamming the shell feed!
    if (now - this.lastAlertTime < 8000) return;

    if (this.coreStability < 50) {
      this.dispatchEvent('core-log', {
        source: 'TELEMETRY',
        message: `CRITICAL REACTOR UNSTABILITY: ${this.coreStability}% stability. Field reinforcement required!`,
        type: 'danger'
      });
      this.lastAlertTime = now;
    } else if (this.isOverheating) {
      this.dispatchEvent('core-log', {
        source: 'TELEMETRY',
        message: `High core temperature threshold exceeded: ${this.coreTemp}°C. Boosting coolant advised.`,
        type: 'warning'
      });
      this.lastAlertTime = now;
    } else if (this.coreStability > 95 && Math.random() > 0.8) {
      this.dispatchEvent('core-log', {
        source: 'TELEMETRY',
        message: 'Reactor core harmonics at nominal status. Power grid is highly optimized.',
        type: 'success'
      });
      this.lastAlertTime = now;
    }
  }

  private dispatchEvent(name: string, detail: any) {
    const customEvent = new CustomEvent(name, { detail });
    window.dispatchEvent(customEvent);
  }

  adjustCoolant(amount: number) {
    this.coolantFlow = Math.min(100, Math.max(0, this.coolantFlow + amount));
  }

  scramReactor() {
    this.fuelInput = 5;
    this.coolantFlow = 100;
    this.magneticField = 50;
    this.dispatchEvent('core-log', {
      source: 'TELEMETRY',
      message: 'EMERGENCY CORES DISCHARGE PROTOCOL ACTIVATED (SCRAM)! Emergency fuel damping online.',
      type: 'danger'
    });
    this.lastAlertTime = Date.now();
  }
}
