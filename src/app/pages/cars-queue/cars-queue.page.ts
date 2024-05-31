import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-cars-queue',
  templateUrl: './cars-queue.page.html',
  styleUrls: ['./cars-queue.page.scss'],
})
export class CarsQueuePage implements OnInit {
  carDetails: any = [];
  userInfo: any;

  urlTypeName: any;
  url: any = 'cwo/cars-in-queue';

  carsInQueueCount: any = 0;

  constructor(
    private router: Router,
    private api: ApiService,
    public route: ActivatedRoute
  ) {}

  async ngOnInit() {
    await this.load();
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
        this.carDetails = await res.carsInQueueList;
        this.carsInQueueCount = await res.carsInQueueCount;
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }
}
