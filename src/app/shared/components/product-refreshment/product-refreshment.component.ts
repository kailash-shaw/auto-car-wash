import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { HelperService } from 'src/app/services/helper.service';

@Component({
  selector: 'app-product-refreshment',
  templateUrl: './product-refreshment.component.html',
  styleUrls: ['./product-refreshment.component.scss'],
})
export class ProductRefreshmentComponent  implements OnInit {

  addProducts:boolean = false;
  searchProducts: any = "";
  searchResult:boolean = false;
  products: any[] = [];
  filteredProducts: any[] = [];
  userInfo: any;
  currency: any;
  selectedProduct: any[] = [];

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
    this.getProducts();
  }

  filterItems(ev: any) {
    const val = ev.target.value;
    if (val.length >= 2) {
      this.filteredProducts = this.products.filter((d) => d.service.toLowerCase().includes(val));

      console.log("filteredProducts ", this.filteredProducts);

      if (this.filteredProducts.length == 0) {
        this.searchResult = true;
      } else {
        this.searchResult = false;
      }
      
    } else {
      this.filteredProducts = [];
      this.searchResult = false;
    }
  }

  async getProducts(){
    let data = {
      cwo_id: this.userInfo.cwo_id,
    };
    await this.api.authApiPostData('cwo/other-services', data, true).then(
      async (res: any) => {
        this.products = res.otherServices;
        this.products.map(item => {
          item.selectedQty = 1;
        })
        this.currency = res.currency;
        //this.filteredProducts = res.otherServices;
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      });
  }

  onSelectProduct(product: any){
    this.searchProducts = null;
    this.selectedProduct.push(product);
  }

}
