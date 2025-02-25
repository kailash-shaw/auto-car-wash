import { Component, OnInit, ViewChild } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { ActivatedRoute, ActivationEnd, Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HelperService } from '../../services/helper.service';
import { ProductRefreshmentComponent } from 'src/app/shared/components/product-refreshment/product-refreshment.component';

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
  driverName: any;
  isd_code: any;
  phone: any;
  is_free_wash:boolean = false;
  driver_email: any;
  washTypes:any[] = [];
  image: any;
  discount_value_in_percentage: any;
  loyalty_type: any;
  no_of_paid_wash: any;
  dob: any;
  orderedProducts: any;
  loyalty_to_zar: any;
  total_loyalty_points: any;

  @ViewChild('productRefreshment', {static: false}) productRefreshment:ProductRefreshmentComponent;
  currency: any = 'R';

  constructor(
    public alertController: AlertController,
    private router: Router,
    private formBuilder: FormBuilder,
    public api: ApiService,
    private route: ActivatedRoute,
    private helperService: HelperService
  ) {
    /* let carInfo: any = this.router.getCurrentNavigation()?.extras;

    this.carDetails = carInfo.state.carDetails;
    this.ownerDetails = carInfo.state.ownerDetails;
    this.cleaners = carInfo.state.cleaners; */

    
  }

  ngOnInit() {

    this.customerDetails = [];

    let userData: any = localStorage.getItem('userInfo');
    this.userdetails = JSON.parse(userData);

    this.route.queryParams.subscribe(resp => {

      let carInfo = JSON.parse(JSON.stringify(resp));
      this.carDetails = JSON.parse(carInfo['carDetails'])
      this.ownerDetails = JSON.parse(carInfo['ownerDetails']);
      this.cleaners = JSON.parse(carInfo['cleaners']);   
      this.driverName =  carInfo['driverName'];
      this.isd_code = carInfo['isd_code'];
      this.phone = carInfo['phone'];
      this.is_free_wash = carInfo['is_free_wash'];
      this.driver_email = carInfo['driver_email'];
      this.image = resp['image'];
      this.discount_value_in_percentage = carInfo['discount_value_in_percentage'];
      this.loyalty_type = carInfo['loyalty_type'];
      this.no_of_paid_wash = carInfo['no_of_paid_wash'];
      this.dob = carInfo['dob'];
      this.loyalty_to_zar = carInfo['loyalty_to_zar'];
      this.total_loyalty_points = carInfo['total_loyalty_points'];

      console.log("carInfo: ", resp);
      console.log("is_free_wash ", this.is_free_wash);
      
      this.getWashType();
    })

    this.customserviceform = this.formBuilder.group({
      name: ['', Validators.required],
      price: ['', Validators.required]
    });

    this.entryDate = new Date().toISOString();
    this.maxDate = new Date().toISOString();
    
  }

  ionViewDidEnter(){
    this.washTypeId = null;
    this.bodyTypeId = null;
    this.customServices = [];
    this.addCustomSerice = false;
    this.entryDate = new Date().toISOString();
    this.maxDate = new Date().toISOString();
    this.searchedArr.map(washItem => {
      washItem.selected = false;
    });

    this.orderedProducts = null;

    this.productRefreshment.resetProduct();
  }

  searchWash(evt: any) {
    let searchItem: any = evt.target.value;

    this.searchedArr = this.washTypeArr.filter((item) => {
      return item.wash_name.toLowerCase().includes(searchItem.toLowerCase());
    });
  }

  async confirmWash() {

   // let selectedWash = this.washTypeArr.filter(washItem => washItem.selected);

   let washTypes:any[] = [];
    let selectedWashType = this.searchedArr.filter((item: any) => item.selected);

    console.log(selectedWashType)

    selectedWashType.map(washType => {
      let selectedWashItem = {
        'id': washType.id, 
        'name': washType.wash_name, 
        'price': washType.bodyTypes[0].price, 
        'eligible_for_free_wash': washType.eligible_for_free_wash == 0 ? false : true
      };
      washTypes.push(selectedWashItem);
    })

    let params: any = {
      car_id: this.carDetails.id,
      /* wash_type : JSON.stringify(selectedWash), */
      wash_type : JSON.stringify(washTypes),
      body_type_id: this.bodyTypeId,
      entry_date: this.entryDate,
      extras: JSON.stringify(this.customServices),
      carDetails: JSON.stringify(this.carDetails),
      ownerDetails: JSON.stringify(this.ownerDetails),
      cleaners: JSON.stringify(this.cleaners),
      driverName: this.driverName,
      isd_code: this.isd_code,
      phone: this.phone,
      is_free_wash: this.is_free_wash,
      driver_email: this.driver_email,
      image: this.image,
      discount_value_in_percentage: this.discount_value_in_percentage,
      loyalty_type: this.loyalty_type,
      no_of_paid_wash: this.no_of_paid_wash,
      dob: this.dob,
      orderedProducts: JSON.stringify(this.orderedProducts),
      currency: this.currency,
      loyalty_to_zar: this.loyalty_to_zar,
      total_loyalty_points: this.total_loyalty_points
    };

    this.router.navigate([`tabs/checkout`], {queryParams: params});

    
  }

  async getWashType() {
    let params: any = { cwo_id: this.userdetails.cwo_id };
    await this.api
      .authApiPostData('cwo/wash-category', params, true)
      .then(async (res: any) => {

        if (res.success) {
          this.currency = res.currency;
          this.washTypeArr = res.washCategories;
          this.washTypeArr.map((item) => {
            if (item.body_types) {
              item.bodyTypes = item.body_types.filter((washcategory: any) => washcategory.body_type_id == this.carDetails.body_type_id);
            }

            item.selected = false;
          });

          this.searchedArr = this.washTypeArr;

          //console.log(this.searchedArr);
        }
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      });
  }

  select_A_Wash(washItem:any) {

    console.log("washItem", washItem);

    /* this.searchedArr.map(washItem => {
      washItem.selected = false;
    }) */

    washItem.selected =  washItem.selected ? false : true;
    
    this.washTypeId = washItem.id;
    this.bodyTypeId = washItem.bodyTypes[0].body_type_id;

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

  disableConfirmButton(){

    let selectedWashType = this.searchedArr.filter((item: any) => item.selected);
    if(selectedWashType.length > 0){
      return false;
    }

    return true;
  }

  getOrderedProducts(_orderedProducts: any){
    this.orderedProducts = _orderedProducts;
  }
}
