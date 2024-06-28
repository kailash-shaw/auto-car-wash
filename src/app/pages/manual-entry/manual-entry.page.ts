import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
@Component({
  selector: 'app-manual-entry',
  templateUrl: './manual-entry.page.html',
  styleUrls: ['./manual-entry.page.scss'],
})
export class ManualEntryPage implements OnInit {
  userInfo: any;
  carDetails: any;
  ownerDetails: any;
  bodyTypeUrl: any = 'get-body-types';
  manualsubmittedForCarInfo: boolean = false;
  manualInformationForm: FormGroup;
  bodyTypeArr: any[] = [];
  showScanedBtype: boolean = false;
  driverSection: boolean = false;

  manualRegnForm: FormGroup;
  isRegistrationSubmitted:boolean = false;
  cleaners: any[]=[];

  constructor(
    private formBuilder: FormBuilder,
    private api: ApiService,
    private router: Router
  ) {}

  ngOnInit() {
    this.manualRegnForm = this.formBuilder.group({
      regn_no: ['', Validators.required]
    })

    this.manualInformationForm = this.formBuilder.group({
      regn_no: ['', Validators.required],
      name: ['', Validators.required],
      mobile: ['', [Validators.pattern('[0-9]{10}')]],
      btype: ['', Validators.required],
      email: ['', [Validators.email]],
      make: [''],
      keytag: [''],
      cleaners: ['', Validators.required]
    });
  }

  ionViewDidEnter() {

    this.isRegistrationSubmitted = false;
    this.manualRegnForm.reset();
    this.manualInformationForm.reset();
    this.load();
  }

  async load() {
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);

    /***:- Load Jobs Data -:***/
    await this.getBodyTypeList();
    await this.getCleners();
  }

  async getBodyTypeList() {
    let data = {
      cwo_id: this.userInfo.cwo_id,
    };
    await this.api.authApiPostData(`${this.bodyTypeUrl}`, data, true).then(
      async (res: any) => {
        this.bodyTypeArr = await res.body_types;
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

  async mannualUpdateCarInfo(data: any) {
    let carData: any = {
      car_registration_no: data.regn_no,
      body_type_id: data.btype,
    };
    console.log('this.ownerDetails', this.ownerDetails);

    if (this.carDetails) {
      carData.car_id = this.carDetails.id;
      carData.name = data.name;
      carData.phone = data.mobile;
      carData.email = data.email;

      this.addCarOwner(carData);
    } else {
      this.getCarData(carData);
    }
  }

  async addCarOwner(carData: any) {
    await this.api.authApiPostData(`add-driver-details`, carData, true).then(
      async (res: any) => {
        if (res.success) {

          await this.api.authApiPostData(`car/manual-entry`, carData, true).then(
            async (res: any) => {
              /* this.carDetails = await res.car_details;
              this.ownerDetails = await res.car_owner_details; */

              this.router.navigate(['/tabs/wash-type'], {
                state: {
                  carDetails: res.car_details,
                  ownerDetails: res.car_owner_details,
                  cleaners: this.manualInformationForm.value.cleaners
                },
              });

              console.log(res);

            }
          )

          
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

        this.isRegistrationSubmitted = true;

        console.log(res);

        this.carDetails = await res.car_details;
        this.ownerDetails = await res.car_owner_details;

        /***:- update form -:***/

        this.manualInformationForm.patchValue({
          regn_no: this.carDetails.car_registration_no,
          btype: this.carDetails.body_type_id > 0 ? this.carDetails.body_type_id : null,
          name: (this.ownerDetails && this.ownerDetails.co_fname) ? `${this.ownerDetails.co_fname}` : '',
          mobile: (this.ownerDetails && this.ownerDetails.co_phone) ? `${this.ownerDetails.co_phone}` : '',
          email: (this.ownerDetails && this.ownerDetails.email) ? this.ownerDetails.email : '',
        });
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

  regnSubmitted(){
    if(this.manualRegnForm.valid){

      let formData = this.manualRegnForm.value;

      let carData: any = {
        car_registration_no: formData.regn_no,
        body_type_id: null,
      };

      this.getCarData(carData)
    }
  }

  async getCleners(){
    let data = {
      cwo_id: this.userInfo.cwo_id,
    };
    await this.api.authApiPostData(`cleaner/list`, data, true).then(
      async (res: any) => {
        this.cleaners = res.cleaners;
      })
  }
}
