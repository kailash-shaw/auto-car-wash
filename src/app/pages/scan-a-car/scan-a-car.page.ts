import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BarcodeScanner } from '@awesome-cordova-plugins/barcode-scanner/ngx';
import {FormBuilder, FormGroup, Validators, FormControl, FormGroupDirective, NgForm} from '@angular/forms';

@Component({
  selector: 'app-scan-a-car',
  templateUrl: './scan-a-car.page.html',
  styleUrls: ['./scan-a-car.page.scss'],
})
export class ScanACarPage implements OnInit {

  carInformationForm: FormGroup;
  viewScanSection: boolean = false;

  constructor(
    private barcodeScanner: BarcodeScanner,
    private route: ActivatedRoute, 
    private router: Router,  
    private formBuilder: FormBuilder
  ) { }

  ngOnInit() {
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

  ionViewDidEnter(){
	  this.viewScanSection = false;
  }

  openUpScanner() {
  
    this.barcodeScanner.scan({formats : "PDF_417"}).then(barcodeData => {
		this.viewScanSection = true;
		
		var barcodeDataST= JSON.stringify(barcodeData.text);

		var barcodeDataSTArray=  barcodeDataST.split("%");

		this.carInformationForm.patchValue({
			regn_no: barcodeDataSTArray[6], 
			control_no: barcodeDataSTArray[5], 
			btype: barcodeDataSTArray[8], 
			make: barcodeDataSTArray[9], 
			engine_num: barcodeDataSTArray[13], 
			vin: barcodeDataSTArray[12],
			licence_expiry: barcodeDataSTArray[14]
		});
		
		if(barcodeData.cancelled){
			this.viewScanSection = false;
		}
       

     }).catch(err => {
      alert(err);
        // console.log('Error', err);
     });
  }

  async updateCarInfo() {
	  
	  /* let userdetails = JSON.parse(localStorage.getItem('carbreeze_user'));
	  let carInfo: any = this.carInformationForm.value;
	  
	  
	  carInfo.userid = userdetails.userid;
	  carInfo.name = "";
	  carInfo.mobile = "";
	  carInfo.email = "";
	  
	  let dtTime: any = new Date();
		
		let thisMonth: any = dtTime.getMonth() + 1;
		if(thisMonth < 10) {
			thisMonth = "0" + thisMonth
		}
		
		let thisDay: any = dtTime.getDate();
		if(thisDay < 10){
			thisDay = "0" + thisDay;
		}
		
		let today: any = thisMonth + "/" + thisDay + "/" + dtTime.getFullYear();
		
		let currHr: any = dtTime.getHours();
		if(currHr < 10){
			currHr = "0" + currHr;
		}
		
		let curMin: any = dtTime.getMinutes();
		if(curMin < 10){
			curMin = "0" + curMin;
		}
		
		carInfo.date = today
		carInfo.time = currHr + ":" + curMin;
		carInfo.manual = 'scan';
		carInfo.uid = '';
		
	  
	  await this.api.postApiData('savemanually', carInfo, true).then(
		async (res: any) => {
			if(res.success == true || res.success == "true"){
				
				let customerDetails: any = res.data[0];
				customerDetails._id = res._id;
				
				this.dataservice.changeData(customerDetails);
				this.carInformationForm.reset();
				this.viewScanSection = false;
				this.router.navigateByUrl('/driver-details');
			}
		}
	  ) */
	  
	  
  }

}
