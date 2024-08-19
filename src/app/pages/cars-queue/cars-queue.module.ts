import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CarsQueuePageRoutingModule } from './cars-queue-routing.module';

import { CarsQueuePage } from './cars-queue.page';
import { InAppBrowser } from '@awesome-cordova-plugins/in-app-browser/ngx';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CarsQueuePageRoutingModule,
    SharedModule
  ],
  declarations: [CarsQueuePage],
  providers: [InAppBrowser]
})
export class CarsQueuePageModule {}
