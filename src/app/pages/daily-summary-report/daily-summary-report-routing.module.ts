import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DailySummaryReportPage } from './daily-summary-report.page';

const routes: Routes = [
  {
    path: '',
    component: DailySummaryReportPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DailySummaryReportPageRoutingModule {}
