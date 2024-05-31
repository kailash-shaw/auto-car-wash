import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CarsQueuePageRoutingModule } from './cars-queue-routing.module';

import { CarsQueuePage } from './cars-queue.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CarsQueuePageRoutingModule
  ],
  declarations: [CarsQueuePage]
})
export class CarsQueuePageModule {}
