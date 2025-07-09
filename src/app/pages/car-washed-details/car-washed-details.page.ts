import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { environment } from '../../../environments/environment';
import { HelperService } from '../../services/helper.service';
import {
  InAppBrowser,
  InAppBrowserOptions,
} from '@awesome-cordova-plugins/in-app-browser/ngx';
import { Platform, ToastController } from '@ionic/angular';

@Component({
  selector: 'app-car-washed-details',
  templateUrl: './car-washed-details.page.html',
  styleUrls: ['./car-washed-details.page.scss'],
})
export class CarWashedDetailsPage implements OnInit {
  carDetails: any = [];
  userInfo: any;

  urlTypeName: any;
  url: any = 'cwo/car-washed-list';

  private BASE_URL = environment.printurl;

  currency: any = 'R';

  constructor(
    private router: Router,
    private api: ApiService,
    public route: ActivatedRoute,
    private helperService: HelperService,
    private iab: InAppBrowser,
    private platform:Platform,
    private toastCtrl:ToastController
  ) {}

  ngOnInit() {}

  ionViewDidEnter(){
    this.load();
  }

  async load() {
    let typeName: any = this.route.snapshot.paramMap.get('type');
    this.urlTypeName = typeName;
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);

    /***:- Load Jobs Data -:***/
    await this.getRevenueList();
  }

  async getRevenueList() {
    let data = {
      cwo_id: this.userInfo.cwo_id,
    };
    await this.api
      .authApiPostData(`${this.url}/${this.urlTypeName}`, data, true)
      .then(
        async (res: any) => {
          this.currency = await res.currency;
          this.carDetails = await res.carWashedList;
        },
        (err) => {
          this.helperService.showErrorToast(this.helperService.networkError().error)
        }
      );
  }

  getCall(washItem: any){
    if(washItem.isd_code && washItem.co_phone){
      return `${washItem.isd_code}${washItem.co_phone}`
    }
    return null
  }

  getAssignedCleaners(washItem: any){
    if(washItem.cleaners && washItem.cleaners.length > 0){

      let cleanerName: any = "";

      washItem.cleaners.map((item: any, indx: number) => {
        cleanerName += `${item.name}${indx == washItem.cleaners.length-1 ? '' : ', '}`
      })

      return cleanerName;
    }

    return null;
  }

  printWash(washItem: any){
    let printPageLink = `${this.BASE_URL}${washItem.id}`;
    if(this.platform.is('ios')){
      this.iab.create(printPageLink, '_system')
    } else {
      window.open(printPageLink, '_blank');
    }
  }

  calculateDiscount(quueItem: any){
    return quueItem.wash_amount * (quueItem.discount_value_in_percentage/100);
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

  async presentToast(msg:any) {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 3000,
      position: 'bottom',
    });

    await toast.present();
  }
}
