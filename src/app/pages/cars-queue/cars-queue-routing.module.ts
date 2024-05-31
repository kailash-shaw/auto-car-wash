import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CarsQueuePage } from './cars-queue.page';

const routes: Routes = [
  {
    path: '',
    component: CarsQueuePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CarsQueuePageRoutingModule {}
