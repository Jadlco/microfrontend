import { initFederation } from '@angular-architects/native-federation';

initFederation({ 'defense': './remoteEntry.json' })
  .catch(err => console.error(err))
  .then(_ => import('./bootstrap'))
  .catch(err => console.error(err));
