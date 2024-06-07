import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PayfastService } from '../../services/payfast.service';
import { InAppBrowser } from '@awesome-cordova-plugins/in-app-browser/ngx';

@Component({
  selector: 'app-registration',
  templateUrl: './registration.page.html',
  styleUrls: ['./registration.page.scss'],
})
export class RegistrationPage implements OnInit {
  constructor(
    private router: Router,
    private payfastService: PayfastService,
    private iab: InAppBrowser
  ) {}

  ngOnInit() {}
  initiatePayment() {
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
}
