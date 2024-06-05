import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuController } from '@ionic/angular';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
})
export class DashboardPage implements OnInit {
  constructor(private router: Router, private menuCtrl: MenuController) {}

  ngOnInit() {}

  ionViewDidEnter() {
    this.menuCtrl.enable(true);
  }

  navigateToPage(toPage: any) {
    setTimeout(() => {
      this.router.navigate(['tabs/' + `${toPage}`]);
    }, 500);
  }

  getItems(ev: any) {
    const val = ev.target.value;

    if (val.length >= 3) {
      setTimeout(() => {
        this.router.navigate(['tabs/car-search/' + `${val}`]);
      }, 2000);
    } else {
      return;
    }
    if (val && val.trim() !== '') {
      /*this.jobsData = this.jobsData.filter((item) => {
        return item.name.toLowerCase().indexOf(val.toLowerCase()) > -1;
      });*/
    } else {
      // this.listData();
    }
  }
}
