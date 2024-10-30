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
  userInfo: any;
  orderedProducts: any;
  orderDetails: any[] = [];
  orderCurrency: any;
  paymentMode: any = 'cash';

  constructor(
    private formBuilder: FormBuilder,
    private api: ApiService,
    private router: Router,
    private route: ActivatedRoute,
    private helperService: HelperService
  ) { }

  ngOnInit() {

    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);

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

  tabChanged(segment: any){
    console.log(segment)

    this.selectedTab = segment;

    if(segment == 'ordered'){
      this.getOrders();
    } else if(segment == 'revenue'){

    }
  }

  getOrderedProducts(_orderedProducts: any){
    this.orderedProducts = _orderedProducts;
  }

  async submitOrders(){

    let formValue = this.informationForm.value;

    let _orderedProducts: any[] = [];

    this.orderedProducts.orderedProducts.map((prod: any) => {
      _orderedProducts.push({
        other_service_id: prod.id,
        unit_price: prod.price,
        quantity: prod.selectedQty,
        total_price: prod.totalPrice
      })
    })

    let data = {
      cwo_id: this.userInfo.cwo_id,
      car_id: '',
      name: formValue.name,
      isd_code: formValue.phone ? formValue.isdcode : '',
      phone: formValue.phone,
      email: formValue.email,
      wash_id: '',
      other_services: JSON.stringify(_orderedProducts),
      total_amount: this.orderedProducts.totalPrice
    };


    await this.api.authApiPostData('cwo/other-services/add', data, true).then(
      async (res: any) => {
        
        this.orderedProducts = null;
        this.informationForm.reset();
        this.informationForm.patchValue({
          isdcode: '+27'
        })
    
        this.isdCodeItem = this.informationForm.value.isdcode;

        this.tabChanged('ordered');


      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      });
  }

  async getOrders(){
    let data = {
      cwo_id: this.userInfo.cwo_id,
      per_page: 10,
      total_viewed: 0
    };


    await this.api.authApiPostData('cwo/other-services/servicesoldlist', data, true).then(
      async (res: any) => {
        this.orderCurrency = res.currency;
        this.orderDetails = res.otherServiceList;
        


      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      });
  }

}
