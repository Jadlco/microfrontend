import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface CrewMember {
  id: string;
  name: string;
  role: string;
  status: 'ACTIVE' | 'OFF-DUTY' | 'CRYO-SLEEP' | 'STANDBY';
  species: string;
  location: string;
}

interface LogEntry {
  timestamp: string;
  sender: string;
  text: string;
}

@Component({
  selector: 'app-crew-logs-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  // Pre-defined Station Crew
  crewMembers: CrewMember[] = [
    {
      id: '1',
      name: 'Elena Rostova',
      role: 'STATION COMMANDER',
      status: 'ACTIVE',
      species: 'HUMAN (TERRAN)',
      location: 'COMMAND BRIDGE'
    },
    {
      id: '2',
      name: 'Jax Vesper',
      role: 'CHIEF ENGINEER',
      status: 'ACTIVE',
      species: 'CYBORG (CYGNUS-9)',
      location: 'REACTOR DECK'
    },
    {
      id: '3',
      name: 'Dr. Zephyr Nyx',
      role: 'BIOSPHERE RESEARCHER',
      status: 'STANDBY',
      species: 'ELANIAN',
      location: 'BOTANICAL DOME BETA'
    },
    {
      id: '4',
      name: 'Soren Vance',
      role: 'TACTICAL COORDINATOR',
      status: 'CRYO-SLEEP',
      species: 'HUMAN (TERRAN)',
      location: 'CRYO-BAY DELTA'
    }
  ];

  // Dynamic Terminal Logs
  logs: LogEntry[] = [];
  newLogText: string = '';
  activeLogAuthor: string = 'CAPT. ROSTOVA';

  ngOnInit() {
    this.loadLogs();
  }

  loadLogs() {
    const saved = localStorage.getItem('cosmo_os_logs');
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
        sender: 'CAPT. ROSTOVA',
        text: 'Reactor thermal levels nominal. Hyper-drive charge at eighty-five percent. Continuing patrol in sector seven G.'
      },
      {
        timestamp: '2026-06-05 16:45:02',
        sender: 'ENG. VESPER',
        text: 'Completed overhaul on coolant injector valve in Sector Beta. Re-routing power flow conduits.'
      }
    ];
    this.saveLogsToStorage();
  }

  submitLog() {
    if (!this.newLogText.trim()) return;

    const now = new Date();
    const dateStr = now.toISOString().replace('T', ' ').substring(0, 19);

    const newEntry: LogEntry = {
      timestamp: dateStr,
      sender: this.activeLogAuthor,
      text: this.newLogText.trim()
    };

    this.logs = [...this.logs, newEntry];
    this.saveLogsToStorage();
    this.newLogText = '';

    // Dispatch event to the parent Shell!
    this.dispatchEvent('core-log', {
      source: 'CREW-LOGS',
      message: `New log entry registered by ${this.activeLogAuthor}: "${newEntry.text.substring(0, 40)}..."`,
      type: 'success'
    });
  }

  clearLogs() {
    this.loadDefaultLogs();
    this.dispatchEvent('core-log', {
      source: 'CREW-LOGS',
      message: 'Archived terminal logs purged. Default diagnostic entries restored.',
      type: 'warning'
    });
  }

  cycleStatus(member: CrewMember) {
    const statuses: CrewMember['status'][] = ['ACTIVE', 'OFF-DUTY', 'CRYO-SLEEP', 'STANDBY'];
    const currIndex = statuses.indexOf(member.status);
    const nextIndex = (currIndex + 1) % statuses.length;
    member.status = statuses[nextIndex];
    
    // Update crew members' locations depending on status
    if (member.status === 'CRYO-SLEEP') {
      member.location = 'CRYO-BAY DELTA';
    } else if (member.status === 'OFF-DUTY') {
      member.location = 'CREW QUARTERS';
    } else if (member.status === 'ACTIVE') {
      member.location = member.id === '1' ? 'COMMAND BRIDGE' : member.id === '2' ? 'REACTOR DECK' : 'BOTANICAL DOME BETA';
    } else {
      member.location = 'RECREATION LOUNGE';
    }

    this.dispatchEvent('core-log', {
      source: 'CREW-LOGS',
      message: `Duty registry changed for ${member.name} to status: [${member.status}]`,
      type: 'info'
    });
  }

  private saveLogsToStorage() {
    localStorage.setItem('cosmo_os_logs', JSON.stringify(this.logs));
  }

  private dispatchEvent(name: string, detail: any) {
    const customEvent = new CustomEvent(name, { detail });
    window.dispatchEvent(customEvent);
  }
}
