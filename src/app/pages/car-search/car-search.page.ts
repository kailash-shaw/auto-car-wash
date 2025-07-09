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
import { SplitPaymentModalComponent } from 'src/app/shared/components/split-payment-modal/split-payment-modal.component';

@Component({
  selector: 'app-car-search',
  templateUrl: './car-search.page.html',
  styleUrls: ['./car-search.page.scss'],
})
export class CarSearchPage implements OnInit {
  carDetails: any = [];
  userInfo: any;
  searchTerm: string = '';
  urlTypeName: any;
  typeName: any;
  url: any = 'cwo/car-search-list';
  searchResult: boolean = false;
  carsInQueueCount: any = 0;
  searchedCarDetails: any[]=[];
  paymentMode: any = 'cash';

  statuses: any[] = [
    /* { id: 0, name: 'In-Queue' },
    { id: 1, name: 'Started' },
    { id: 2, name: 'Drying' },
    { id: 3, name: 'Completed' }, */
  ];

  //@ViewChild('taptoconfirm', { static: false }) taptoconfirm: IonSelect;
  @ViewChildren('taptoconfirm') taptoconfirm: QueryList<IonSelect>;
  private BASE_URL = environment.printurl;

  currency: any = 'R';
  paymentMethods: any[]=[];

  constructor(
    private router: Router,
    private api: ApiService,
    public route: ActivatedRoute,
    public alertCtrl: AlertController,
    public toastCtrl: ToastController,
    private helperService: HelperService,
    private iab: InAppBrowser,
    private platform:Platform,
    private modalCtrl: ModalController
  ) {}

  ngOnInit() {
    this.typeName = this.route.snapshot.paramMap.get('type');
    this.searchTerm = this.typeName;
  }

  ionViewDidEnter() {
    this.searchResult = false;
    this.searchedCarDetails = [];
    this.getPaymentMethods();
    this.getAllWashStatuses();
    this.load();

  }

  async load() {
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);

