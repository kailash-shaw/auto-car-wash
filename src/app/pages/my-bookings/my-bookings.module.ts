import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';
import { InAppBrowser } from '@awesome-cordova-plugins/in-app-browser/ngx';
import { MyBookingsPageRoutingModule } from './my-bookings-routing.module';
import { LaunchNavigator } from '@awesome-cordova-plugins/launch-navigator/ngx';

import { MyBookingsPage } from './my-bookings.page';


@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MyBookingsPageRoutingModule
  ],
  declarations: [MyBookingsPage],
  providers: [InAppBrowser, LaunchNavigator]
})
export class MyBookingsPageModule {}
