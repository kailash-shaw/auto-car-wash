import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { LogOutDirective } from './directives/log-out.directive';
import { SafeHtmlPipe } from './pipes/safe-html.pipe';

import { AccordianComponent } from './components/accordian/accordian.component';
import { ImageViewerModalComponent } from './components/image-viewer-modal/image-viewer-modal.component';

@NgModule({
  declarations: [LogOutDirective, SafeHtmlPipe, AccordianComponent, ImageViewerModalComponent],

  imports: [CommonModule, IonicModule],
  // entryComponents: [ImageViewerComponent],
  exports: [
    LogOutDirective,
    SafeHtmlPipe,
    AccordianComponent,
    CommonModule,
    IonicModule,
    ImageViewerModalComponent
  ],
})
export class SharedModule {}
