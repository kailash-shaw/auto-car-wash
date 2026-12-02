# Autoclick Partner - Car Wash Management App

Autoclick Partner is an Ionic and Angular mobile application for car wash operators. It provides a partner-facing dashboard for registering vehicles, tracking wash activity, updating job status, viewing completed washes, and reviewing generated revenue.

The application uses a remote REST API for authentication and operational data. No backend source code is included in this repository.

## Features

- Partner login, sign-up, password recovery, and logout
- Dashboard with quick access to car wash operations
- Manual vehicle registration using a registration number, body type, owner details, and contact information
- Cars-in-queue list with wash status updates
- Wash status workflow: `In-Queue`, `Started`, `Drying`, and `Completed`
- Completed vehicle and wash history
- Revenue reports
- Partner profile management
- Android support through Apache Cordova
- Camera, file, and WebView device plugins

## Technology Stack

- Ionic 8
- Angular 17
- TypeScript 5.2
- RxJS 7.8
- Apache Cordova
- Cordova Android 12
- SCSS
- Karma and Jasmine for unit tests

## Project Structure

```text
src/app/
  pages/
    login/
    sign-up/
    forgot-password/
    dashboard/
    manual-entry/
    cars-queue/
    cars-washed/
    car-washed-details/
    revenue-generated/
    profile/
    tabs/
  services/
    api.service.ts
    login-check.service.ts
    check-login.service.ts
  app-routing.module.ts
src/assets/       Images and application assets
src/environments/ Development and production API configuration
platforms/        Generated Cordova platforms
plugins/          Installed Cordova plugins
resources/        Android and iOS icons and splash screens
www/              Generated web build output
```

## API Configuration

The API base URL is configured in:

- `src/environments/environment.ts`
- `src/environments/environment.prod.ts`

The current base URL is:

```text
https://autoclick.karmickdev.com/public/api/
```

The app sends form-encoded POST requests and uses a bearer token stored in `localStorage` for authenticated API calls. Authentication and API availability therefore require access to the configured remote service.

To use another API, update the `url` value in both environment files before running or building the app.

## Prerequisites

### For Browser Development

- Node.js 18 or 20
- npm
- Ionic CLI and Angular CLI (the local Angular CLI can be used through npm scripts)

### For Android Development

- Android Studio
- Android SDK
- Android SDK Platform and Platform Tools
- Java JDK 11 or newer
- Gradle (normally invoked through the Cordova-generated Gradle wrapper)
- A USB-connected Android device or Android emulator

The Cordova configuration currently targets Android SDK 33 and requires Android SDK 28 or newer:

```text
Minimum SDK: 28
Target SDK: 33
```

Set `ANDROID_SDK_ROOT` or `ANDROID_HOME` to your Android SDK directory, and add Android platform tools to `PATH`.

## Install

Open a terminal in the project root and install dependencies:

```powershell
npm ci
```

If `npm ci` is not suitable because `package-lock.json` was updated, use:

```powershell
npm install
```

## Run in the Browser

Start the Angular development server:

```powershell
npm start
```

Open the URL shown in the terminal, usually:

```text
http://localhost:4200
```

You can also specify a host or port:

```powershell
npx ng serve --host 0.0.0.0 --port 8100
```

## Run on Android

### 1. Build the Ionic/Cordova application

```powershell
npx ionic cordova prepare android
```

### 2. Run on a device or emulator

```powershell
npx ionic cordova run android
```

To open a browser choice or run with live reload:

```powershell
npx ionic cordova run android --livereload
```

Alternatively, use Cordova directly:

```powershell
npx cordova prepare android
npx cordova run android
```

If the Android platform needs to be restored:

```powershell
npx cordova platform remove android
npx cordova platform add android
npx cordova prepare android
```

The generated APK can be found after a Gradle build under:

```text
platforms/android/app/build/outputs/apk/debug/
```

## Build for Production

Create the optimized Angular and Cordova web assets:

```powershell
npm run build
npx ionic cordova build android --prod
```

The Angular build output is written to `www/`.

## Tests and Linting

Run unit tests:

```powershell
npm test
```

Run in single-run CI mode:

```powershell
npm test -- --watch=false
```

Run lint checks:

```powershell
npm run lint
```

## Installed Cordova Plugins

The project includes:

- `cordova-plugin-statusbar`
- `cordova-plugin-device`
- `cordova-plugin-splashscreen`
- `cordova-plugin-ionic-webview`
- `cordova-plugin-ionic-keyboard`
- `cordova-plugin-camera`
- `cordova-plugin-file`
- `cordova-plugin-filepath`

Device APIs require the application to be run through an Android device, emulator, or Cordova-supported environment rather than through an ordinary desktop browser.

## Troubleshooting

### Android SDK not found

Set `ANDROID_SDK_ROOT` or `ANDROID_HOME`, or update `platforms/android/local.properties`:

```text
sdk.dir=C:\Users\<your-user>\AppData\Local\Android\Sdk
```

### Gradle or Android build failure

Confirm that an installed Android SDK contains API level 33 and the required build tools. Then rebuild:

```powershell
npx cordova clean android
npx cordova build android
```

### API requests fail

Check that:

- the URL in `src/environments/environment.ts` or `environment.prod.ts` is correct
- the remote API is available
- the device or browser has network access
- login credentials are valid
- the current API returns the expected authentication token

### Cordova plugin or platform changes are missing

Regenerate platform assets after dependency changes:

```powershell
npm install
npx cordova prepare android
```
