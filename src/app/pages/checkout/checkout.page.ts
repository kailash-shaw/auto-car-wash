import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-checkout',
  templateUrl: './checkout.page.html',
  styleUrls: ['./checkout.page.scss'],
})
export class CheckoutPage implements OnInit {

  washDetails: any;

  constructor(
    private router: Router,
    public api: ApiService
  ) { 
    let carInfo: any = this.router.getCurrentNavigation()?.extras;

    console.log("carInfo", carInfo)

  }

  ngOnInit() {
  }

}
