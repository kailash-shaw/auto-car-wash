import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PayfastService } from '../../services/payfast.service';
import {
  InAppBrowser,
  InAppBrowserOptions,
} from '@awesome-cordova-plugins/in-app-browser/ngx';

import { ApiService } from '../../services/api.service';
import { HelperService } from '../../services/helper.service';

import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';

@Component({
  selector: 'app-registration',
  templateUrl: './registration.page.html',
  styleUrls: ['./registration.page.scss'],
})
export class RegistrationPage implements OnInit {
  loginErr: any = {
    errStatus: false,
    msg: '',
    color: 'success',
  };

  currentUrl: string;
  queryParams: { [key: string]: string };
  userInfo: any;
  apiUrl: any = 'cwo/register';
  validationsForm: FormGroup;
  validationMessages = this.helperService.validationCWORegister();

  constructor(
    private helperService: HelperService,
    private formBuilder: FormBuilder,
    private router: Router,
    private payfastService: PayfastService,
    private iab: InAppBrowser,
    private api: ApiService
  ) {}

  ngOnInit() {
    this.validationsForm = this.formBuilder.group({
      cwo_name: new FormControl('', Validators.compose([Validators.required])),
      cwo_company: new FormControl(
        '',
        Validators.compose([Validators.required])
      ),
      cwo_business_details: new FormControl(
        '',
        Validators.compose([Validators.required])
      ),
      allow_prebooking: new FormControl(true),
      cwo_email: new FormControl(
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern('^[a-z]+[a-z0-9._]+@[a-z]+.[a-z.]{2,5}$'),
        ])
      ),
      cwo_phone: new FormControl(
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern('[0-9]{10}'),
        ])
      ),
      address_line_1: new FormControl(
        '',
        Validators.compose([Validators.required])
      ),
      address_line_2: new FormControl('', Validators.compose([])),

      password: new FormControl('', Validators.compose([Validators.required])),
    });
  }

  async ionViewDidEnter() {
    this.validationsForm.reset();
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

  async formDataOnly(values: any) {
    if (this.validationsForm.valid) {
      values.allow_prebooking = values.allow_prebooking == true ? 1 : 0;
      await this.api.authApiPostData(this.apiUrl, values, true).then(
        async (res: any) => {
          if (res.success) {
            alert('Your registration has been successful registered.');
            this.router.navigateByUrl('/login', {
              state: {},
            });
            return;
          } else {
            const errData = res.data;
            this.loginErr.errStatus = true;
            this.loginErr.color = 'danger';
            this.loginErr.msg = 'error';
            setTimeout(() => {
              this.loginErr.errStatus = false;
            }, 30000);
          }
        },
        (err) => alert('form data upload error: ' + JSON.stringify(err))
      );
    } else {
      return this.markFormGroupTouched(this.validationsForm);
    }
  }

  private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach((control) => {
      control.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }
}
