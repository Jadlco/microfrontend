# OmniERP 🚀

### Plataforma Empresarial de Microfrontends de Alto Rendimiento

**OmniERP** es una suite empresarial de última generación construida sobre **Angular 18** utilizando la arquitectura de **Microfrontends (MFEs)** con `@angular-architects/native-federation` y el compilador de alto rendimiento **ESBuild**. 

Este repositorio ha sido desarrollado para servir como un ejemplo de referencia listo para producción y publicación en **GitHub**, demostrando de forma impecable cómo diseñar, estructurar y comunicar aplicaciones independientes mediante un **Event Bus** nativo desacoplado.

---

## 🎨 Características Destacadas

*   **Estética Corporativa Premium**: Un espectacular diseño con **Tema Claro**, usando una refinada paleta de color pizarra (`slate`), azul índigo (`indigo`) y verde esmeralda (`emerald`). Cuenta con bordes de alta definición, efectos de desenfoque de fondo (*glassmorphic shadows*) y tipografía moderna utilizando Google Fonts (`Outfit` e `Inter`).
*   **Zero Placeholders**: Todos los módulos de la aplicación contienen datos realistas, tablas dinámicas y gráficos interactivos hechos con SVG puros de alto impacto visual.
*   **Event Bus Desacoplado**: Comunicación reactiva bidireccional basada en eventos globales (`window.dispatchEvent`), evitando así dependencias compartidas pesadas o bloqueos de memoria.
*   **Modo de Auditoría General (Speech Synthesis)**: Un módulo financiero que puede detonar una auditoría de procesos en toda la red corporativa. Al activarse, los microfrontends cambian visualmente su estilo a un color ámbar institucional y el navegador emite un reporte por voz en español utilizando la API de síntesis de voz nativa del navegador.

---

## 🏗️ Arquitectura y Topología de la Red

La aplicación se compone de un contenedor central (**Host Shell**) y 4 microfrontends remotos que cargan perezosamente en tiempo de ejecución en sus puertos designados:

```mermaid
graph TD
  Shell[Host: Shell Central Hub <br/> Puerto 4200] -->|Federation Routes| RH[MFE: Recursos Humanos <br/> Puerto 4201]
  Shell -->|Federation Routes| Ventas[MFE: Ventas e Ingresos <br/> Puerto 4202]
  Shell -->|Federation Routes| Contabilidad[MFE: Contabilidad <br/> Puerto 4203]
  Shell -->|Federation Routes| Soporte[MFE: Soporte y CRM <br/> Puerto 4204]

  RH -->|CustomEvent: 'core-log' con eventType='hire'| Shell
  Ventas -->|CustomEvent: 'core-log' con eventType='sale'| Shell
  Contabilidad -->|CustomEvent: 'red-alert' para Auditoría| Shell
  Soporte -->|CustomEvent: 'core-log' con eventType='ticket' / 'ticket-resolve'| Shell
```

### Detalle de los Módulos (Proyectos):

1.  **`shell` (Puerto 4200 - Host Hub)**:
    El núcleo unificado de OmniERP. Almacena y despliega los indicadores consolidados (KPIs de personal, facturación y tiques no resueltos), la barra superior con fecha/hora y un canal central de auditoría del sistema que escucha las actividades de los remotos.
2.  **`telemetry` (Recursos Humanos - Puerto 4201)**:
    Administra la nómina y el directorio de la empresa. Cuenta con formularios dinámicos para dar de alta colaboradores (`eventType: 'hire'`), lo cual actualiza el tablero del Shell instantáneamente.
3.  **`biosphere` (Ventas e Ingresos - Puerto 4202)**:
    Representa el embudo comercial. Incluye un gráfico SVG interactivo de metas mensuales con transiciones de trazo de línea (`stroke-dashoffset`) y registro de transacciones comerciales que suman al KPI de facturación del Shell.
4.  **`defense` (Contabilidad y Costos - Puerto 4203)**:
    Supervisa los presupuestos asignados por área y ledgers de egresos. Aloja el interruptor de seguridad de **Auditoría Fiscal General**, que congela los registros financieros y propaga el estado dorado de alerta.
