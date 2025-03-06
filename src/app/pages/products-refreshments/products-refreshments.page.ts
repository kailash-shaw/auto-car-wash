import { Component, OnInit, ViewChild, ViewChildren, QueryList } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { phoneNumbers } from '../phone-numbers/phone-numbers';
import { IonSelect, AlertController, ToastController, ModalController } from '@ionic/angular';
import { HelperService } from '../../services/helper.service';
import { SplitPaymentModalComponent } from 'src/app/shared/components/split-payment-modal/split-payment-modal.component';
import { EventService } from 'src/app/services/event.service';

@Component({
  selector: 'app-products-refreshments',
  templateUrl: './products-refreshments.page.html',
  styleUrls: ['./products-refreshments.page.scss'],
})
export class ProductsRefreshmentsPage implements OnInit {

  informationForm: FormGroup;
  phoneNumbers = phoneNumbers;
  isdCodeItem: any;
  @ViewChild('isdcodes', { static: false }) isdcodes: IonSelect;
  selectedTab: any = 'products';
  userInfo: any;
  orderedProducts: any;
  orderDetails: any[] = [];
  orderCurrency: any;
  paymentMode: any = 'cash';

  per_page: any = 20;
  total_viewed: any = 0;
  totalCount: any = 0;

  @ViewChildren('taptoconfirm') taptoconfirm: QueryList<IonSelect>;

  revenueData: any;
  noOrder:boolean = false;

  alertInputs = [
    {
      placeholder: 'Enter 4 digit code',
      attributes: {
        maxlength: 4,
      }
    }
  ];

  paymentMethods: any[]=[];
  enableLoyaltyProgram:boolean = false;
  userLoyaltyPoints: any;

  constructor(
    private formBuilder: FormBuilder,
    private api: ApiService,
    private router: Router,
    private route: ActivatedRoute,
    private helperService: HelperService,
    public alertCtrl: AlertController,
    public toastCtrl: ToastController,
    private modalCtrl: ModalController,
    private eventService: EventService
  ) { 
    this.initialize();
  }

  ngOnInit() {

    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);

    this.informationForm = this.formBuilder.group({
      name: [''],
      phone: [''],
      isdcode: [''],
      email: ['', [Validators.email]]
    });

    

    this.informationForm.patchValue({
      isdcode: '+27'
    })

