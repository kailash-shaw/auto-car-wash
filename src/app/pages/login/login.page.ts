import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuController, Platform } from '@ionic/angular';
import {
  InAppBrowser,
  InAppBrowserOptions,
} from '@awesome-cordova-plugins/in-app-browser/ngx';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { HelperService } from '../../services/helper.service';
import { ApiService } from '../../services/api.service';

import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
  res: any;
  keepLogin = true;
  loginErr = {
    errStatus: false,
    msg: '',
  };

  currentUrl: string;
  queryParams: { [key: string]: string };
  private BASE_URL = environment.signupUrl;

  constructor(
    private iab: InAppBrowser,
    private router: Router,
    private menuCtrl: MenuController,
    public api: ApiService,
    private helperService: HelperService,
    public formBuilder: FormBuilder,
    private platform:Platform
  ) {}

  apiUrl = 'cwo/login';
  validationsForm: FormGroup;
  validationMessages = this.helperService.validationMessageLogin();

  async ngOnInit() {
    await this.load();
  }

  async load() {
    this.validationsForm = this.formBuilder.group({
      email: new FormControl(
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern('^[a-z]+[a-z0-9._]+@[a-z]+.[a-z.]{2,5}$'),
        ])
      ),
      password: new FormControl('', Validators.compose([Validators.required])),
    });
  }
  async onSubmit(values: any) {

    values.password = encodeURIComponent(values.password);

    console.log(values);

    await this.api.postApiData(this.apiUrl, values, true).then(
      async (res: any) => {
        if (res.success) {
          localStorage.setItem('userInfo', JSON.stringify(res));
          localStorage.setItem('token', res.token);

          this.router.navigate([`/tabs/dashboard`]);
        } else {
          alert(res.message);
          this.loginErr.errStatus = true;
          this.loginErr.msg = res.message;

          setTimeout(() => {
            this.loginErr.errStatus = false;
          }, 10000);
        }
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }
  ionViewDidEnter() {
    this.menuCtrl.enable(false);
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
    // url = `${url}?amount=${amount}&first_name=${firstName}&last_name=${lastName}&email_address=${emailAddress}&item_name=${item_name}`;

    const browser = this.iab.create(url, '_blank', options);

    browser.on('loadstop').subscribe((event) => {
      console.log('Page loaded: ' + event.url);
      this.currentUrl = event.url; // Store the current URL
      this.queryParams = this.getQueryParams(event.url); // Parse query parameters
    });

    browser.on('exit').subscribe((event) => {
      let paymentStatus: any = this.queryParams['payment'];
      if (paymentStatus == 1) {
        alert('Your registration has been successfully.');
      } else {
        alert('Registration failed.');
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

  openExternalWebpage(){

    if(this.platform.is('ios')){
      //this.iab.create(this.BASE_URL, '_system')
      this.router.navigate(['/sign-up']);
    } else {
      window.open(this.BASE_URL, '_blank');
    }
    
  }
}
