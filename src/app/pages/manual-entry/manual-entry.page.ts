import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-manual-entry',
  templateUrl: './manual-entry.page.html',
  styleUrls: ['./manual-entry.page.scss'],
})
export class ManualEntryPage implements OnInit {
  
  manualsubmittedForCarInfo:boolean = false;
	manualInformationForm: FormGroup;
	driverSection: boolean = false;
  bodyTypeArr: any[] = [
		{"label": "Sedan/Hatch", "value": "Sedan/Hatch"},
		{"label": "SUV", "value": "SUV"},
		{"label": "Bakkie", "value": "Bakkie"}
	]
	showScanedBtype:boolean = false;

  constructor(
    private formBuilder: FormBuilder
  ) { }

  ngOnInit() {
    this.manualInformationForm = this.formBuilder.group({
      regn_no: ['', Validators.required],
      name: ['', Validators.required],
      mobile: ['', [Validators.required, Validators.pattern('[0-9]{10}')]],
      btype: ['', Validators.required],
      email: ['', [Validators.email]]
      
    });
  }

  mannualUpdateCarInfo(isSubmit?:boolean){
    
  }

}
