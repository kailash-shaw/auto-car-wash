import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { DailySummaryReportPageRoutingModule } from './daily-summary-report-routing.module';

import { DailySummaryReportPage } from './daily-summary-report.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    DailySummaryReportPageRoutingModule
  ],
  declarations: [DailySummaryReportPage]
})
export class DailySummaryReportPageModule {}
