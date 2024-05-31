import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';

// import { Router, ActivatedRoute } from '@angular/router';

// import { MenuController, LoadingController } from '@ionic/angular';

@Component({
  selector: 'app-revenue-generated',
  templateUrl: './revenue-generated.page.html',
  styleUrls: ['./revenue-generated.page.scss'],
})
export class RevenueGeneratedPage implements OnInit {
  revenueData: any = [];
  userInfo: any;

  url: any = 'cwo/total-revenue';

  constructor(private api: ApiService) {}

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
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }
}
