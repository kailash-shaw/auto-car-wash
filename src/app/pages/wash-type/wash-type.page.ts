import { Component, OnInit } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-wash-type',
  templateUrl: './wash-type.page.html',
  styleUrls: ['./wash-type.page.scss'],
})
export class WashTypePage implements OnInit {
  customerDetails: any = {};
  userdetails: any = {};
  washTypeArr: any[] = [];
  searchedArr: any[] = [];
  selectedWashId: any = null;

  carDetails: any = [];
  ownerDetails: any = [];

  washTypeId: any;
  bodyTypeId: any;

  customserviceform: FormGroup;
  addCustomSerice:boolean = false;

  customServices: any[] = [];

  entryDate: any;
  maxDate: any;

  cleaners: any;

  constructor(
    public alertController: AlertController,
    private router: Router,
    private formBuilder: FormBuilder,
    public api: ApiService
  ) {
    let carInfo: any = this.router.getCurrentNavigation()?.extras;

    this.carDetails = carInfo.state.carDetails;
    this.ownerDetails = carInfo.state.ownerDetails;
    this.cleaners = carInfo.state.cleaners;
  }

  ngOnInit() {

    this.customserviceform = this.formBuilder.group({
      name: ['', Validators.required],
      price: ['', Validators.required]
    });


    this.customerDetails = [];

    let userData: any = localStorage.getItem('userInfo');
    this.userdetails = JSON.parse(userData);

    // this.userdetails = JSON.parse(localStorage.getItem('carbreeze_user'));

    this.entryDate = new Date().toISOString();
    this.maxDate = new Date().toISOString();

    this.getWashType();
  }

  ngAfterViewInit() {}

  searchWash(evt: any) {
    let searchItem: any = evt.target.value;

    this.searchedArr = this.washTypeArr.filter((item) => {
      return item.wash_name.toLowerCase().includes(searchItem.toLowerCase());
    });
  }

  async confirmWash() {
    let params: any = {
      car_id: this.carDetails.id,
      wash_type : JSON.stringify(this.washTypeArr.find((item: any) => item.id == this.washTypeId)),
      body_type_id: this.bodyTypeId,
      entry_date: this.entryDate,
      extras: JSON.stringify(this.customServices),
      carDetails: JSON.stringify(this.carDetails),
      ownerDetails: JSON.stringify(this.ownerDetails),
      cleaners: JSON.stringify(this.cleaners)
    };

    console.log('params', params);


    this.router.navigate([`tabs/checkout`], {queryParams: params});

    /* await this.api
      .authApiPostData('cwo/add-car-wash', params, true)
      .then(async (res: any) => {
        if (res.success == true || res.success == 'true') {
          this.customServices = [];
          this.washTypeId = null;
          this.entryDate = new Date().toISOString();

          this.router.navigate([`tabs/cars-queue`]);
        }
      }); */
  }

  async getWashType() {
    let params: any = { cwo_id: this.userdetails.cwo_id };
    await this.api
      .authApiPostData('cwo/wash-category', params, true)
      .then(async (res: any) => {
        if (res.success == true || res.success == 'true') {
          this.washTypeArr = res.washCategories;
          this.washTypeArr.map((item) => {
            if (item.body_types) {
              item.body_types.map((bodyItem: any) => {
                bodyItem.selected = false;
              });
            }
          });

          this.searchedArr = this.washTypeArr;

          console.log(this.searchedArr);
        }
      });
  }

  select_A_Wash(
    indx: any,
    bodyIndex: any = 1,
    washTypeId: any,
    bodyTypeId: any
  ) {
    
    this.washTypeId = washTypeId;
    this.bodyTypeId = bodyTypeId;

    this.searchedArr.map((item, itemIndex) => {
      if (indx != itemIndex) {
        // item.selected = false;

        item.body_types.map((bodyItem: any, bodyIndx: any) => {
          if (bodyIndex != bodyIndx) {
            bodyItem.selected = false;
          }
        });
      }
    });

    this.searchedArr.map((item, itemIndex) => {
      if (indx == itemIndex) {
        item.body_types.map((bodyItem: any, bodyIndx: any) => {
          if (bodyIndex == bodyIndx) {
            bodyItem.selected = true;
          } else {
            bodyItem.selected = false;
          }
        });
      }
    });
  }

  addCustomService(){
    let customeServviceVal = this.customserviceform.value;
    let customServiceItem: any = {"optional_extra": customeServviceVal.name, "price": customeServviceVal.price};
    this.customServices.push(customServiceItem);
    this.addCustomSerice = false;
    this.customserviceform.reset();
  }

  removeExtra(indx: any){
    this.customServices.splice(indx, 1);
  }

  onDateChange(dateValue:any){
    this.entryDate = dateValue;
  }

  cancelCustomService(){
    this.addCustomSerice = false;
  }
}
