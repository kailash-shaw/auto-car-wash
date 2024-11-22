import { Component, OnInit, ViewChild, ViewChildren, QueryList } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { phoneNumbers } from '../phone-numbers/phone-numbers';
import { IonSelect, AlertController, ToastController } from '@ionic/angular';
import { HelperService } from '../../services/helper.service';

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
  ]

  constructor(
    private formBuilder: FormBuilder,
    private api: ApiService,
    private router: Router,
    private route: ActivatedRoute,
    private helperService: HelperService,
    public alertCtrl: AlertController,
    public toastCtrl: ToastController,
  ) { }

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

    let data = {
      cwo_id: this.userInfo.cwo_id,
      car_id: '',
      name: formValue.name,
      isd_code: formValue.phone ? formValue.isdcode : '',
      phone: formValue.phone,
      email: formValue.email,
      wash_id: '',
      other_services: JSON.stringify(_orderedProducts),
      total_amount: this.orderedProducts.totalPrice
    };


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

  async confirmPayment(orderId: any){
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

        this.revenueData.totalTodayRevenue = Number(todayRevenueInCash) + Number(todayRevenueInCard) + Number(todayRevenueInContract);

        let monthToDateRevenueInCard = this.revenueData.monthToDateRevenueInCard;
        /* monthToDateRevenueInCard = monthToDateRevenueInCard.replace('R', ''); */

        let monthToDateRevenueInCash = this.revenueData.monthToDateRevenueInCash;
        /* monthToDateRevenueInCash = monthToDateRevenueInCash.replace('R', ''); */

        let monthToDateRevenueInContract = this.revenueData.monthToDateRevenueInContract;

        this.revenueData.totalMonthToDateRevenue = Number(monthToDateRevenueInCash) + Number(monthToDateRevenueInCard) + Number(monthToDateRevenueInContract);

        let yearToDateRevenueInCard = this.revenueData.yearToDateRevenueInCard;
        /* yearToDateRevenueInCard = yearToDateRevenueInCard.replace('R', ''); */

        let yearToDateRevenueInCash = this.revenueData.yearToDateRevenueInCash
        /* yearToDateRevenueInCash = yearToDateRevenueInCash.replace('R', ''); */

        let yearToDateRevenueInContract = this.revenueData.yearToDateRevenueInContract;

        this.revenueData.totalYearToDateRevenue = Number(yearToDateRevenueInCard) + Number(yearToDateRevenueInCash) + Number(yearToDateRevenueInContract);
                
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

}