    this.isdCodeItem = this.informationForm.value.isdcode;
    this.getLoyaltyType();
    this.getPaymentMethods();
  }

  ionViewDidEnter(){
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);
    this.selectedTab = null;
    this.total_viewed = 0;
    this.per_page = 20;
    this.totalCount = 0;
    this.paymentMode = 'cash';
    this.noOrder = false;
    this.orderedProducts = null;

    let _selectedTab = this.route.snapshot.paramMap.get('section');
    this.tabChanged(_selectedTab)
  }

  openisdCodeSelect(){
    this.isdcodes.open();
  }

  onISDCodeChange(evt:any){
    this.isdCodeItem = evt.detail.value;
    this.informationForm.patchValue({
      isdcode: evt.detail.value
    })

  }

  tabChanged(segment: any){

    this.selectedTab = '';
    this.orderDetails = [];
    this.revenueData = null;

    setTimeout(() => {
      this.selectedTab = segment;
      if (segment == 'ordered') {
        this.router.navigate(['tabs//products-refreshments/ordered']);
        this.getOrders(false);
      } else if (segment == 'revenue') {
        this.router.navigate(['tabs//products-refreshments/revenue']);
        this.getRevenueList();
      } else if (segment == 'products') {
        this.router.navigate(['tabs//products-refreshments/products']);
      }
    }, 500)

    
  }

  getOrderedProducts(_orderedProducts: any){
    this.orderedProducts = _orderedProducts;
  }

  async submitOrders(){

    let formValue = this.informationForm.value;

    let _orderedProducts: any[] = [];

    this.orderedProducts.orderedProducts.map((prod: any) => {
      _orderedProducts.push({
        other_service_id: prod.id,
        unit_price: prod.price,
        quantity: prod.selectedQty,
        total_price: prod.totalPrice
      })
    })

    let discountValue: any = 0;


    if(this.orderedProducts.loyaltyPoints){
      if(this.orderedProducts.loyaltyPoints.redeemed_loyalty_points){
        discountValue = Number(this.orderedProducts.loyaltyPoints.redeemed_loyalty_points * this.orderedProducts.loyaltyPoints.loyalty_to_zar).toFixed(2);
      } else {
        this.orderedProducts.loyaltyPoints.redeemed_loyalty_points = 0;
      }
      
    }
   
    let isdCode: any = '';

    if(this.enableLoyaltyProgram){
      if(this.userLoyaltyPoints){
        isdCode = this.userLoyaltyPoints.isd;
      } else {
        isdCode = '';
      }
      
    } else {
      if(formValue.phone){
        isdCode = formValue.isdcode
      } else {
        isdCode = ''
      }
    }

    let _name: any = '';

    if(this.enableLoyaltyProgram){
      if(this.userLoyaltyPoints){
        _name = this.userLoyaltyPoints.name;
      } else {
        _name = '';
      }
      
    } else {
      _name = formValue.name;
    }

    let _phone: any = '';

    if(this.enableLoyaltyProgram){
      if(this.userLoyaltyPoints){
        _phone = this.userLoyaltyPoints.phoneNumber;
      } else {
        _phone = '';
      }
      
    } else {
      _phone = formValue.phone;
    }

    let _email: any = '';
    if(this.enableLoyaltyProgram){
      if(this.userLoyaltyPoints){
        _email = this.userLoyaltyPoints.email;
      } else {
        _email = '';
      }
      
    } else {
      _email = formValue.email;
    }


    
    let data = {
      cwo_id: this.userInfo.cwo_id,
      car_id: '',
      name: _name,
      isd_code: isdCode,
      phone: _phone,
      email: _email,
      wash_id: '',
      other_services: JSON.stringify(_orderedProducts),
      total_amount: this.orderedProducts.priceAfterDiscount,
      is_new_loyalty: 1,
      loyalty_type: this.orderedProducts.loyaltyPoints ? this.orderedProducts.loyaltyPoints.loyalty_type : '',
      total_loyalty_points: this.orderedProducts.loyaltyPoints ? this.orderedProducts.loyaltyPoints.total_loyalty_points : 0,
      used_loyalty_point: this.orderedProducts.loyaltyPoints ? this.orderedProducts.loyaltyPoints.redeemed_loyalty_points : 0,
      used_zar_value: discountValue
    };

    console.log("data ", data);


    await this.api.authApiPostData('cwo/other-services/add', data, true).then(
      async (res: any) => {
        
        this.orderedProducts = null;
        this.informationForm.reset();
        this.informationForm.patchValue({
          isdcode: '+27'
        })
    
        this.isdCodeItem = this.informationForm.value.isdcode;

        this.tabChanged('ordered');


      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      });
  }

  async getOrders(isSamePage?:boolean){

    let isPagePageViewed = this.total_viewed - this.per_page;

    if(isPagePageViewed < 0){
      isPagePageViewed = 0;
    }

    let data = {
      cwo_id: this.userInfo.cwo_id,
      per_page: isSamePage ? this.total_viewed : this.per_page,
      total_viewed: isSamePage ? isPagePageViewed : this.total_viewed
    };

    await this.api.authApiPostData('cwo/other-services/servicesoldlist', data, true).then(
      async (res: any) => {
        this.totalCount = res.count;
        this.orderCurrency = res.currency;
        if(isSamePage){
          this.orderDetails = res.otherServiceList;
          this.total_viewed = res.otherServiceList.length;
        } else {
          this.orderDetails = [...this.orderDetails, ...res.otherServiceList];
          this.total_viewed += res.otherServiceList.length;
        }

        if(this.orderDetails.length > 0) {
          this.noOrder = false;
        } else {
          this.noOrder = true;
        }
        
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      });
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

  /* async confirmPayment(orderId: any){
    let _url = 'cwo/other-services/payment-status-change';
    let data = {
      other_service_report_id: orderId,
      payment_status:1,
      payment_mode: this.paymentMode
    }

    await this.api.authApiPostData(_url, data, true).then(
      async (res: any) => {
        await this.getOrders(true);
        this.paymentMode = 'cash';
        this.noOrder = false;
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  } */

  async confirmPayment(orderedItem: any){

    console.log("orderedItem ", orderedItem)

    if(this.paymentMode == 'cash'){
      orderedItem.cash_amount = orderedItem.total_amount;
      orderedItem.card_amount = 0;
      this.makePayment(orderedItem);
    } else if(this.paymentMode == 'card'){
      orderedItem.cash_amount = 0;
      orderedItem.card_amount = orderedItem.total_amount;
      this.makePayment(orderedItem);
    } else if(this.paymentMode == 'contract'){
      orderedItem.cash_amount = 0;
      orderedItem.card_amount = 0;
      this.makePayment(orderedItem);
    } else if(this.paymentMode == 'eft'){
      orderedItem.cash_amount = 0;
      orderedItem.card_amount = 0;
      this.makePayment(orderedItem);
    } else if(this.paymentMode == 'split'){
      this.openSplitPayModalCtrl(orderedItem)
    }
  }

  async makePayment(orderItem: any){
    /* let _url = 'payment-status/change';
    let data = {
      'wash_id': washItem.id,
      'payment_status': 1,
      'payment_mode': this.paymentMode,
      'card_amount': washItem.card_amount,
      'cash_amount': washItem.cash_amount
    } */

    let _url = 'cwo/other-services/payment-status-change';

    let data = {
      'other_service_report_id': orderItem.id,
      'payment_status':1,
      'payment_mode': this.paymentMode,
      'card_amount': orderItem.card_amount,
      'cash_amount': orderItem.cash_amount
    }

    await this.api.authApiPostData(_url, data, true).then(
      async (res: any) => {
        await this.getOrders(true);
        this.paymentMode = 'cash';
        this.noOrder = false;
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }

  async getRevenueList() {
    let apiurl = 'cwo/other-services/revenue';
    let data = {
      cwo_id: this.userInfo.cwo_id,
    };
    await this.api.authApiPostData(apiurl, data, true).then(
      async (res: any) => {
        this.revenueData = await res;
        console.log('this.revenueData', this.revenueData);

        let todayRevenueInCard = this.revenueData.todayRevenueInCard;
        /* todayRevenueInCard = todayRevenueInCard.replace('R', ''); */

        let todayRevenueInCash = this.revenueData.todayRevenueInCash;
        /* todayRevenueInCash = todayRevenueInCash.replace('R', ''); */

        let todayRevenueInContract = this.revenueData.todayRevenueInContract;
        let todayRevenueInEft = this.revenueData.todayRevenueInEft;

        this.revenueData.totalTodayRevenue = Number(todayRevenueInCash) + Number(todayRevenueInCard) + Number(todayRevenueInContract) + Number(todayRevenueInEft);

        let monthToDateRevenueInCard = this.revenueData.monthToDateRevenueInCard;
        /* monthToDateRevenueInCard = monthToDateRevenueInCard.replace('R', ''); */

        let monthToDateRevenueInCash = this.revenueData.monthToDateRevenueInCash;
        /* monthToDateRevenueInCash = monthToDateRevenueInCash.replace('R', ''); */

        let monthToDateRevenueInContract = this.revenueData.monthToDateRevenueInContract;
        let monthToDateRevenueInEft = this.revenueData.monthToDateRevenueInEft;

        this.revenueData.totalMonthToDateRevenue = Number(monthToDateRevenueInCash) + Number(monthToDateRevenueInCard) + Number(monthToDateRevenueInContract) + Number(monthToDateRevenueInEft);

        let yearToDateRevenueInCard = this.revenueData.yearToDateRevenueInCard;
        /* yearToDateRevenueInCard = yearToDateRevenueInCard.replace('R', ''); */

        let yearToDateRevenueInCash = this.revenueData.yearToDateRevenueInCash
        /* yearToDateRevenueInCash = yearToDateRevenueInCash.replace('R', ''); */

        let yearToDateRevenueInContract = this.revenueData.yearToDateRevenueInContract;

        let yearToDateRevenueInEft = this.revenueData.yearToDateRevenueInEft;

        this.revenueData.totalYearToDateRevenue = Number(yearToDateRevenueInCard) + Number(yearToDateRevenueInCash) + Number(yearToDateRevenueInContract) + Number(yearToDateRevenueInEft);
                
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }

  async cancelOrder(order: any){
    const prompt = await this.alertCtrl.create({
      header: 'Are you sure want to cancel this order?',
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

            console.log(data)

            if(data[0].length == 4){
              await this.confirmCanelWash(order.id, data[0]);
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

  async confirmCanelWash(orderId: any, passwocod: any){

    let url: any = 'cwo/other-services/cancel';

    let data = {
      other_service_report_id: orderId,
      cwo_id: this.userInfo.cwo_id,
      code:passwocod
    }

    //console.log("data ", data);

    await this.api.authApiPostData(url, data, true).then(
      async (res: any) => {
        if(res.success == 1){
          await this.getOrders(true);
          this.noOrder = false;
        }

        this.presentToast(res.message)
        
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

  async openSplitPayModalCtrl(washItem:any){
    const splitModal = await this.modalCtrl.create({
      component: SplitPaymentModalComponent,
      id: 'splitpaymentwmodal',
      backdropDismiss: false,
      componentProps: {
        washItem: washItem,
        currency: this.orderCurrency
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
    
    await this.api.authApiPostData(_url, null, false).then(
      async (res: any) => {
        this.paymentMethods = res.paymentMethods;
        this.paymentMode = this.paymentMethods[0].value
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }

  initialize(){
    this.eventService.getObservable().subscribe((data: any) => {
      if(data.name == 'loyalty'){
        if(data.status == 3){
          this.enableLoyaltyProgram = true;

          if(this.informationForm){
            this.informationForm.controls['phone'].setValidators(Validators.required);
            this.informationForm.controls['phone'].updateValueAndValidity();
          }    

        } else {
          this.enableLoyaltyProgram = false;
        }
      }

      this.userLoyaltyPoints = null;
      this.informationForm.reset();
      this.informationForm.patchValue({
        isdcode: '+27'
      })
      this.isdCodeItem = this.informationForm.value.isdcode;
    })
  }

  async getLoyaltyPoints(){
    let _url = 'cwo/other-services/get-loyalty';
    let data: any = {
      'cwo_id': this.userInfo.cwo_id, 
      'isd_code': this.informationForm.value.isdcode,
      'phone': this.informationForm.value.phone
    };

    let formValue = this.informationForm.value;
    
    await this.api.authApiPostData(_url, data, true).then(
      async (res: any) => {
        this.userLoyaltyPoints = res;

        this.userLoyaltyPoints.phone = `${formValue.isdcode}${formValue.phone}`;
        this.userLoyaltyPoints.name = formValue.name;
        this.userLoyaltyPoints.email = formValue.email;
        this.userLoyaltyPoints.isd = formValue.isdcode;
        this.userLoyaltyPoints.phoneNumber = formValue.phone;

        this.informationForm.reset();
        this.informationForm.patchValue({
          isdcode: '+27'
        })

      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }

  async getLoyaltyType(){
    let _apiURL: any = 'cwo/other-services/status';
    let data: any = {'cwo_id': this.userInfo.cwo_id, 'is_new_loyalty': 1};

    this.userLoyaltyPoints = null;
    this.informationForm.reset();
    this.informationForm.patchValue({
      isdcode: '+27'
    })
    this.isdCodeItem = this.informationForm.value.isdcode;

    await this.api.authApiPostData(_apiURL, data, true).then(
      async (res: any) => {
        if(res.loyalty_type == 3){
          this.enableLoyaltyProgram = true;
          if(this.informationForm){
            this.informationForm.controls['phone'].setValidators(Validators.required);
            this.informationForm.controls['phone'].updateValueAndValidity();
          }    
        } else {
          this.enableLoyaltyProgram = false;
        }
      }
    )
  }

  calculateMaxDiscount(){
    let discountValue: any = Number(this.userLoyaltyPoints.total_loyalty_points * this.userLoyaltyPoints.loyalty_to_zar).toFixed(2);
    return discountValue;
  }


}
