import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-driver-details',
  templateUrl: './driver-details.page.html',
  styleUrls: ['./driver-details.page.scss'],
})
export class DriverDetailsPage implements OnInit {
  carRegistrationNo: any;
  userInfo: any;
  carDetails: any;
  car_registration_no: any;
  car_id: any;
  carInfo: any;
  ownerDetails: any;

  manualsubmittedForCarInfo: boolean = false;
  manualInformationForm: FormGroup;

  constructor(
    private formBuilder: FormBuilder,
    private api: ApiService,
    private router: Router
  ) {}

  ngOnInit() {
    this.manualInformationForm = this.formBuilder.group({
      name: ['', Validators.required],
      // mobile: ['', [Validators.required, Validators.pattern('[0-9]{10}')]],
      mobile: ['', [Validators.required]],

      email: ['', [Validators.email]],
    });
  }

  ionViewDidEnter() {
    this.load();
  }

  async load() {
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);

    this.carInfo = this.router.getCurrentNavigation()?.extras;
    this.car_registration_no = this.carInfo.state.car_registration_no;
    this.car_id = this.carInfo.state.car_id;
  }

  async addCarOwner(carData: any) {
    carData.car_id = this.car_id;
    await this.api.authApiPostData(`add-driver-details`, carData, true).then(
      async (res: any) => {
        if (res.success) {
          alert('Driver/Owner saved successfully.');
          this.getCarData({
            car_registration_no: this.car_registration_no,
          });
          return;
        } else {
          alert(res.message);
        }
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

  async getCarData(carData: any) {
    await this.api.authApiPostData(`car/manual-entry`, carData, true).then(
      async (res: any) => {
        this.carDetails = await res.car_details;
        this.ownerDetails = await res.car_owner_details;

        this.router.navigateByUrl('/tabs/wash-type', {
          state: {
            carDetails: this.carDetails,
            ownerDetails: this.ownerDetails,
          },
        });
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }
}
