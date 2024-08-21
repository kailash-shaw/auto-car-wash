import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { WashCompletedPageRoutingModule } from './wash-completed-routing.module';

import { WashCompletedPage } from './wash-completed.page';
import { InAppBrowser } from '@awesome-cordova-plugins/in-app-browser/ngx';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    WashCompletedPageRoutingModule,
    SharedModule
  ],
  declarations: [WashCompletedPage],
  providers: [InAppBrowser]
})
export class WashCompletedPageModule {}
