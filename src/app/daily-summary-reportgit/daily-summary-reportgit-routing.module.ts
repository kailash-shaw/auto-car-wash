import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { DailySummaryReportgitPage } from './daily-summary-reportgit.page';

const routes: Routes = [
  {
    path: '',
    component: DailySummaryReportgitPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class DailySummaryReportgitPageRoutingModule {}
