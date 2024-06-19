import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BarcodeScanner } from '@awesome-cordova-plugins/barcode-scanner/ngx';
import {
  FormBuilder,
  FormGroup,
  Validators,
  FormControl,
  FormGroupDirective,
  NgForm,
} from '@angular/forms';
import { ApiService } from '../../services/api.service';
@Component({
  selector: 'app-scan-a-car',
  templateUrl: './scan-a-car.page.html',
  styleUrls: ['./scan-a-car.page.scss'],
})
export class ScanACarPage implements OnInit {
  carInformationForm: FormGroup;
  viewScanSection: boolean = false;

  userInfo: any;
  carDetails: any;
  ownerDetails: any;
  urlTypeName: any;

  bodyTypeUrl: any = 'get-body-types';
  bodyTypeArr: any[] = [];

  timeout: any = null;

  constructor(
    private api: ApiService,
    private barcodeScanner: BarcodeScanner,
    private route: ActivatedRoute,
    private router: Router,
    private formBuilder: FormBuilder
  ) {}

  ngOnInit() {
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);

    let typeName: any = this.route.snapshot.paramMap.get('type');
    this.urlTypeName = typeName;

    this.carInformationForm = this.formBuilder.group({
      regn_no: ['', Validators.required],
      control_no: [''],
      btype: ['', Validators.required],
      make: [''],
      engine_num: [''],
      vin: [''],
      name: [''],
      licence_expiry: [''],
    });
  }

  async ionViewDidEnter() {
    this.viewScanSection = false;

    if (this.urlTypeName == 'manual-entry') {
      this.viewScanSection = true;
    }

    await this.getBodyTypeList();

    this.carInformationForm.reset();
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

  async openUpScanner() {
    await this.getBodyTypeList();
    this.barcodeScanner
      .scan({ formats: 'PDF_417' })
      .then(async (barcodeData) => {
        this.viewScanSection = true;

        var barcodeDataST = JSON.stringify(barcodeData.text);

        var barcodeDataSTArray = barcodeDataST.split('%');

        this.carInformationForm.patchValue({
          regn_no: barcodeDataSTArray[6],
          control_no: barcodeDataSTArray[5],
          // btype: barcodeDataSTArray[8],
          make: barcodeDataSTArray[9],
          engine_num: barcodeDataSTArray[13],
          vin: barcodeDataSTArray[12],
          licence_expiry: barcodeDataSTArray[14],
        });

        await this.bodyTypeArr.filter(async (item) => {
          if (item.name == barcodeDataSTArray[8]) {
            alert(`${item.name} -  ${barcodeDataSTArray[8]}`);

            await this.carInformationForm.patchValue({
              btype: item.id,
            });
          }
        });

        if (barcodeData.cancelled) {
          this.viewScanSection = false;
        }
      })
      .catch((err) => {
        alert(err);
        // console.log('Error', err);
      });
  }

  async updateCarInfo(values: any) {
    let data: any = {};

    data.car_registration_no = values.regn_no;
    data.control_no = values.control_no;
    data.car_model = values.make;
    // data.body_type_id = values.btype;
    data.body_type_id = 2;
    data.engine_no = values.engine_num;
    data.vin = values.vin;
    data.license_expiry_date = values.licence_expiry;

    await this.api
      .authApiPostData('car/scan', data, true)
      .then(async (res: any) => {
        let car_registration_no = await res.car_registration_no;
        let car_id = await res.car_id;
        this.router.navigateByUrl('/tabs/driver-details', {
          state: {
            car_registration_no: car_registration_no,
            car_id: car_id,
            type: this.urlTypeName,
          },
        });
      })
      .catch((err) => {
        alert(err);
        // console.log('Error', err);
      });
  }

  async getCarData(val: any) {
    var data = {
      car_registration_no: val,
    };

    await this.api.authApiPostData(`car/manual-entry`, data, true).then(
      async (res: any) => {
        this.carDetails = await res.car_details;
        this.ownerDetails = await res.car_owner_details;

        let regnNumber:any = this.carDetails.car_registration_no;

        if (this.carDetails) {
          this.carInformationForm.patchValue({
            regn_no: regnNumber.toUpperCase(),
            control_no: this.carDetails.control_no,
            btype: this.carDetails.body_type_id,
            make: this.carDetails.make,
            engine_num: this.carDetails.engine_no,
            vin: this.carDetails.vin,
            licence_expiry: this.carDetails.license_expiry_date,
          });
        }
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

  private onKeySearch(event: any) {
    clearTimeout(this.timeout);
    var $this = this;
    this.timeout = setTimeout(function () {
      if (event.keyCode != 13) {
        $this.executeListing(event.target.value);
      }
    }, 2000);
  }

  private executeListing(value: any) {
    const val = value;
    if (val.length > 6) {
      this.getCarData(val);
    }

    if (val.length == 0) {
      this.carInformationForm.reset();
    }
  }
}
