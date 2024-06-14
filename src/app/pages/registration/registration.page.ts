import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PayfastService } from '../../services/payfast.service';
import {
  InAppBrowser,
  InAppBrowserOptions,
} from '@awesome-cordova-plugins/in-app-browser/ngx';

import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-registration',
  templateUrl: './registration.page.html',
  styleUrls: ['./registration.page.scss'],
})
export class RegistrationPage implements OnInit {
  currentUrl: string;
  queryParams: { [key: string]: string };

  constructor(
    private router: Router,
    private payfastService: PayfastService,
    private iab: InAppBrowser,
    private api: ApiService
  ) {}

  ngOnInit() {
    // this.getPayment({});
  }

  async getPayment(data: any) {
    await this.api.authApiPostData(``, data, true).then(
      async (res: any) => {
        //
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

  initiatePayment() {
    alert(45);
    const paymentData = {
      merchant_id: '10929733',
      merchant_key: 'tbon07h58pouh',
      return_url: 'http://localhost/fastpay/return.php',
      cancel_url: 'your_cancel_url',
      notify_url: 'http://localhost/fastpay/return.php',
      amount: '100.00',
      item_name: 'Test Item',
      item_description: 'Test Description',
    };

    this.payfastService.createPayment(paymentData).subscribe((response) => {
      const browser = this.iab.create(response, '_blank', {
        location: 'no',
        clearcache: 'yes',
        clearsessioncache: 'yes',
        toolbar: 'no',
      });

      browser.on('loadstop').subscribe((event) => {
        if (event.url.includes('http://localhost/fastpay/return.php')) {
          browser.close();
        }
      });
    });
  }

  goToPage(page: any) {
    this.router.navigate(['/' + `${page}`]);
  }

  openWebpage(url: string) {
    //  let options = `location=yes, closebuttoncaption=X, closebuttoncolor=#FFFFFF, hidden=yes,hideurlbar=yes,toolbarcolor=#DB222A`;

    const options: InAppBrowserOptions = {
      location: 'yes',

      hideurlbar: 'yes',
      clearcache: 'yes',
      clearsessioncache: 'yes',
      toolbar: 'yes',
      closebuttoncaption: 'Close',
      closebuttoncolor: '#FFFFFF',
      toolbarcolor: '#0054e9',
      hidenavigationbuttons: 'yes',
      zoom: 'no',
      hardwareback: 'no',
      mediaPlaybackRequiresUserAction: 'no',
      shouldPauseOnSuspend: 'no',
      fullscreen: 'yes',
    };

    let amount = 10;
    let firstName = 'Kailash';
    let lastName = 'Shaw';
    let emailAddress = 'kailash@yopmail.com';
    let item_name = 'item name';
    url = `${url}?amount=${amount}&first_name=${firstName}&last_name=${lastName}&email_address=${emailAddress}&item_name=${item_name}`;

    alert(url);
    const browser = this.iab.create(url, '_blank', options);

    browser.on('loadstop').subscribe((event) => {
      console.log('Page loaded: ' + event.url);
      this.currentUrl = event.url; // Store the current URL
      this.queryParams = this.getQueryParams(event.url); // Parse query parameters
    });

    browser.on('exit').subscribe((event) => {
      let paymentStatus: any = this.queryParams['payment'];
      if (paymentStatus == 1) {
        alert('Payment successfully.');
      } else {
        alert('Payment failed.');
      }
    });
  }

  getQueryParams(url: string): { [key: string]: string } {
    const params: { [key: string]: string } = {};
    const parser = document.createElement('a');
    parser.href = url;
    const query = parser.search.substring(1);
    const vars = query.split('&');
    for (const param of vars) {
      const pair = param.split('=');
      params[pair[0]] = decodeURIComponent(pair[1]);
    }
    return params;
  }
}
