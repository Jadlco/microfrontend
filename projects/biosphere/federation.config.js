const { withNativeFederation, shareAll } = require('@angular-architects/native-federation/config.js');

module.exports = withNativeFederation({
  name: 'biosphere',

  exposes: {
    './Component': './projects/biosphere/src/app/app.component.ts',
  },

  shared: {
    ...shareAll({ singleton: true, strictVersion: true, requiredVersion: 'auto', build: 'package' }),
    '@angular/core': { singleton: true, strictVersion: true, requiredVersion: 'auto', build: 'package', includeSecondaries: { keepAll: true } },
  },

  skip: [
    'rxjs/ajax',
    'rxjs/fetch',
    'rxjs/testing',
    'rxjs/webSocket',
  ],

  features: {
    denseChunking: true
  }
});
