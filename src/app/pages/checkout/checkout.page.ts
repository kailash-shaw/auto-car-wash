import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ActivationEnd, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AlertController, ToastController  } from '@ionic/angular';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.page.html',
  styleUrls: ['./checkout.page.scss'],
})
export class CheckoutPage implements OnInit {

  washDetails: any = {};

  constructor(
    private router: Router,
    public api: ApiService,
    private route: ActivatedRoute,
    public toastCtrl: ToastController
  ) { 
    /* let carInfo: any = this.router.getCurrentNavigation()?.extras;
    this.washDetails = carInfo.queryParams;

    console.log("this.confirmWashData", this.washDetails) */
  }

  ngOnInit() {
    this.route.queryParams.subscribe(resp => {

      this.washDetails = JSON.parse(JSON.stringify(resp))

      this.washDetails.carDetails = JSON.parse(resp['carDetails']);
      this.washDetails.extras = JSON.parse(resp['extras']);
      this.washDetails.ownerDetails = JSON.parse(resp['ownerDetails']);
      this.washDetails.wash_type = JSON.parse(resp['wash_type']);
      this.washDetails.cleaners = JSON.parse(resp['cleaners']);

      console.log("washDetails: ", this.washDetails);

    })
  }

  getWashPrice(){
    let body_type_id = this.washDetails.body_type_id;
    let washType = this.washDetails.wash_type.body_types.find((item: any) => item.body_type_id == body_type_id);
    return washType.price;
  }

  getTotalItem(){

    let washTypePrice = Number(this.getWashPrice());
    let addOnPrice = 0;

    this.washDetails.extras.map((item:any) => {
      addOnPrice += Number(item.price);
    })

    return washTypePrice + addOnPrice

  }

  async checkout(){

    let params = {
      car_id: this.washDetails.car_id,
      wash_type_id: this.washDetails.wash_type.id,
      body_type_id: this.washDetails.carDetails.body_type_id,
      entry_date: this.washDetails.entry_date,
      extras: this.washDetails.extras,
      cleaners: this.washDetails.cleaners
    }

    await this.api
      .authApiPostData('cwo/add-car-wash', params, true)
      .then(async (res: any) => {
        if (res.success == true || res.success == 'true') {
          this.presentToast('Successfully added to queue');
          this.router.navigate([`tabs/cars-queue`]);
        }
      },
      (err: any) => {
        alert('Error:' + JSON.stringify(err));
        this.presentToast('Error while storing file.');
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
