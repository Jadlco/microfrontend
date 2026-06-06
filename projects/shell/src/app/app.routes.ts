import { Routes } from '@angular/router';
import { loadRemoteModule } from '@angular-architects/native-federation';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'telemetry',
    pathMatch: 'full'
  },
  {
    path: 'telemetry',
    loadComponent: () =>
      loadRemoteModule({
        exposedModule: './Component',
        remoteName: 'telemetry'
      }).then((m) => m.AppComponent)
  },
  {
    path: 'biosphere',
    loadComponent: () =>
      loadRemoteModule({
        exposedModule: './Component',
        remoteName: 'biosphere'
      }).then((m) => m.AppComponent)
  },
  {
    path: 'defense',
    loadComponent: () =>
      loadRemoteModule({
        exposedModule: './Component',
        remoteName: 'defense'
      }).then((m) => m.AppComponent)
  },
  {
    path: 'crew-logs',
    loadComponent: () =>
      loadRemoteModule({
        exposedModule: './Component',
        remoteName: 'crew-logs'
      }).then((m) => m.AppComponent)
  },
  {
    path: '**',
    redirectTo: 'telemetry'
  }
];
