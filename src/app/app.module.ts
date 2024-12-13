import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';

import { IonicModule, IonicRouteStrategy } from '@ionic/angular';

import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { HttpClientModule } from '@angular/common/http';
// import { Camera } from '@awesome-cordova-plugins/camera/ngx';

import { Camera } from '@awesome-cordova-plugins/camera/ngx';
import { FilePath } from '@awesome-cordova-plugins/file-path/ngx';
import { File } from '@awesome-cordova-plugins/file/ngx';
import { WebView } from '@awesome-cordova-plugins/ionic-webview/ngx';
import { SharedModule } from './shared/shared.module';
import { FirebaseX } from '@awesome-cordova-plugins/firebase-x/ngx';

// import { AndroidPermissions } from '@awesome-cordova-plugins/android-permissions/ngx';

import { AndroidPermissions } from '@awesome-cordova-plugins/android-permissions/ngx';
import { SplashScreen } from '@awesome-cordova-plugins/splash-screen/ngx'

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    IonicModule.forRoot(),
    AppRoutingModule,
    HttpClientModule,
    SharedModule,
  ],
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    Camera,
    AndroidPermissions,
    File,
    FilePath,
    WebView,
    SplashScreen,
    FirebaseX
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
