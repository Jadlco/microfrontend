import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-biosphere-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit, OnDestroy {
  // Environmental Settings
  targetTemp: number = 24;
  co2Mix: number = 480; // ppm
  lightIntensity: number = 75; // %
  
  // Real-time Variables
  currentTemp: number = 23.8;
  humidity: number = 62;
  soilMoisture: number = 55;
  domePressure: number = 1.01; // atm
  
  // Pump Relays
  sprinklersActive: boolean = false;
  ventilationActive: boolean = false;
  activeDomeSector: string = 'ALPHA';

  private climateInterval: any;
  private lastLogTime: number = 0;

  ngOnInit() {
    this.climateInterval = setInterval(() => {
      this.simulateEnvironment();
      this.checkAlerts();
    }, 1000);
  }

  ngOnDestroy() {
    if (this.climateInterval) {
      clearInterval(this.climateInterval);
    }
  }

  simulateEnvironment() {
    const drift = (Math.random() - 0.5) * 0.2;
    
    // Smoothly approach target temperature
    this.currentTemp += (this.targetTemp - this.currentTemp) * 0.1 + (Math.random() - 0.5) * 0.05;
    this.currentTemp = Math.round(this.currentTemp * 10) / 10;
    
    // Ventilator lowers CO2 and approaches nominal dome pressure
    if (this.ventilationActive) {
      this.co2Mix = Math.max(350, Math.round(this.co2Mix - 4 + drift));
      this.domePressure += (0.98 - this.domePressure) * 0.1;
      this.humidity = Math.max(30, Math.round(this.humidity - 0.8 + drift));
    } else {
      this.co2Mix = Math.min(1000, Math.round(this.co2Mix + 2 + drift));
      this.domePressure += (1.02 - this.domePressure) * 0.02;
    }
    this.domePressure = Math.round(this.domePressure * 100) / 100;

    // Sprinklers boost moisture & humidity, else moisture slowly dries out
    if (this.sprinklersActive) {
      this.soilMoisture = Math.min(100, Math.round(this.soilMoisture + 1.5));
      this.humidity = Math.min(95, Math.round(this.humidity + 1));
      
      // Auto shutdown sprinklers at 85% soil moisture
      if (this.soilMoisture >= 85) {
        this.sprinklersActive = false;
        this.dispatchEvent('core-log', {
          source: 'BIOSPHERE',
          message: `Sprinklers deactivated automatically for Dome Sector ${this.activeDomeSector} (Soil saturation target achieved).`,
          type: 'success'
        });
      }
    } else {
      this.soilMoisture = Math.max(10, Math.round(this.soilMoisture - 0.25));
      this.humidity = Math.min(95, Math.max(20, Math.round(this.humidity + (this.currentTemp > 28 ? -0.3 : 0.1))));
    }
  }

  toggleSprinklers() {
    this.sprinklersActive = !this.sprinklersActive;
    this.dispatchEvent('core-log', {
      source: 'BIOSPHERE',
      message: `Sprinkler irrigation system manually ${this.sprinklersActive ? 'ENABLED' : 'DISABLED'} for Dome Sector ${this.activeDomeSector}.`,
      type: this.sprinklersActive ? 'info' : 'warning'
    });
  }

  toggleVentilation() {
    this.ventilationActive = !this.ventilationActive;
    this.dispatchEvent('core-log', {
      source: 'BIOSPHERE',
      message: `Biodome atmospheric ventilation grid ${this.ventilationActive ? 'OPENED' : 'SEALED'} (Air circulation active).`,
      type: 'info'
    });
  }

  selectSector(sector: string) {
    this.activeDomeSector = sector;
    // Load dome parameters dynamically
    if (sector === 'ALPHA') {
      this.targetTemp = 24;
      this.co2Mix = 480;
      this.soilMoisture = 55;
    } else if (sector === 'BETA') {
      this.targetTemp = 18;
      this.co2Mix = 390;
      this.soilMoisture = 42;
    } else {
      this.targetTemp = 30; // Tropical Dome
      this.co2Mix = 650;
      this.soilMoisture = 72;
    }
    
    this.dispatchEvent('core-log', {
      source: 'BIOSPHERE',
      message: `Switched core interface monitoring to Bio-Dome Sector ${sector}.`,
      type: 'info'
    });
  }

  checkAlerts() {
    const now = Date.now();
    if (now - this.lastLogTime < 10000) return;

    if (this.soilMoisture < 25) {
      this.dispatchEvent('core-log', {
        source: 'BIOSPHERE',
        message: `WARNING: Soil moisture depleted in Dome ${this.activeDomeSector} (${this.soilMoisture}%). Crops requiring irrigation immediately!`,
        type: 'warning'
      });
      this.lastLogTime = now;
    } else if (this.currentTemp > 32 || this.currentTemp < 15) {
      this.dispatchEvent('core-log', {
        source: 'BIOSPHERE',
        message: `ALARM: Temperature boundary violation in Dome ${this.activeDomeSector} (${this.currentTemp}°C). Bio-stability compromised.`,
        type: 'danger'
      });
      this.lastLogTime = now;
    }
  }

  private dispatchEvent(name: string, detail: any) {
    const customEvent = new CustomEvent(name, { detail });
    window.dispatchEvent(customEvent);
  }
}
