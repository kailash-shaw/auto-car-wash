import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';

// import { Router, ActivatedRoute } from '@angular/router';

// import { MenuController, LoadingController } from '@ionic/angular';

import { HelperService } from '../../services/helper.service';

@Component({
  selector: 'app-revenue-generated',
  templateUrl: './revenue-generated.page.html',
  styleUrls: ['./revenue-generated.page.scss'],
})
export class RevenueGeneratedPage implements OnInit {
  revenueData: any = [];
  userInfo: any;

  url: any = 'cwo/total-revenue';

  constructor(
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
        let todayRevenueInCard = this.revenueData.todayRevenueInCard;
        let todayRevenueInCash = this.revenueData.todayRevenueInCash;
        let todayRevenueInContract = this.revenueData.todayRevenueInContract;
        let todayRevenueInEft = this.revenueData.todayRevenueInEft;

        console.log(" todayRevenueInEFT ", todayRevenueInEft)

        this.revenueData.totalTodayRevenue = Number(todayRevenueInCash) + Number(todayRevenueInCard) + Number(todayRevenueInContract) + Number(todayRevenueInContract) + Number(todayRevenueInEft);

        console.log("totalTodayRevenue ", this.revenueData.totalTodayRevenue);

        let monthToDateRevenueInCard = this.revenueData.monthToDateRevenueInCard;
        let monthToDateRevenueInCash = this.revenueData.monthToDateRevenueInCash;
        let monthToDateRevenueInContract = this.revenueData.monthToDateRevenueInContract;
        let monthToDateRevenueInEFT = this.revenueData.monthToDateRevenueInEft;

        this.revenueData.totalMonthToDateRevenue = Number(monthToDateRevenueInCash) + Number(monthToDateRevenueInCard) + Number(monthToDateRevenueInContract) + Number(monthToDateRevenueInEFT);

        let yearToDateRevenueInCard = this.revenueData.yearToDateRevenueInCard;
        let yearToDateRevenueInCash = this.revenueData.yearToDateRevenueInCash
        let yearToDateRevenueInContract = this.revenueData.yearToDateRevenueInContract;
        let yearToDateRevenueInEFT = this.revenueData.yearToDateRevenueInEft;

        this.revenueData.totalYearToDateRevenue = Number(yearToDateRevenueInCard) + Number(yearToDateRevenueInCash) + Number(yearToDateRevenueInContract) + Number(yearToDateRevenueInEFT);
                
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }
}
