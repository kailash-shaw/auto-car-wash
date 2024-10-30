import { Component, OnInit } from '@angular/core';
import { MenuController } from '@ionic/angular';
import { EventService } from 'src/app/services/event.service';

@Component({
  selector: 'app-tabs',
  templateUrl: './tabs.page.html',
  styleUrls: ['./tabs.page.scss'],
})
export class TabsPage implements OnInit {

  currentTab: any = 'dashboard';
  isSubscriptionActive:boolean = false;;

  constructor(
    private menuCtrl: MenuController,
    private eventService: EventService
  ) { }

  ngOnInit() {
    this.initTab();
  }

  openMenu(){
    this.menuCtrl.open();
  }

  setCurrentTab(ev: any){
    this.currentTab = ev.tab
  }

  initTab(){
    this.eventService.getObservable().subscribe((data: any) => {
      if(data.name == 'permissions'){
        this.isSubscriptionActive = data.isActive;
      }
      
    })
  }

}
