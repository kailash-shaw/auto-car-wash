import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
})
export class DashboardPage implements OnInit {
  searchResult: boolean = false;
  carDetails: any = [];
  userInfo: any;
  url: any = 'cwo/car-search-list';
  
  searchTerm: string = '';
  dashBoardData: any;

  private BASE_URL = environment.paymenturl;

  constructor(
    private router: Router,
    private menuCtrl: MenuController,
    private api: ApiService
  ) {}

  ngOnInit() {
    

    
  }

  ionViewDidEnter() {
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);
    this.menuCtrl.enable(true);
    this.searchTerm = '';
    this.carDetails = [];
    this.searchResult = false;

    console.log(this.userInfo);

    this.getPermissions();
  }

  navigateToPage(toPage: any) {
    setTimeout(() => {
      this.router.navigate(['tabs/' + `${toPage}`]);
    }, 500);
  }

  async getSearchList(search_term: any) {
    let data = {
      cwo_id: this.userInfo.cwo_id,
      search_term,
    };
    await this.api.authApiPostData(`${this.url}`, data, true).then(
      async (res: any) => {
        this.carDetails = await res.carList;
        if (this.carDetails.length > 0) {
          this.searchResult = false;
        } else {
          this.searchResult = true;
        }
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

  getItems(val: any) {
    console.log(val);
    this.router.navigate(['tabs/car-search/' + `${val}`]);
  }

  filterItems(ev: any) {
    const val = ev.target.value;
    if (val.length >= 2) {
      this.getSearchList(val.trim().toLowerCase());
    } else {
      this.carDetails = [];
      this.searchResult = false;
      return;
    }
  }

  async getPermissions(){
    console.log(this.userInfo)

    let _apiURL: any = 'cwo/user-permissions';
    let data: any = {'user_id': this.userInfo.user_id}

    await this.api.authApiPostData(_apiURL, data, true).then(
      async (res: any) => {

        this.dashBoardData = res;

        console.log(res);
       
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

  navigateToPayNow(){
    console.log(this.userInfo)

    let renewLink = `${this.BASE_URL}${this.userInfo.cwo_account_no}`

    window.open(renewLink, '_blank');
  }
}
