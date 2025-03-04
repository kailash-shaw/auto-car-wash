import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ActivationEnd, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AlertController, ModalController, ToastController  } from '@ionic/angular';
import { HelperService } from '../../services/helper.service';
import { LoyaltyModalComponent } from '../../shared/components/loyalty-modal/loyalty-modal.component';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.page.html',
  styleUrls: ['./checkout.page.scss'],
})
export class CheckoutPage implements OnInit {

  washDetails: any = {};
  userInfo: any;
  dob: any;

  availLoyaltyPoints:boolean = false;

  constructor(
    private router: Router,
    public api: ApiService,
    private route: ActivatedRoute,
    public toastCtrl: ToastController,
    private helperService: HelperService,
    private modalCtrl:ModalController
  ) { 
    /* let carInfo: any = this.router.getCurrentNavigation()?.extras;
    this.washDetails = carInfo.queryParams;

    console.log("this.confirmWashData", this.washDetails) */
  }

  ngOnInit() {

    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);

    /* 
    discount_value_in_percentage: this.discount_value_in_percentage,
      loyalty_type: this.loyalty_type,
      no_of_paid_wash: this.no_of_paid_wash
    */

    this.route.queryParams.subscribe(resp => {

      this.washDetails = JSON.parse(JSON.stringify(resp));

      this.washDetails.carDetails = JSON.parse(resp['carDetails']);
      this.washDetails.extras = JSON.parse(resp['extras']);
      this.washDetails.ownerDetails = JSON.parse(resp['ownerDetails']);
      this.washDetails.wash_type = JSON.parse(resp['wash_type']);
      this.washDetails.cleaners = JSON.parse(resp['cleaners']);
      this.washDetails.is_free_wash =  JSON.parse(resp['is_free_wash']);
      this.washDetails.image =  resp['image'];
      this.washDetails.discount_value_in_percentage = resp['discount_value_in_percentage'];
      this.washDetails.loyalty_type = resp['loyalty_type'];
      this.washDetails.no_of_paid_wash = resp['no_of_paid_wash'];

      this.washDetails.wash_type.sort((a:any, b:any) => a.price - b.price);

      this.washDetails.dob = resp['dob'];
      this.washDetails.orderedProducts = JSON.parse(resp['orderedProducts']);
      this.washDetails.currency = resp['currency'];

      this.washDetails.loyalty_to_zar = resp['loyalty_to_zar'];
      this.washDetails.total_loyalty_points = resp['total_loyalty_points'];

      
      if(this.washDetails.loyalty_type == 1){

        if (this.washDetails.is_free_wash == true) {

          let elgibleForFreeWash = this.washDetails.wash_type.filter((item: any) => item.eligible_for_free_wash);
          let notElgibleForFreeWash = this.washDetails.wash_type.filter((item: any) => !item.eligible_for_free_wash);

          elgibleForFreeWash.sort((a: any, b: any) => a.price - b.price);

          elgibleForFreeWash.map((washType: any, indx: Number) => {
            if (indx == 0) {
              washType.eligible_for_free_wash = true;
            } else {
              washType.eligible_for_free_wash = false;
            }
          })

          notElgibleForFreeWash.sort((a: any, b: any) => a.price - b.price);

          this.washDetails.wash_type = [...elgibleForFreeWash, ...notElgibleForFreeWash]


          


        } else {
          this.washDetails.wash_type.map((washType: any) => {
            washType.eligible_for_free_wash = false;
          })
        }
        
      } else if(this.washDetails.loyalty_type == 2){
        this.washDetails.wash_type.map((washType: any) => {
          washType.eligible_for_free_wash = false;
        })
      }

      this.washDetails.redeemed_loyalty_points = 0;
      

      console.log("ownerDetails: ", this.washDetails)

    })
  }

  getWashPrice(){
    let body_type_id = this.washDetails.body_type_id;
    //let washType = this.washDetails.wash_type.body_types.find((item: any) => item.body_type_id == body_type_id);

    return 0;
    
    /* this.washDetails.wash_type.map((washItem: any) => {
      washType += washItem.bodyTypes[0].price
    })
    
    return washType; */
  }

  getTotalItem(){

    let washTypePrice = 0;
    let addOnPrice = 0;
    let totalPrice = 0;

    this.washDetails.wash_type.map((item: any) => {
      if(item.eligible_for_free_wash){
        if(this.washDetails.loyalty_type == 1){
          washTypePrice += 0;
        } else {
          washTypePrice += Number(item.price);
        }
      } else {
        washTypePrice += Number(item.price);
      }
    })

    this.washDetails.extras.map((item:any) => {
      addOnPrice += Number(item.price);
    })

    if(this.washDetails.loyalty_type == 3){
      if(this.availLoyaltyPoints){
        totalPrice = (washTypePrice + addOnPrice) - this.calculateLoyaltyValue();
      } else {
        totalPrice = (washTypePrice + addOnPrice);
      }
      
    } else if(this.washDetails.loyalty_type == 2) {
      if(this.washDetails.is_free_wash){
        totalPrice = (washTypePrice + addOnPrice) - this.calculateDiscount();
      } else {
        totalPrice = (washTypePrice + addOnPrice);
      }
      
    } else {
      totalPrice = washTypePrice + addOnPrice;
    }

    return totalPrice

  }

  getTotalPriceBeforeRedeemLoyalty(){

    let washTypePrice = 0;
    let addOnPrice = 0;
    let totalPrice = 0;

    this.washDetails.wash_type.map((item: any) => {
      washTypePrice += Number(item.price);
    })

    this.washDetails.extras.map((item:any) => {
      addOnPrice += Number(item.price);
    })

    totalPrice = (washTypePrice + addOnPrice);

    return totalPrice

  }

  async checkout(){

    let extras: any[]  = [];
    if(this.washDetails.extras && this.washDetails.extras.length > 0){
      this.washDetails.extras.map((item: any) => {
        extras.push(item);
      })
    }
    
    let cleaners: any[] = [];
    if(this.washDetails.cleaners && this.washDetails.cleaners.length > 0){
      this.washDetails.cleaners.map((item: any) => {
        cleaners.push({cleaner_id: item.id, description: ""});
      })
    }

    let wash_types: any[]=[];
    if(this.washDetails.wash_type && this.washDetails.wash_type.length > 0){
      this.washDetails.wash_type.map((item: any) => {
        wash_types.push({"wash_type_id": item.id})
      })
    }

    let free_wash_type = this.washDetails.wash_type.find((washItem: any) => washItem.eligible_for_free_wash);
    let free_wash_type_id = null;
    if(free_wash_type){
      free_wash_type_id = free_wash_type.id;
    }

    let isFreeWash = false;
    let loyaltyType;

    if(this.washDetails.loyalty_type == 1){
      if(free_wash_type_id){
        isFreeWash = this.washDetails.is_free_wash;
        loyaltyType = this.washDetails.loyalty_type;
      } else {
        isFreeWash = false;
        loyaltyType = '';
      }
    } else {
      isFreeWash = this.washDetails.is_free_wash;

      if(this.washDetails.loyalty_type == 3){
        if(this.washDetails.redeemed_loyalty_points == 0){
          loyaltyType = '';
        } else {
          loyaltyType = this.washDetails.loyalty_type;
        }
        
      } else {
        loyaltyType = this.washDetails.loyalty_type;
      }

      
    }

    let addwashparams: any = {
      car_id: this.washDetails.car_id,
      /* wash_type_id: this.washDetails.wash_type.id, */
      body_type_id: this.washDetails.carDetails.body_type_id,
      entry_date: this.washDetails.entry_date,
      extras: JSON.stringify(extras),
      cleaners: JSON.stringify(cleaners),
      driver_name: this.washDetails.driverName,
      driver_isd_code: this.washDetails.isd_code,
      driver_phone: this.washDetails.phone,
      is_free_wash: isFreeWash,
      driver_email: this.washDetails.driver_email,
      cwo_id: this.userInfo.cwo_id,
      wash_types: JSON.stringify(wash_types),
      free_wash_type_id: free_wash_type_id,
      image: this.washDetails.image,
      discount_value_in_percentage: this.washDetails.discount_value_in_percentage,
      loyalty_type: loyaltyType,
      no_of_paid_wash: this.washDetails.no_of_paid_wash,
      dob: this.washDetails.dob,
      user_id: this.userInfo.user_id,
      is_new_loyalty:1,
      total_loyalty_points:this.washDetails.total_loyalty_points,
      used_loyalty_point: this.washDetails.redeemed_loyalty_points,
      used_zar_value: this.calculateLoyaltyValue()
    }

    console.log("params ", addwashparams)

   await this.api
      .authApiPostData('cwo/add-car-wash', addwashparams, true)
      .then(async (res: any) => {
        if (res.success == true || res.success == 'true') {
          this.presentToast('Successfully added to queue');

          this.availLoyaltyPoints = false;

          if(this.washDetails.orderedProducts){
            this.submitOrders(res.wash_id);
          } else {
            this.router.navigate([`tabs/cars-queue`]);
          }
          
        }
      },
      (err: any) => {
        this.helperService.showErrorToast(this.helperService.networkError().error);
    });
  }

  async presentToast(msg:any) {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 3000,
      position: 'bottom',
    });

    await toast.present();
  }

  calculateDiscount(){

    let washTypePrice = 0;
    let addOnPrice = 0;
    let totalPrice = 0;

    this.washDetails.wash_type.map((item: any) => {
      washTypePrice += Number(item.price);
    })

    this.washDetails.extras.map((item:any) => {
      addOnPrice += Number(item.price);
    })

    totalPrice =  washTypePrice + addOnPrice;

    let discountOnTotal = totalPrice * (this.washDetails.discount_value_in_percentage/100);

    return discountOnTotal;

    
  }

  async submitOrders(washId: any){


    let _orderedProducts: any[] = [];

    this.washDetails.orderedProducts.orderedProducts.map((prod: any) => {
      _orderedProducts.push({
        other_service_id: prod.id,
        unit_price: prod.price,
        quantity: prod.selectedQty,
        total_price: prod.totalPrice
      })
    })

    

    let data = {
      cwo_id: this.userInfo.cwo_id,
      car_id: this.washDetails.car_id,
      name: this.washDetails.driverName,
      isd_code: this.washDetails.isd_code,
      phone: this.washDetails.phone,
      email: this.washDetails.driver_email,
      wash_id: washId,
      other_services: JSON.stringify(_orderedProducts),
      total_amount: this.washDetails.orderedProducts.totalPrice
    };


    await this.api.authApiPostData('cwo/other-services/add', data, true).then(
      async (res: any) => {
        this.router.navigate([`tabs/cars-queue`]);
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      });
    }

  calculateLoyaltyValue(){
    let discountValue: any = Number(this.washDetails.redeemed_loyalty_points * this.washDetails.loyalty_to_zar).toFixed(2);
    return discountValue;
  }

  async openLoaltyModalCtrl(){

    const loyaltyModal = await this.modalCtrl.create({
      component: LoyaltyModalComponent,
      id: 'splitpaymentwmodal',
      backdropDismiss: false,
      componentProps: {
        washDetails: this.washDetails,
        totalAmount: this.getTotalPriceBeforeRedeemLoyalty(),
        isOtherProduct: false
      }
    })

    loyaltyModal.onDidDismiss().then(modalData => {
      if(modalData.data){

        let localtyData = modalData.data;

        this.washDetails.redeemed_loyalty_points = localtyData.loyalty_points;

        this.availLoyaltyPoints = true;
        
      }
    })

    await loyaltyModal.present();
  }

  calculateMaxDiscount(){
    let discountValue: any = Number(this.washDetails.total_loyalty_points * this.washDetails.loyalty_to_zar).toFixed(2);
    return discountValue;
  }



}
