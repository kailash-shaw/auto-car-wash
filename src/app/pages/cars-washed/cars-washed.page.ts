import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { HelperService } from '../../services/helper.service';

@Component({
  selector: 'app-cars-washed',
  templateUrl: './cars-washed.page.html',
  styleUrls: ['./cars-washed.page.scss'],
})
export class CarsWashedPage implements OnInit {
  revenueData: any = [];
  userInfo: any;

  url: any = 'cwo/total-car-washed';

  constructor(
    private router: Router, 
    private api: ApiService,
    private helperService: HelperService
  ) {}

  ngOnInit() {}

  ionViewDidEnter(){
    this.load();
  }

  async load() {
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);

    /***:- Load Jobs Data -:***/
    await this.getRevenueList();
  }

  async getRevenueList() {
    let data = {
      cwo_id: this.userInfo.cwo_id,
    };
    await this.api.authApiPostData(`${this.url}`, data, true).then(
      async (res: any) => {
        this.revenueData = await res;
        console.log('this.revenueData', this.revenueData);
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }

  gotoDetail(type: any) {
    this.router.navigate([`tabs/car-washed-details/${type}`]);
  }
}
