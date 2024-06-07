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

    this.carInformationForm = this.formBuilder.group({
      regn_no: [''],
      control_no: [''],
      btype: [''],
      make: [''],
      engine_num: [''],
      vin: [''],
      name: [''],
      licence_expiry: [''],
    });
  }

  ionViewDidEnter() {
    this.viewScanSection = false;
  }

  openUpScanner() {
    this.barcodeScanner
      .scan({ formats: 'PDF_417' })
      .then((barcodeData) => {
        this.viewScanSection = true;

        var barcodeDataST = JSON.stringify(barcodeData.text);

        var barcodeDataSTArray = barcodeDataST.split('%');

        this.carInformationForm.patchValue({
          regn_no: barcodeDataSTArray[6],
          control_no: barcodeDataSTArray[5],
          btype: barcodeDataSTArray[8],
          make: barcodeDataSTArray[9],
          engine_num: barcodeDataSTArray[13],
          vin: barcodeDataSTArray[12],
          licence_expiry: barcodeDataSTArray[14],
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

    await this.api
      .authApiPostData('car/scan', data, true)
      .then(async (res: any) => {
        let car_registration_no = await res.car_registration_no;
        let car_id = await res.car_id;
        this.router.navigateByUrl('/tabs/driver-details', {
          state: {
            car_registration_no: car_registration_no,
            car_id: car_id,
          },
        });
      })
      .catch((err) => {
        alert(err);
        // console.log('Error', err);
      });
  }
}
