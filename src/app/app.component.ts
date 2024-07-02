import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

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

  constructor(private router: Router) {
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);

    console.log("userInfo ", this.userInfo);
  }

}
