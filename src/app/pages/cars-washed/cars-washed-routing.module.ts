import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { CarsWashedPage } from './cars-washed.page';

const routes: Routes = [
  {
    path: '',
    component: CarsWashedPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CarsWashedPageRoutingModule {}
