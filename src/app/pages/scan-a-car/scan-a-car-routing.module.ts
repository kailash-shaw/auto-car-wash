import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ScanACarPage } from './scan-a-car.page';

const routes: Routes = [
  {
    path: '',
    component: ScanACarPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ScanACarPageRoutingModule {}
