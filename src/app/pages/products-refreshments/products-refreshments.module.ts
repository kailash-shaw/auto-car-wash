import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ProductsRefreshmentsPageRoutingModule } from './products-refreshments-routing.module';

import { ProductsRefreshmentsPage } from './products-refreshments.page';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ProductsRefreshmentsPageRoutingModule,
    SharedModule
  ],
  declarations: [ProductsRefreshmentsPage]
})
export class ProductsRefreshmentsPageModule {}
