import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { MenuController, Platform, AlertController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { environment } from '../../../environments/environment';
import { EventService } from 'src/app/services/event.service';
import { HelperService } from '../../services/helper.service';
import { filter } from 'rxjs';
import {
  InAppBrowser,
  InAppBrowserOptions,
} from '@awesome-cordova-plugins/in-app-browser/ngx';

import { FirebaseX } from '@awesome-cordova-plugins/firebase-x/ngx';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
})
export class DashboardPage implements OnInit {
  searchResult: boolean = false;
  carDetails: any = [];
  userInfo: any;
  url: any = 'cwo/car-search-list';
  
  searchTerm: string = '';
  dashBoardData: any;
  userPermissions: any[]=[];

  private BASE_URL_RENEW = environment.paymenturl;
  private BASE_URL_BILLING = environment.billingurl;

  has_SCAN_A_CAR:boolean = false;
  has_MANUAL_ENTRY:boolean = false;
  has_CARS_IN_QUEUE:boolean = false;
  has_NUM_CAR_WASHED:boolean = false;
  has_REVENUE_GENERATED:boolean = false;
  has_DAILY_SUMMARY_REPORT:boolean = false;
  has_PRODUCT_REFRESHMENT:boolean = false;
  has_PREBOOKING:Boolean = false;

  private appVersion: any = '1.8.10';
  appUpdateNotificationMsg: any = "";
  fcm_token: any;

  constructor(
    private router: Router,
    private menuCtrl: MenuController,
    private api: ApiService,
    private eventService: EventService,
    private helperService: HelperService,
    private platform: Platform,
    private alertController: AlertController,
    private iab: InAppBrowser,
    private firebaseX:FirebaseX
  ) {

    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe((event) => {
      let evnt = event as NavigationEnd;
      if(evnt.url == '/tabs/dashboard'){
        this.onInit();
      }
    })

  }

  ngOnInit() {
    
  }

  /* ionViewDidEnter() {
    this.onInit();
  } */


