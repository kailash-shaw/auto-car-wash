import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-car-washed-details',
  templateUrl: './car-washed-details.page.html',
  styleUrls: ['./car-washed-details.page.scss'],
})
export class CarWashedDetailsPage implements OnInit {
  carDetails: any = [];
  userInfo: any;

  urlTypeName: any;
  url: any = 'cwo/car-washed-list';

  constructor(
    private router: Router,
    private api: ApiService,
    public route: ActivatedRoute
  ) {}

  ngOnInit() {}

  ionViewDidEnter(){
    this.load();
  }

  async load() {
    let typeName: any = this.route.snapshot.paramMap.get('type');
    this.urlTypeName = typeName;
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);

    /***:- Load Jobs Data -:***/
    await this.getRevenueList();
  }

  async getRevenueList() {
    let data = {
      cwo_id: this.userInfo.cwo_id,
    };
    await this.api
      .authApiPostData(`${this.url}/${this.urlTypeName}`, data, true)
      .then(
        async (res: any) => {
          this.carDetails = await res.carWashedList;
        },
        (err) => alert('ngOnInit:=>' + JSON.stringify(err))
      );
  }
}
