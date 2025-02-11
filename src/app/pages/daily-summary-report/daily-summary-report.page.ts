import { Component, OnInit } from '@angular/core';

import { ApiService } from '../../services/api.service';
import { HelperService } from '../../services/helper.service';

@Component({
  selector: 'app-daily-summary-report',
  templateUrl: './daily-summary-report.page.html',
  styleUrls: ['./daily-summary-report.page.scss'],
})
export class DailySummaryReportPage implements OnInit {

  revenueData: any = {};
  userInfo: any;

  constructor(
    private api: ApiService,
    private helperService: HelperService
  ) { }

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

}