5.  **`crew-logs` (Soporte y CRM - Puerto 4204)**:
    Módulo para administración de incidencias de clientes. Permite registrar tiques de soporte de alta/media/baja prioridad, almacenándolos en `LocalStorage` y permitiendo actualizar su ciclo de vida entre ABIERTO, EN PROCESO y RESUELTO.

---

## ⚡ Flujo de Sincronización del Event Bus

Para garantizar que el Host Shell y los Remotos se comuniquen de manera 100% independiente, se utilizan eventos nativos personalizados:

*   **Registro de Contratación**: Al dar de alta un empleado, se despacha un evento `core-log` con el detalle `eventType: 'hire'`. El Shell reacciona incrementando el personal global.
*   **Ingresos Comerciales**: Al agregar un pedido de facturación, se despacha un evento `core-log` con `eventType: 'sale'` y el monto de la venta. El Shell lo adiciona en tiempo real al indicador de facturación acumulada diaria.
*   **Ciclo de Tiques**: Al crear un tique se emite `eventType: 'ticket'` (incrementa tiques en Shell) y al marcarlo como resuelto se emite `eventType: 'ticket-resolve'` (decrementa tiques en el Shell).

---

## 🚀 Guía de Instalación y Ejecución

Para asegurar que Native Federation resuelva perfectamente la carga asíncrona de archivos dinámicos (evitando problemas de CORS o los típicos errores 404 del middleware en caliente de Vite al mapear `Component.js` en memoria), OmniERP incluye scripts preconfigurados para compilar y servir de manera estática y robusta.

### Prerrequisitos

Tener instalado Node.js (versión 18 o superior) y npm en tu sistema.

### Paso 1: Instalar dependencias

Clona el repositorio e instala los paquetes necesarios en el directorio raíz:

```bash
npm install
```

### Paso 2: Ejecutar la aplicación

Dispones de dos métodos de ejecución listos en `package.json`:

#### Método A: Compilación Física de Producción (Recomendado y Ultra-Confiable) 🌟
Este método utiliza ESBuild para compilar de manera física cada microfrontend en carpetas individuales bajo `dist/` y levanta un servidor Express CORS-enabled (`serve.js`) para servirlas simultáneamente en sus respectivos puertos de forma aislada:

```bash
npm run prod-all
```

#### Método B: Servidores de Desarrollo Concurrente
Si deseas trabajar activamente sobre el código con recarga en vivo (Live Reload) integrada en todos los módulos:

```bash
npm run dev-all
```

### Paso 3: Explorar el Sistema

Una vez arrancado, abre tu navegador en:
👉 **[http://localhost:4200](http://localhost:4200)** (Host Shell)

Prueba interactuar cruzando los módulos:
1.  Navega a **Recursos Humanos** y contrata a un nuevo empleado para ver cómo el contador del menú lateral asciende a 13 colaboradores.
2.  Navega a **Ventas e Ingresos** y registra una venta por $10,000 para observar cómo el KPI de ventas totales se actualiza de inmediato.
3.  Navega a **Soporte y CRM**, registra un tique o cambia el estado a "Resuelto" para comprobar la reducción del indicador de soporte.
4.  Navega a **Contabilidad** y activa la **Auditoría Fiscal General**. Escucha el reporte de voz nativo en español y admira el espectacular cambio de estilo unificado de color ámbar.

---

## 🛠️ Tecnologías Empleadas

*   **Angular 18**: Framework base con componentes standalone.
*   **Native Federation (@angular-architects/native-federation)**: Orquestador y cargador de microfrontends en tiempo de ejecución.
*   **CommonJS & ESBuild**: Compilador optimizado que genera piezas modulares ultra-livianas.
*   **Concurrently**: Administrador de procesos concurrentes para desarrollo local.
*   **Node.js & Express**: Servidor web estático personalizado con cabeceras CORS habilitadas.
*   **Mermaid.js**: Diagramación de arquitectura directo en el README.
