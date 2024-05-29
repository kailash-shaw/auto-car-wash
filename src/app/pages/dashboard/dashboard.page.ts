import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuController } from '@ionic/angular';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
})
export class DashboardPage implements OnInit {

  constructor(
    private router:Router,
    private menuCtrl:MenuController
  ) { }

  ngOnInit() {
  }

  ionViewDidEnter(){
    this.menuCtrl.enable(true);
  }

  navigateToPage(toPage:any){
    setTimeout(() => {
      this.router.navigate(['tabs/'+`${toPage}`])
    }, 500)
    
  }

  

}
