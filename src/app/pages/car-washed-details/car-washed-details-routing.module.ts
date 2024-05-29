import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CarWashedDetailsPage } from './car-washed-details.page';

const routes: Routes = [
  {
    path: '',
    component: CarWashedDetailsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CarWashedDetailsPageRoutingModule {}
