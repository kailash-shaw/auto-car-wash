import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EventService } from './services/event.service';
import { Platform } from '@ionic/angular';
import { SplashScreen } from '@awesome-cordova-plugins/splash-screen/ngx';
import { FirebaseX } from '@awesome-cordova-plugins/firebase-x/ngx';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent {
  public appPages = [
    { title: 'Dashboard', url: '/tabs/dashboard', icon: 'mail' },
    { title: 'Scan a Car', url: '', icon: 'paper-plane' },
    { title: 'Manual Entry', url: '', icon: 'heart' },
    { title: 'Search for a car/Status Update', url: '', icon: 'trash' },
    {
      title: 'Revenue Generated',
      url: '/tabs/revenue-generated',
      icon: 'warning',
    },
    { title: 'Contact Support', url: '', icon: 'trash' },
    { title: 'Reviews', url: '', icon: 'trash' },
    { title: 'Terms & Conditions', url: '', icon: 'trash' },
    { title: 'Logout', url: '', icon: 'trash' },
  ];

  userInfo: any;

  has_SCAN_A_CAR:boolean = false;
  has_MANUAL_ENTRY:boolean = false;
  has_CARS_IN_QUEUE:boolean = false;
  has_NUM_CAR_WASHED:boolean = false;
  has_REVENUE_GENERATED:boolean = false;
  has_DAILY_SUMMARY_REPORT:boolean = false;
  has_PRODUCT_REFRESHMENT:boolean = false;
  has_PREBOOKING:boolean = false;
  hasSubscription:boolean = false;

  constructor(
    private router: Router,
    private eventService: EventService,
    private platform: Platform,
    private splashScreen:SplashScreen,
    private firebaseX:FirebaseX
  ) {
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);
    this.initializeApp();
  }

  initializeApp(){

    this.eventService.getObservable().subscribe((data: any) => {

      let userData: any = localStorage.getItem('userInfo');
      this.userInfo = JSON.parse(userData);

      if (data.name == 'permissions') {
        let userPermissions = data.userPermissions;
        if (userPermissions.length > 0) {
          let SCAN_A_CAR = userPermissions.find((permission: any) => permission.short_key == 'scan_a_car');
          let MANUAL_ENTRY = userPermissions.find((permission: any) => permission.short_key == 'manual_entry');
          let CARS_IN_QUEUE = userPermissions.find((permission: any) => permission.short_key == 'cars_in_the_queue');
          let NUM_CAR_WASHED = userPermissions.find((permission: any) => permission.short_key == 'number_of_cars_washed');
          let REVENUE_GENERATED = userPermissions.find((permission: any) => permission.short_key == 'revenue_generated');
          let DAILY_SUMMARY_REPORT = userPermissions.find((permission: any) => permission.short_key == 'daily_summary_report');

          this.has_SCAN_A_CAR = SCAN_A_CAR ? SCAN_A_CAR.status : true;
          this.has_MANUAL_ENTRY = MANUAL_ENTRY ? MANUAL_ENTRY.status : true;
          this.has_CARS_IN_QUEUE = CARS_IN_QUEUE ? CARS_IN_QUEUE.status : true;
          this.has_NUM_CAR_WASHED = NUM_CAR_WASHED ? NUM_CAR_WASHED.status : true;
          this.has_REVENUE_GENERATED = REVENUE_GENERATED ? REVENUE_GENERATED.status : true;
          this.has_DAILY_SUMMARY_REPORT = DAILY_SUMMARY_REPORT ? DAILY_SUMMARY_REPORT.status : true;

        } else {

          this.has_SCAN_A_CAR = true;
          this.has_MANUAL_ENTRY = true;
          this.has_CARS_IN_QUEUE = true;
          this.has_CARS_IN_QUEUE = true;
          this.has_NUM_CAR_WASHED = true;
          this.has_REVENUE_GENERATED = true;
          this.has_DAILY_SUMMARY_REPORT = true;

        }

        this.hasSubscription = data.isActive;
      }

      

      if(data.name == 'productrefreshment'){
        this.has_PRODUCT_REFRESHMENT = data.status;
      }

      if(data.name == 'prebooking'){
        this.has_PREBOOKING = data.status;
      }

      console.log("data ", this.has_PREBOOKING);

    })



    this.platform.ready().then(() => {
      this.splashScreen.hide();
      this.firebaseX.grantPermission().then(permission => {})
    })
    
  }

}
