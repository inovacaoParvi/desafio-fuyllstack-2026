import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app';
import { provideZonelessChangeDetection, LOCALE_ID } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { routes } from './app/app.routes';

import registerLocalePt from '@angular/common/locales/pt';
import { registerLocaleData } from '@angular/common';

// Configura o ecossistema do Angular para o padrão regional brasileiro
registerLocaleData(registerLocalePt);

bootstrapApplication(AppComponent, {
  providers: [
    // Habilita a detecção de mudanças síncrona sem dependência da Zone.js (Zoneless Mode)
    provideZonelessChangeDetection(),
    provideRouter(routes),
    provideHttpClient(),
    // Define a localização pt-BR para formatação nativa de pipes (Moeda e Números)
    { provide: LOCALE_ID, useValue: 'pt-BR' },
  ],
}).catch((err) => console.error(err));
