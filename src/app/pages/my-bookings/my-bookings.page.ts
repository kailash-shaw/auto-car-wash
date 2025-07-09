import { Component, OnInit, ViewChild, ViewChildren, QueryList } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AlertController, ToastController, IonSelect, Platform, ModalController  } from '@ionic/angular';
import { environment } from '../../../environments/environment';
import { HelperService } from '../../services/helper.service';
import {
  InAppBrowser,
  InAppBrowserOptions,
} from '@awesome-cordova-plugins/in-app-browser/ngx';

import { ImageViewerModalComponent } from 'src/app/shared/components/image-viewer-modal/image-viewer-modal.component';
import { LaunchNavigator } from '@awesome-cordova-plugins/launch-navigator/ngx';

@Component({
  selector: 'app-my-bookings',
  templateUrl: './my-bookings.page.html',
  styleUrls: ['./my-bookings.page.scss'],
})
export class MyBookingsPage implements OnInit {

  userInfo: any;
  preBookingCount: any = 0;
  preBookingList: any[]=[];
  noBooking:boolean = false;
  private PRINT_URL = environment.printurl;

  alertInputs = [
    {
      placeholder: 'Enter 4 digit code',
      attributes: {
        maxlength: 4,
      }
    }
  ]

  currency: any = 'R';

  constructor(
    private router: Router,
    private api: ApiService,
    public route: ActivatedRoute,
    public alertCtrl: AlertController,
    public toastCtrl: ToastController,
    private helperService: HelperService,
    private iab: InAppBrowser,
    private platform:Platform,
    private modalCtrl: ModalController,
    private launchNavigator: LaunchNavigator,
  ) { }

  ngOnInit() {
  }

  ionViewDidEnter(){
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);

    this.getMyBookings();
  }

  async getMyBookings(){

    let _url = "cwo/prebooking/list";

    let data = {
      cwo_id: this.userInfo.cwo_id,
    };
    await this.api.authApiPostData(_url, data, true).then(
      (resp: any) => {
        console.log("resp ", resp);
        this.preBookingList = resp.preBookingList;
        this.preBookingCount = resp.preBookingCount;
        this.currency = resp.currency;

        if(this.preBookingList.length > 0){
          this.noBooking = false;
        } else {
          this.noBooking = true;
        }
      }
    )
  }

  getCall(carItem: any){
    if(carItem.isd_code && carItem.phone_no){
      return `${carItem.isd_code}${carItem.phone_no}`
    }
    return null
  }

  printWash(washItem: any){
    let printPageLink = `${this.PRINT_URL}${washItem.id}`;
    if(this.platform.is('ios')){
      this.iab.create(printPageLink, '_system')
    } else {
      window.open(printPageLink, '_blank');
    }
  }

  async confirmWash(washItem:any){
    let _url = "cwo/prebooking/accept";

    let data = {
      prebooking_id: washItem.id,
      user_id: this.userInfo.user_id
    };

    await this.api.authApiPostData(_url, data, true).then(
      (resp: any) => {
        washItem.status_id = 7;
      }
    )
  }

  async startWash(washItem:any){
    let _url = "cwo/prebooking/start";

    let data = {
      prebooking_id: washItem.id,
      user_id: this.userInfo.user_id
    };

    await this.api.authApiPostData(_url, data, true).then(
      (resp: any) => {
        this.presentToast('Successfully added to queue');
        this.router.navigate([`tabs/cars-queue`]);
      }
    )
  }

  async presentToast(msg:any) {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 3000,
      position: 'bottom',
    });

    await toast.present();
  }

  async cancelPrebooking(wash: any){
    const prompt = await this.alertCtrl.create({
      header: 'Are you sure want to cancel this prebooking?',
      buttons: [
        {
          text: 'No',
          role: 'cancel',
          cssClass: 'secondary',
          handler: (data) => {},
        },
        {
          text: 'Yes',
          handler: async (data) => {

            if(data[0].length == 4){
              await this.confirmCanelPrebooking(wash, data[0]);
            } else {
              this.presentToast('Please add 4 digit code')
            }            

          }
        },
      ],

      inputs: this.alertInputs,
      backdropDismiss: false,
    });
    await prompt.present();
  }

  async confirmCanelPrebooking(washItem: any, code: any){
    let _url = "cwo/prebooking/decline";

    let data = {
      prebooking_id: washItem.id,
      user_id: this.userInfo.user_id,
      code: code,
      is_new_loyalty:1
    };

    await this.api.authApiPostData(_url, data, true).then(
      (resp: any) => {
        this.presentToast(resp.message)
        this.getMyBookings();
      }
    )
  }

  navigateThere(carWashCenterItem: any){        
    if(this.platform.is("android")){
      this.launchNavigator.navigate([carWashCenterItem.lat, carWashCenterItem.long], {app: this.launchNavigator.APP.GOOGLE_MAPS})

    } else if(this.platform.is('ios')){
      this.launchNavigator.navigate([carWashCenterItem.lat, carWashCenterItem.long])
    }
  }

  getWhatsapp(washItem: any){
    if(washItem.isd_code && washItem.co_phone){

      let countryCode = washItem.isd_code;
      countryCode = countryCode.replace('+', '');

      return `${countryCode}${washItem.co_phone}`
    }
    return null
  }

  async shareReceipt(washItem: any){
    let url = 'cwo/email-receipt';
    let data = {wash_id: washItem.id};
    await this.api.authApiPostData(url, data, false).then(
      async (resp: any) => {
        this.presentToast(resp.message)

      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }

  calculateDiscount(quueItem: any){
    return quueItem.amount * (quueItem.discount_value_in_percentage/100);
  }

  
}
