import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, ActivationEnd, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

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
    private route: ActivatedRoute
  ) { 
    /* let carInfo: any = this.router.getCurrentNavigation()?.extras;
    this.washDetails = carInfo.queryParams;

    console.log("this.confirmWashData", this.washDetails) */
  }

  ngOnInit() {
    this.route.queryParams.subscribe(resp => {
      console.log("query params: ", resp);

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

  checkout(){

  }

}
