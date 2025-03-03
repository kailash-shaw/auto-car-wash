import { Component, OnInit, ViewChild } from '@angular/core';
import { NavController } from '@ionic/angular';

import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { phoneNumbers } from '../phone-numbers/phone-numbers';
import { IonSelect } from '@ionic/angular';
import { HelperService } from '../../services/helper.service';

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
  car_make: any;
  keytag: any;
  image: any;

  manualsubmittedForCarInfo: boolean = false;
  manualInformationForm: FormGroup;
  cleaners: any[] = [];
  body_type_id: any;
  isdCodeItem: any;

  phoneNumbers = phoneNumbers;
  @ViewChild('isdcodes', { static: false }) isdcodes: IonSelect;

  is_free_wash:boolean = false;
  discount_value_in_percentage: any;
  loyalty_type:any;
  no_of_paid_wash:any;
  birthDate: any;
  maxDate: any;
  loyalty_to_zar: any;
  total_loyalty_points: any;

  constructor(
    private formBuilder: FormBuilder,
    private api: ApiService,
    private router: Router,
    private navCtrl: NavController,
    private route: ActivatedRoute,
    private helperService: HelperService
  ) {}

  ngOnInit() {
    this.manualInformationForm = this.formBuilder.group({
      name: ['', Validators.required],
      phone: [''],
      email: ['', [Validators.email]],
      cleaners: [''],
      isdcode: [''],
      keytag: ['']
    });

    this.route.queryParams.subscribe(resp => {

      this.carInfo = JSON.parse(JSON.stringify(resp));

      this.car_registration_no = this.carInfo.car_registration_no;
      this.car_id = this.carInfo.car_id;
      this.type = this.carInfo.type;
      this.body_type_id = this.carInfo.body_type_id;
      this.car_make = this.carInfo.make;
      this.keytag = this.carInfo.keytag;
      this.image = this.carInfo.image;
    })
  }

  async ionViewDidEnter() {
    let _maxDate = new Date();
    this.maxDate = _maxDate.toISOString();
    this.manualInformationForm.reset();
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

  async addCarOwner(_carData: any) {

    let carData: any = {
      car_id: this.car_id,
      car_registration_no: this.car_registration_no.toUpperCase(),
      body_type_id: this.body_type_id,
      name: _carData.name,
      phone: _carData.phone,
      email: _carData.email,
      make: this.car_make ? this.car_make.toUpperCase() : '',
      keytag: this.manualInformationForm.value.keytag,
      isd_code: _carData.isdcode,
      cwo_id: this.userInfo.cwo_id,
      is_phone_check: 1,
      dob: this.birthDate,
      is_new_loyalty: 1
    };

    console.log("carData ", carData);

    await this.api.authApiPostData(`add-driver-details`, carData, true).then(
      async (res: any) => {
        if (res.success) {
          //alert('Driver/Owner saved successfully.');

          this.is_free_wash = res.is_free_wash;
          this.discount_value_in_percentage = res.discount_value_in_percentage;
          this.loyalty_type = res.loyalty_type;
          this.no_of_paid_wash = res.no_of_paid_wash;
          this.loyalty_to_zar = res.loyalty_to_zar;
          this.total_loyalty_points = res.total_loyalty_points;

          await this.getCarData({
            car_registration_no: this.car_registration_no,
          }, true);
          
          return;

        } else {
          //alert(res.message);
          this.helperService.showErrorToast(res.message)
        }
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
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

              //console.log(_carDetails)

              let params = {
                carDetails: JSON.stringify(_carDetails),
                ownerDetails: JSON.stringify(res.car_owner_details),
                cleaners: JSON.stringify(this.manualInformationForm.value.cleaners),
                driverName: this.manualInformationForm.value.name,
                isd_code: this.manualInformationForm.value.isdcode,
                phone: this.manualInformationForm.value.phone,
                driver_email: this.manualInformationForm.value.email,
                is_free_wash: this.is_free_wash,
                image: this.image,
                discount_value_in_percentage: this.discount_value_in_percentage,
                loyalty_type: this.loyalty_type,
                no_of_paid_wash: this.no_of_paid_wash,
                dob: this.birthDate,
                loyalty_to_zar: this.loyalty_to_zar,
                total_loyalty_points: this.total_loyalty_points
              }

              console.log("params ", params);

              this.router.navigate(['/tabs/wash-type'], {queryParams: params});
        } else {
          this.manualInformationForm.patchValue({
            name: this.ownerDetails && this.ownerDetails.co_fname ? `${this.ownerDetails.co_fname}` : '',
            phone: this.ownerDetails && this.ownerDetails.co_phone ? `${this.ownerDetails.co_phone}` : '',
            email: this.ownerDetails && this.ownerDetails.email ? this.ownerDetails.email : '',
            isdcode: this.ownerDetails && this.ownerDetails.isd_code ? `+${this.ownerDetails.isd_code}` : '+27'
          });
          this.birthDate = this.ownerDetails && this.ownerDetails.dob ? this.ownerDetails.dob : null;
        }

        this.isdCodeItem = this.manualInformationForm.value.isdcode;
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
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
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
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
