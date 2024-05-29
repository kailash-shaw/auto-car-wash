import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CarsWashedPageRoutingModule } from './cars-washed-routing.module';

import { CarsWashedPage } from './cars-washed.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CarsWashedPageRoutingModule
  ],
  declarations: [CarsWashedPage]
})
export class CarsWashedPageModule {}
