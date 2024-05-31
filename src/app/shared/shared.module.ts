import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { LogOutDirective } from './directives/log-out.directive';
import { SafeHtmlPipe } from './pipes/safe-html.pipe';

import { AccordianComponent } from './components/accordian/accordian.component';

@NgModule({
  declarations: [LogOutDirective, SafeHtmlPipe, AccordianComponent],

  imports: [CommonModule, IonicModule],
  // entryComponents: [ImageViewerComponent],
  exports: [
    LogOutDirective,
    SafeHtmlPipe,
    AccordianComponent,
    CommonModule,
    IonicModule,
  ],
})
export class SharedModule {}
