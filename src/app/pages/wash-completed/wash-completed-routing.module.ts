import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { WashCompletedPage } from './wash-completed.page';

const routes: Routes = [
  {
    path: '',
    component: WashCompletedPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class WashCompletedPageRoutingModule {}
