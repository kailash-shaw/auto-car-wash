import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { WashTypePageRoutingModule } from './wash-type-routing.module';

import { WashTypePage } from './wash-type.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    WashTypePageRoutingModule
  ],
  declarations: [WashTypePage]
})
export class WashTypePageModule {}
