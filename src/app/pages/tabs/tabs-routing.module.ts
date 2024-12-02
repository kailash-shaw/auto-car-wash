import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { TabsPage } from './tabs.page';

const routes: Routes = [
  {
    path: '',
    component: TabsPage,
    children: [
      {
        path: '',
        pathMatch: 'full',
        /* redirectTo: 'wash-type', */
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        loadChildren: () =>
          import('../dashboard/dashboard.module').then(
            (m) => m.DashboardPageModule
          ),
      },
      {
        path: 'profile',
        loadChildren: () =>
          import('../profile/profile.module').then((m) => m.ProfilePageModule),
      },
      {
        path: 'cars-washed',
        loadChildren: () =>
          import('../cars-washed/cars-washed.module').then(
            (m) => m.CarsWashedPageModule
          ),
      },
      {
        path: 'revenue-generated',
        loadChildren: () =>
          import('../revenue-generated/revenue-generated.module').then(
            (m) => m.RevenueGeneratedPageModule
          ),
      },
      {
        path: 'car-washed-details/:type',
        loadChildren: () =>
          import('../car-washed-details/car-washed-details.module').then(
            (m) => m.CarWashedDetailsPageModule
          ),
      },
      {
        path: 'car-search/:type',
        loadChildren: () =>
          import('../car-search/car-search.module').then(
            (m) => m.CarSearchPageModule
          ),
      },
      {
        path: 'car-search',
        loadChildren: () =>
          import('../car-search/car-search.module').then(
            (m) => m.CarSearchPageModule
          ),
      },
      {
        path: 'manual-entry',
        loadChildren: () =>
          import('../manual-entry/manual-entry.module').then(
            (m) => m.ManualEntryPageModule
          ),
      },

      {
        path: 'scan-a-car/:type',
        loadChildren: () =>
          import('../scan-a-car/scan-a-car.module').then(
            (m) => m.ScanACarPageModule
          ),
      },

      {
        path: 'cars-queue',
        loadChildren: () =>
          import('../cars-queue/cars-queue.module').then(
            (m) => m.CarsQueuePageModule
          ),
      },

      {
        path: 'profile-image',
        loadChildren: () =>
          import('../profile-image/profile-image.module').then(
            (m) => m.ProfileImagePageModule
          ),
      },

      {
        path: 'wash-type',
        loadChildren: () =>
          import('../wash-type/wash-type.module').then(
            (m) => m.WashTypePageModule
          ),
      },
      {
        path: 'driver-details',
        loadChildren: () =>
          import('../driver-details/driver-details.module').then(
            (m) => m.DriverDetailsPageModule
          ),
      },
      {
        path: 'checkout',
        loadChildren: () =>
          import('../checkout/checkout.module').then(
            (m) => m.CheckoutPageModule
          ),
      },
      {
        path: 'terms',
        loadChildren: () => import('../terms/terms.module').then( m => m.TermsPageModule)
      },
      {
        path: 'contacts',
        loadChildren: () => import('../contacts/contacts.module').then( m => m.ContactsPageModule)
      },
      {
        path: 'wash-completed',
        loadChildren: () => import('../wash-completed/wash-completed.module').then( m => m.WashCompletedPageModule)
      },
      {
        path: 'reviews',
        loadChildren: () => import('../reviews/reviews.module').then( m => m.ReviewsPageModule)
      },
      {
        path: 'daily-summary-report',
        loadChildren: () => import('../daily-summary-report/daily-summary-report.module').then( m => m.DailySummaryReportPageModule)
      },
      {
        path: 'products-refreshments/:section',
        loadChildren: () => import('../products-refreshments/products-refreshments.module').then( m => m.ProductsRefreshmentsPageModule)
      },
      {
        path: 'my-bookings',
        loadChildren: () => import('../my-bookings/my-bookings.module').then( m => m.MyBookingsPageModule)
      }
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class TabsPageRoutingModule {}
