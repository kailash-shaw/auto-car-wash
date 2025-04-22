import { Component, OnInit } from '@angular/core';

import { ApiService } from '../../services/api.service';
import { HelperService } from '../../services/helper.service';
import { EventService } from 'src/app/services/event.service';

@Component({
  selector: 'app-daily-summary-report',
  templateUrl: './daily-summary-report.page.html',
  styleUrls: ['./daily-summary-report.page.scss'],
})
export class DailySummaryReportPage implements OnInit {

  revenueData: any = {};
  revenueDataOtherProducts: any = {};
  userInfo: any;
  has_PRODUCT_REFRESHMENT:boolean = false;

  constructor(
    private api: ApiService,
    private helperService: HelperService,
    private eventService: EventService
  ) { 
    //this.initialize();
  }

  ngOnInit() {
  }

  ionViewDidEnter(){
    this.load();
  }

  async load() {
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);

    /***:- Load Jobs Data -:***/
    await this.getRevenueList();
    this.getDailySummaryReportOtherServiecs();
  }

  async getRevenueList() {
    let data = {
      cwo_id: this.userInfo.cwo_id,
    };
    await this.api.authApiPostData('cwo/daily-summary-report', data, true).then(
      async (res: any) => {
        this.revenueData = await res;

        this.revenueData.totalTodayRevenue = Number(this.revenueData.todayRevenueInCash) + Number(this.revenueData.todayRevenueInCard) + Number(this.revenueData.todayRevenueInContract) + Number(this.revenueData.todayRevenueInEft);
        
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }

  async getDailySummaryReportOtherServiecs(){
    let data = {
      cwo_id: this.userInfo.cwo_id,
    };
    await this.api.authApiPostData('cwo/other-services/daily-summary-report', data, true).then(
      async (res: any) => {
        this.revenueDataOtherProducts = await res;

        this.has_PRODUCT_REFRESHMENT = res.is_product_refreshment == 1 ? true : false;

        this.revenueDataOtherProducts.totalTodayRevenue = Number(this.revenueDataOtherProducts.revenueInCashOtherProducts) + Number(this.revenueDataOtherProducts.revenueInCardOtherProducts) + Number(this.revenueDataOtherProducts.revenueInContractOtherProducts) + Number(this.revenueDataOtherProducts.revenueInEftOtherProducts);
        
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }

  /* initialize(){
    this.eventService.getObservable().subscribe((data: any) => {

      console.log("data.status ", data.status);

      if(data.name == 'productrefreshment'){
        this.has_PRODUCT_REFRESHMENT = data.status;
      }
    })
  } */

}
