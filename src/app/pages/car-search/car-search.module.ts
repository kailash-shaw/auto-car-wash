import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { CarSearchPageRoutingModule } from './car-search-routing.module';

import { CarSearchPage } from './car-search.page';
import { InAppBrowser } from '@awesome-cordova-plugins/in-app-browser/ngx';

import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    CarSearchPageRoutingModule,
    SharedModule
  ],
  declarations: [CarSearchPage],
  providers: [InAppBrowser]
})
export class CarSearchPageModule {}
