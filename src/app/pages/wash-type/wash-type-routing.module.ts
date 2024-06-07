import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { WashTypePage } from './wash-type.page';

const routes: Routes = [
  {
    path: '',
    component: WashTypePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class WashTypePageRoutingModule {}