    /***:- Load Jobs Data -:***/
    await this.getCarDetailList(this.typeName);
  }

  async getCarDetailList(search_term: any) {
    let data = {
      cwo_id: this.userInfo.cwo_id,
      search_term,
    };
    await this.api.authApiPostData(`${this.url}`, data, true).then(
      async (res: any) => {
        this.currency = await res.currency;
        this.carDetails = await res.carList;
        // this.carsInQueueCount = await res.carsInQueueCount;

        this.carDetails.map((item: any) => {
          item.previousStatusId = item.status_id
        })
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }

  async onChangeStatus(carItem: any) {
    console.log(carItem);

    setTimeout(() => {
      carItem.status_id = carItem.previousStatusId;
    });

    if(carItem.payment_status_id == 0){
      if(carItem.is_free_wash){
        if(carItem.extras.length > 0 || carItem.wash_types.length > 1){
          const prompt = await this.alertCtrl.create({
            header: 'Remember to confirm payment if you haven’t.',
            buttons: [
              {
                text: 'OK',
                role: 'cancel',
                cssClass: 'secondary',
                handler: (data) => {
                  carItem.status_id = 3;
                  this.changeStatus(carItem);
                },
              }
              
            ],
            backdropDismiss: false,
          });
          await prompt.present();
        } else {
          this.changeStatus(carItem);
        }
        
      } else {
        if(carItem.status_id == 3){
          const prompt = await this.alertCtrl.create({
            header: 'Remember to confirm payment if you haven’t.',
            buttons: [
              {
                text: 'OK',
                role: 'cancel',
                cssClass: 'secondary',
                handler: (data) => {
                  carItem.status_id = 3;
                  this.changeStatus(carItem);
                },
              }
              
            ],
            backdropDismiss: false,
          });
          await prompt.present();
        } else {
          this.changeStatus(carItem);
        }
        
      }
      
    } else {
      this.changeStatus(carItem);
    }
  }

  async changeStatus(carItem: any){

    if(carItem.is_free_wash && carItem.extras.length == 0){

      let _url = 'payment-status/change';
      let data = {
        'wash_id': carItem.id,
        'payment_status': 1,
        'payment_mode': 'cash '
      }

      await this.api.authApiPostData(_url, data, true).then(
        async (res: any) => {

          let _url = 'wash-status/change';
          let data = {
            wash_id: carItem.id,
            status: 3,
          }

          await this.api.authApiPostData(_url, data, true).then(
            async (res: any) => {
              this.load();
            },
            (err) => {
              this.helperService.showErrorToast(this.helperService.networkError().error)
            }
          );
          
        },
        (err) => {
          this.helperService.showErrorToast(this.helperService.networkError().error)
        }
      );


    } else {
      let _url = 'wash-status/change';
      let data = {
        wash_id: carItem.id,
        status: carItem.status_id,
      }

      await this.api.authApiPostData(_url, data, true).then(
        async (res: any) => {
          this.load();
        },
        (err) => {
          this.helperService.showErrorToast(this.helperService.networkError().error)
        }
      );
    }

    
  }

  async getItems(value: any) {
    const val = value;
    this.searchedCarDetails = [];
    await this.getCarDetailList(val);
  }

  filterItems(ev: any) {
    const val = ev.target.value;
    if (val.length >= 2) {
      this.getSearchList(val.trim().toLowerCase());
    } else {
      this.searchedCarDetails = [];
      this.searchResult = false;
      return;
    }
  }

  async getSearchList(search_term: any) {
    let data = {
      cwo_id: this.userInfo.cwo_id,
      search_term,
    };
    await this.api.authApiPostData(`${this.url}`, data, true).then(
      async (res: any) => {
        this.searchedCarDetails = await res.carList;
        if (this.searchedCarDetails.length > 0) {
          this.searchResult = false;
        } else {
          this.searchResult = true;
        }
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

  
  async getAllWashStatuses(){

    let _url = 'carwash-all-status';
    let data = {}

    await this.api.authApiPostData(_url, data, true).then(
      async (res: any) => {
        this.statuses = res.washAllStatus;
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

  async confirmPayment(washItem: any){

    if(this.paymentMode == 'cash'){
      washItem.cash_amount = washItem.total_amount;
      washItem.card_amount = 0;
      this.makePayment(washItem);
    } else if(this.paymentMode == 'card'){
      washItem.cash_amount = 0;
      washItem.card_amount = washItem.total_amount;
      this.makePayment(washItem);
    } else if(this.paymentMode == 'contract'){
      washItem.cash_amount = 0;
      washItem.card_amount = 0;
      this.makePayment(washItem);
    } else if(this.paymentMode == 'eft'){
      washItem.cash_amount = 0;
      washItem.card_amount = 0;
      this.makePayment(washItem);
    } else if(this.paymentMode == 'split'){
      this.openSplitPayModalCtrl(washItem)
    }
  }

  async makePayment(washItem: any){
    let _url = 'payment-status/change';
    let data = {
      'wash_id': washItem.id,
      'payment_status': 1,
      'payment_mode': this.paymentMode,
      'card_amount': washItem.card_amount,
      'cash_amount': washItem.cash_amount
    }

    await this.api.authApiPostData(_url, data, true).then(
      async (res: any) => {
        await this.getCarDetailList(this.searchTerm);
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }

  async cancelWash(wash: any){
    const prompt = await this.alertCtrl.create({
      header: 'Are you sure want to cancel this wash?',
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
            await this.confirmCanelWash(wash);
          },
        },
      ],
      backdropDismiss: false,
    });
    await prompt.present();
  }

  async confirmCanelWash(wash: any){

    let _url = 'wash-status/cancel';
    let data = {
      wash_id: wash.id,
      is_new_loyalty: 1
    }

    await this.api.authApiPostData(_url, data, true).then(
      async (res: any) => {
        this.presentToast(res.message)
        await this.getCarDetailList(this.typeName);
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

  disableCancleBtn(wash:any){
    if(wash.status_id == 0){
      return false
    }

    return true;
  }

  async presentToast(msg:any) {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 3000,
      position: 'bottom',
    });

    await toast.present();
  }

  getCustomService(washItem: any){

    if(washItem.extras.length > 0){

      let serviceName: any = "";

      washItem.extras.map((item: any, indx: number) => {
        serviceName += `${item.optional_extra}${indx == washItem.extras.length-1 ? '' : ', '}`
      })

      return serviceName;
    }

    return null;
  }

  getAssignedCleaners(washItem: any){
    if(washItem.cleaners.length > 0){

      let cleanerName: any = "";

      washItem.cleaners.map((item: any, indx: number) => {
        cleanerName += `${item.name}${indx == washItem.cleaners.length-1 ? '' : ', '}`
      })

      return cleanerName;
    }

    return null;
  }

  openConfirmPaymentOption(indx: any){
    setTimeout(() => {
      this.taptoconfirm.forEach((element, index) => {
        if(index == indx){
          element.open()
        }
      });
    }, 500)
  }

  printWash(washItem: any){
    let printPageLink = `${this.BASE_URL}${washItem.id}`;

    if(this.platform.is('ios')){
      this.iab.create(printPageLink, '_system')
    } else {
      window.open(printPageLink, '_blank');
    }

  }

  disabledPayment(car: any){
    if(car.payment_status_id == 1){
      return true;
    } else if(car.is_free_wash){
      if(car.total_amount > 0){
        return false;
      }

      return true;
    }

    return false
  }

  getCall(washItem: any){
    if(washItem.isd_code && washItem.co_phone){
      return `${washItem.isd_code}${washItem.co_phone}`
    }
    return null
  }

  disableStatus(car:any, stasusItem:any){
    let isDisable:boolean = false;

    if(stasusItem.id == 0){
      isDisable = true;
    } else {
      if(car.status_id == 0){
        if(stasusItem.id == 1){
          isDisable = false;
        } else if(stasusItem.id == 2){
          isDisable = true;
        } else if(stasusItem.id == 5){
          isDisable = true;
        }
      } else if(car.status_id == 1){
        if(stasusItem.id == 1){
          isDisable = true;
        } else if(stasusItem.id == 2){
          isDisable = false;
        } else if(stasusItem.id == 5){
          isDisable = true;
        }
      } else if(car.status_id == 2){
        if(stasusItem.id == 1){
          isDisable = true;
        } else if(stasusItem.id == 2){
          isDisable = true;
        } else if(stasusItem.id == 5){
          isDisable = true;
        }
      } else if(car.status_id == 3) {
        if(stasusItem.id == 1){
          isDisable = true;
        } else if(stasusItem.id == 2){
          isDisable = true;
        } else if(stasusItem.id == 5){
          isDisable = false;
        }
      } else if(car.status_id == 5) {
        if(stasusItem.id == 1){
          isDisable = true;
        } else if(stasusItem.id == 2){
          isDisable = true;
        } else if(stasusItem.id == 3){
          isDisable = true;
        }
      }
    }
    return isDisable
  }

  async openModalCtrl(car:any){
    const imageModal = await this.modalCtrl.create({
      component: ImageViewerModalComponent,
      componentProps: {
        car_registration_no: car.car_registration_no,
        image: car.image
      }
    })

    await imageModal.present();
  }

  calculateDiscount(quueItem: any){
    return quueItem.wash_amount * (quueItem.discount_value_in_percentage/100);
  }

  async openSplitPayModalCtrl(washItem:any){
    const splitModal = await this.modalCtrl.create({
      component: SplitPaymentModalComponent,
      id: 'splitpaymentwmodal',
      backdropDismiss: false,
      componentProps: {
        washItem: washItem,
        currency: this.currency
      }
    })

    splitModal.onDidDismiss().then(modalData => {
      if(modalData.data){

        let splitAmount = modalData.data;
        washItem.cash_amount = splitAmount.cash_amount;
        washItem.card_amount = splitAmount.card_amount;

        this.makePayment(washItem);
      }
    })

    await splitModal.present();
  }

  async getPaymentMethods(){
    let _url = 'cwo/payment-methods';
    

    await this.api.authApiPostData(_url, false).then(
      async (res: any) => {
        this.paymentMethods = res.paymentMethods;
        this.paymentMode = this.paymentMethods[0].value
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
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
}
