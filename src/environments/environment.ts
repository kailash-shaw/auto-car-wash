// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  /* url: 'https://autoclick.karmickdev.com/public/api/', */
  url: 'https://autoclickpartnersapp.com/api/',

  /* paymenturl: 'https://autoclick.karmickdev.com/public/payment/renew?account_no=', */
  paymenturl: 'https://autoclickpartnersapp.com/payment/renew?account_no=',

  /* printurl: 'https://autoclick.karmickdev.com/wash-details/print?wash_id=', */
  printurl: 'https://autoclickpartnersapp.com/wash-details/print?wash_id=',

  /* signupUrl: 'https://autoclick.karmickdev.com/public/payment' */
  signupUrl: 'https://autoclickpartnersapp.com/payment',

  /* billingurl: 'https://autoclick.karmickdev.com/billing?account_no=' */
  billingurl: 'https://autoclickpartnersapp.com/billing?account_no='
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
