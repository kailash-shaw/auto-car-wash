import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ActivationEnd, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AlertController, ToastController  } from '@ionic/angular';
import { HelperService } from '../../services/helper.service';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.page.html',
  styleUrls: ['./checkout.page.scss'],
})
export class CheckoutPage implements OnInit {

  washDetails: any = {};
  userInfo: any;

  constructor(
    private router: Router,
    public api: ApiService,
    private route: ActivatedRoute,
    public toastCtrl: ToastController,
    private helperService: HelperService
  ) { 
    /* let carInfo: any = this.router.getCurrentNavigation()?.extras;
    this.washDetails = carInfo.queryParams;

    console.log("this.confirmWashData", this.washDetails) */
  }

  ngOnInit() {

    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);

    this.route.queryParams.subscribe(resp => {

      this.washDetails = JSON.parse(JSON.stringify(resp));

      this.washDetails.carDetails = JSON.parse(resp['carDetails']);
      this.washDetails.extras = JSON.parse(resp['extras']);
      this.washDetails.ownerDetails = JSON.parse(resp['ownerDetails']);
      this.washDetails.wash_type = JSON.parse(resp['wash_type']);
      this.washDetails.cleaners = JSON.parse(resp['cleaners']);
      this.washDetails.is_free_wash =  JSON.parse(resp['is_free_wash']);
      this.washDetails.image =  JSON.parse(resp['image']);

      this.washDetails.wash_type.sort((a:any, b:any) => a.price - b.price);

      if(this.washDetails.is_free_wash){
        this.washDetails.wash_type.map((washType: any, indx:Number) => {
          if(indx == 0){
            washType.is_free_wash = true;
          } else {
            washType.is_free_wash = false;
          }
          
        })
      }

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

    this.washDetails.wash_type.map((item: any) => {
      if(item.is_free_wash){
        washTypePrice += 0;
      } else {
        washTypePrice += Number(item.price);
      }
    })

    let addOnPrice = 0;

    this.washDetails.extras.map((item:any) => {
      addOnPrice += Number(item.price);
    })

    return washTypePrice + addOnPrice;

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

    let free_wash_type = this.washDetails.wash_type.find((washItem: any) => washItem.is_free_wash);
    let free_wash_type_id = null;
    if(free_wash_type){
      free_wash_type_id = free_wash_type.id;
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
      is_free_wash: this.washDetails.is_free_wash,
      driver_email: this.washDetails.driver_email,
      cwo_id: this.userInfo.cwo_id,
      wash_types: JSON.stringify(wash_types),
      free_wash_type_id: free_wash_type_id,
      image: this.washDetails.carDetails.image
    }

    console.log("params ", addwashparams)

    await this.api
      .authApiPostData('cwo/add-car-wash', addwashparams, true)
      .then(async (res: any) => {
        if (res.success == true || res.success == 'true') {
          this.presentToast('Successfully added to queue');
          this.router.navigate([`tabs/cars-queue`]);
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

  

}
