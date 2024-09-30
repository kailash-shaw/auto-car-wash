import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { DailySummaryReportgitPageRoutingModule } from './daily-summary-reportgit-routing.module';

import { DailySummaryReportgitPage } from './daily-summary-reportgit.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    DailySummaryReportgitPageRoutingModule
  ],
  declarations: [DailySummaryReportgitPage]
})
export class DailySummaryReportgitPageModule {}
