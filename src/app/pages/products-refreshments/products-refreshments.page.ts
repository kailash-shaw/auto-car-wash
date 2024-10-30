import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { phoneNumbers } from '../phone-numbers/phone-numbers';
import { IonSelect } from '@ionic/angular';
import { HelperService } from '../../services/helper.service';

@Component({
  selector: 'app-products-refreshments',
  templateUrl: './products-refreshments.page.html',
  styleUrls: ['./products-refreshments.page.scss'],
})
export class ProductsRefreshmentsPage implements OnInit {

  informationForm: FormGroup;
  phoneNumbers = phoneNumbers;
  isdCodeItem: any;
  @ViewChild('isdcodes', { static: false }) isdcodes: IonSelect;
  selectedTab: any = 'products';

  constructor(
    private formBuilder: FormBuilder,
    private api: ApiService,
    private router: Router,
    private route: ActivatedRoute,
    private helperService: HelperService
  ) { }

  ngOnInit() {
    this.informationForm = this.formBuilder.group({
      name: [''],
      phone: [''],
      isdcode: [''],
      email: ['', [Validators.email]]
    });

    this.informationForm.patchValue({
      isdcode: '+27'
    })

    this.isdCodeItem = this.informationForm.value.isdcode;

  }

  openisdCodeSelect(){
    this.isdcodes.open();
  }

  onISDCodeChange(evt:any){
    this.isdCodeItem = evt.detail.value;
    this.informationForm.patchValue({
      isdcode: evt.detail.value
    })

  }

}
