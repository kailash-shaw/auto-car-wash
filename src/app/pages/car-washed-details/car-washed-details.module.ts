import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CarWashedDetailsPageRoutingModule } from './car-washed-details-routing.module';

import { CarWashedDetailsPage } from './car-washed-details.page';
import { InAppBrowser } from '@awesome-cordova-plugins/in-app-browser/ngx';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CarWashedDetailsPageRoutingModule
  ],
  declarations: [CarWashedDetailsPage],
  providers: [InAppBrowser]
})
export class CarWashedDetailsPageModule {}
