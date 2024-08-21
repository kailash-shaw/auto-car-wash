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
}
