import { Component, OnInit, ViewChild } from '@angular/core';
import { NavController } from '@ionic/angular';

import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { phoneNumbers } from '../phone-numbers/phone-numbers';
import { IonSelect } from '@ionic/angular';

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
  type: any;

  manualsubmittedForCarInfo: boolean = false;
  manualInformationForm: FormGroup;
  cleaners: any[] = [];
  body_type_id: any;
  isdCodeItem: any;

  phoneNumbers = phoneNumbers;
  @ViewChild('isdcodes', { static: false }) isdcodes: IonSelect;

  is_free_wash:boolean = false;

  constructor(
    private formBuilder: FormBuilder,
    private api: ApiService,
    private router: Router,
    private navCtrl: NavController
  ) {}

  ngOnInit() {
    this.manualInformationForm = this.formBuilder.group({
      name: ['', Validators.required],
      phone: [''],
      email: ['', [Validators.email]],
      cleaners: [''],
      isdcode: ['']
    });

    /* this.carInfo = this.router.getCurrentNavigation()?.extras;
    this.car_registration_no = this.carInfo.state.car_registration_no;
    this.car_id = this.carInfo.state.car_id;
    this.type = this.carInfo.state.type;
    this.body_type_id = this.carInfo.state.body_type_id */

    this.type = 'scan';
  }

  async ionViewDidEnter() {
    await this.load();

    await this.getCarData({
      car_registration_no: this.car_registration_no,
    });
  }

  async load() {
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);
    await this.getCleners();
  }

  async addCarOwner(carData: any) {
    carData.car_id = this.car_id;
    carData.isd_code = carData.isdcode;

    await this.api.authApiPostData(`add-driver-details`, carData, true).then(
      async (res: any) => {
        if (res.success) {
          //alert('Driver/Owner saved successfully.');

          this.is_free_wash = res.is_free_wash;

          await this.getCarData({
            car_registration_no: this.car_registration_no,
          }, true);
          
          return;

        } else {
          alert(res.message);
        }
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

  async getCarData(carData: any, isRedirect?:boolean) {
    await this.api.authApiPostData(`car/manual-entry`, carData, true).then(
      async (res: any) => {
        this.carDetails = await res.car_details;
        this.ownerDetails = await res.car_owner_details;


        if(isRedirect){
          let _carDetails: any = res.car_details;
              _carDetails.body_type_id = this.body_type_id;

              console.log(_carDetails)

              let params = {
                carDetails: JSON.stringify(_carDetails),
                ownerDetails: JSON.stringify(res.car_owner_details),
                cleaners: JSON.stringify(this.manualInformationForm.value.cleaners),
                driverName: this.manualInformationForm.value.name,
                isd_code: this.manualInformationForm.value.isdcode,
                phone: this.manualInformationForm.value.phone,
                is_free_wash: this.is_free_wash
              }

              this.router.navigate(['/tabs/wash-type'], {queryParams: params});
        } else {
          this.manualInformationForm.patchValue({
            name: this.ownerDetails && this.ownerDetails.co_fname ? `${this.ownerDetails.co_fname}` : '',
            phone: this.ownerDetails && this.ownerDetails.co_phone ? `${this.ownerDetails.co_phone}` : '',
            email: this.ownerDetails && this.ownerDetails.email ? this.ownerDetails.email : '',
            isdcode: this.ownerDetails && this.ownerDetails.isd_code ? `+${this.ownerDetails.isd_code}` : '+27'
          });
        }

        this.isdCodeItem = this.manualInformationForm.value.isdcode;
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

  back() {
    this.navCtrl.back();
  }

  async getCleners() {
    let data = {
      cwo_id: this.userInfo.cwo_id,
    };
    await this.api
      .authApiPostData(`cleaner/list`, data, true)
      .then(async (res: any) => {
        this.cleaners = res.cleaners;
      });
  }

  onISDCodeChange(evt:any){
    console.log(evt.detail.value);

    this.manualInformationForm.patchValue({
      isdcode: evt.detail.value
    })

  }

  openisdCodeSelect(){
    this.isdcodes.open();
  }
}
