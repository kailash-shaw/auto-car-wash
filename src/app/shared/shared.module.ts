import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { LogOutDirective } from './directives/log-out.directive';
import { SafeHtmlPipe } from './pipes/safe-html.pipe';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { AccordianComponent } from './components/accordian/accordian.component';
import { ImageViewerModalComponent } from './components/image-viewer-modal/image-viewer-modal.component';
import { ProductRefreshmentComponent } from './components/product-refreshment/product-refreshment.component';
import { SplitPaymentModalComponent } from './components/split-payment-modal/split-payment-modal.component';
import { LoyaltyModalComponent } from './components/loyalty-modal/loyalty-modal.component';

@NgModule({
  declarations: [
    LogOutDirective, 
    SafeHtmlPipe, 
    AccordianComponent, 
    ImageViewerModalComponent, 
    ProductRefreshmentComponent, 
    SplitPaymentModalComponent,
    LoyaltyModalComponent
  ],

  imports: [CommonModule, IonicModule, FormsModule, ReactiveFormsModule],
  // entryComponents: [ImageViewerComponent],
  exports: [
    LogOutDirective,
    SafeHtmlPipe,
    AccordianComponent,
    CommonModule,
    IonicModule,
    ImageViewerModalComponent,
    ProductRefreshmentComponent,
    FormsModule, 
    ReactiveFormsModule,
    SplitPaymentModalComponent,
    LoyaltyModalComponent
  ],
})
export class SharedModule {}