  onInit(){
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);
    this.menuCtrl.enable(true);
    this.searchTerm = '';
    this.carDetails = [];
    this.searchResult = false;
    this.getPermissions();
    this.getProductRefreshmentStatus();
    
  }

  navigateToPage(toPage: any) {
    setTimeout(() => {
      this.router.navigate(['tabs/' + `${toPage}`]);
    }, 500);
  }

  async getSearchList(search_term: any) {
    let data = {
      cwo_id: this.userInfo.cwo_id,
      search_term,
    };
    await this.api.authApiPostData(`${this.url}`, data, true).then(
      async (res: any) => {
        this.carDetails = await res.carList;
        if (this.carDetails.length > 0) {
          this.searchResult = false;
        } else {
          this.searchResult = true;
        }
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      });
  }

  getItems(val: any) {
    console.log(val);
    this.router.navigate(['tabs/car-search/' + `${val}`]);
  }

  filterItems(ev: any) {
    const val = ev.target.value;
    if (val.length >= 2) {
      this.getSearchList(val.trim().toLowerCase());
    } else {
      this.carDetails = [];
      this.searchResult = false;
      return;
    }
  }

  async getPermissions(){
    

    let _apiURL: any = 'cwo/user-permissions';
    let data: any = {'user_id': this.userInfo.user_id}

    await this.api.authApiPostData(_apiURL, data, true).then(
      async (res: any) => {

        this.dashBoardData = res;
        

        let userPermissions = res.userPermissions;
        if(userPermissions.length > 0){
          let SCAN_A_CAR = userPermissions.find((permission: any) => permission.short_key == 'scan_a_car');
          let MANUAL_ENTRY = userPermissions.find((permission: any) => permission.short_key == 'manual_entry');
          let CARS_IN_QUEUE = userPermissions.find((permission: any) => permission.short_key == 'cars_in_the_queue');
          let NUM_CAR_WASHED = userPermissions.find((permission: any) => permission.short_key == 'number_of_cars_washed');
          let REVENUE_GENERATED = userPermissions.find((permission: any) => permission.short_key == 'revenue_generated');
          let DAILY_SUMMARY_REPORT = userPermissions.find((permission: any) => permission.short_key == 'daily_summary_report');
          
          this.has_SCAN_A_CAR = SCAN_A_CAR ? SCAN_A_CAR.status : true;
          this.has_MANUAL_ENTRY = MANUAL_ENTRY ? MANUAL_ENTRY.status  : true;
          this.has_CARS_IN_QUEUE = CARS_IN_QUEUE ? CARS_IN_QUEUE.status  : true;
          this.has_NUM_CAR_WASHED = NUM_CAR_WASHED ? NUM_CAR_WASHED.status  : true;
          this.has_REVENUE_GENERATED = REVENUE_GENERATED ? REVENUE_GENERATED.status  : true;
          this.has_DAILY_SUMMARY_REPORT = DAILY_SUMMARY_REPORT ? DAILY_SUMMARY_REPORT.status : true;

        } else {

          this.has_SCAN_A_CAR = true;
          this.has_MANUAL_ENTRY = true;
          this.has_CARS_IN_QUEUE = true;
          this.has_CARS_IN_QUEUE = true;
          this.has_NUM_CAR_WASHED = true;
          this.has_REVENUE_GENERATED = true;
          this.has_DAILY_SUMMARY_REPORT = true;

        }

        this.eventService.publishData({
          name: 'permissions',
          userPermissions: userPermissions,
          isActive: res.subscription_status == 'Inactive' ? false : true
        });

        let _appVersion;

        if(this.platform.is('android')){
          _appVersion = res.app_version_android;
        } else if(this.platform.is('ios')){
          _appVersion = res.app_version_ios;
        }

        if(this.appVersion != _appVersion){
          this.openUpdateAlert(res.version_notification_message)
        }

        this.generatePushToken();
               
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      });
  }

  navigateToPayNow(){

    let renewLink: any;

    if(this.dashBoardData.is_bill_generated == 1){
      renewLink = `${this.BASE_URL_BILLING}${this.userInfo.cwo_account_no}&invoice_id=${this.dashBoardData.invoice_id}&total_subscription_amount=${this.dashBoardData.total_subscription_amount}&total_whatsapp_amount=${this.dashBoardData.total_whatsapp_amount}`
    } else {
      renewLink = `${this.BASE_URL_RENEW}${this.userInfo.cwo_account_no}`
    }

    if(this.platform.is('ios')){
      this.iab.create(renewLink, '_system')
    } else {
      window.open(renewLink, '_blank');
    }
  }


  async openUpdateAlert(msg:any){
    const alert = await this.alertController.create({
      header: msg,
      buttons: [
        {
          text: 'Later',
          role: 'cancel',
          handler: async (data) => {
            
          }
        },
        {
          text: 'Update Now',
          handler: async (data) => {
            if(this.platform.is('android')){
              window.open('https://play.google.com/store/apps/details?id=com.autoclickcarwash.bo', '_blank')
            }
          }
        }
      ],
      backdropDismiss: false
    });

    await alert.present();  

  }

  async getProductRefreshmentStatus(){
    let _apiURL: any = 'cwo/other-services/status';
    let data: any = {'cwo_id': this.userInfo.cwo_id, 'is_new_loyalty': 1};

    await this.api.authApiPostData(_apiURL, data, true).then(
      async (res: any) => {

        this.has_PRODUCT_REFRESHMENT = res.otherServiceStatus == 1 ? true : false;
        this.has_PREBOOKING = res.allow_prebooking == 1 ? true : false;

        this.eventService.publishData({
          name: 'productrefreshment',
          status: this.has_PRODUCT_REFRESHMENT
        });

        this.eventService.publishData({
          name: 'prebooking',
          status: this.has_PREBOOKING
        });

        this.eventService.publishData({
          name: 'loyalty',
          status: res.loyalty_type
        });
      }
    )

  }

  async generatePushToken(){

    let _apiurl = 'cwo/user/update-fcm';

    if(this.platform.is('android')){
      
      this.firebaseX.getToken().then(_token => {
        let payload = {
          user_id: this.userInfo.user_id,
          fcm_token: _token
        }

       this.fcm_token = _token;

        //alert(JSON.stringify(_token));

        this.api.authApiPostData(_apiurl, payload, false).then((res: any) => {})

      })
    } else {
      this.firebaseX.getAPNSToken().then(_token => {
        
        let payload = {
          user_id: this.userInfo.user_id,
          fcm_token: _token
        }

        this.api.postApiData(_apiurl, payload, false).then((res: any) => {})

      })
    }
  }

  downloadInvoice(invoice_download_link: any){
    window.location.href = invoice_download_link
  }
}
