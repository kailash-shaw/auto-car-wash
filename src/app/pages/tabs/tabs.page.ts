import { Component, OnInit } from '@angular/core';
import { MenuController } from '@ionic/angular';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss'],
})
export class TabsPage implements OnInit {

  currentTab: any = 'dashboard';

  constructor(
    private menuCtrl: MenuController
  ) { }

  ngOnInit() {
  }

  openMenu(){
    this.menuCtrl.open();
  }

  setCurrentTab(ev: any){
    this.currentTab = ev.tab
  }

}
