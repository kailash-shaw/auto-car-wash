import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ScanACarPageRoutingModule } from './scan-a-car-routing.module';
import { ScanACarPage } from './scan-a-car.page';
import { BarcodeScanner } from '@awesome-cordova-plugins/barcode-scanner/ngx';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ScanACarPageRoutingModule,
  ],
  providers: [
    BarcodeScanner,
  ],
  declarations: [ScanACarPage]
})
export class ScanACarPageModule {}
