import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ProductsRefreshmentsPage } from './products-refreshments.page';

const routes: Routes = [
  {
    path: '',
    component: ProductsRefreshmentsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ProductsRefreshmentsPageRoutingModule {}
