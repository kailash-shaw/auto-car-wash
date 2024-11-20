import { Component, EventEmitter, OnInit, Output, Input } from '@angular/core';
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
  @Output() getOrderedProducts = new EventEmitter();
  @Input() hideAddCheckbox:boolean = false;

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
    this.addProducts = this.hideAddCheckbox;
    this.getProducts();
  }

  resetProduct(){
    this.addProducts = false;
    this.searchProducts = "";
    this.searchResult = false;
    this.products = [];
    this.filteredProducts = [];
    this.selectedProduct = [];

    this.getProducts();
    
  }

  filterItems(ev: any) {
    const val = ev.target.value;
    if (val.length >= 2) {
      this.filteredProducts = this.products.filter((d) => d.service.toLowerCase().includes(val));

      if (this.filteredProducts.length == 0) {
        this.searchResult = true;
      } else {
        this.searchResult = false;
      }
      
    } else {
      this.filteredProducts = this.products;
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
          item.totalPrice = item.selectedQty * item.price;
        })
        this.currency = res.currency;
        //this.filteredProducts = res.otherServices;
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      });
  }

  onSelectProduct(product: any) {
    this.searchProducts = null;
    this.filteredProducts = [];
    this.searchResult = false;

    let existingProdIndx = this.selectedProduct.findIndex(item => item.id == product.id);
    if(existingProdIndx != -1){
      this.selectedProduct[existingProdIndx].selectedQty += 1;
    } else {
      product.selectedQty = 1;
      this.selectedProduct.push(product);
    }

  }

  inCreaseProductQty(product: any){
    product.selectedQty += 1;

    if(product.quantity_in_stock){
      if(product.selectedQty > product.quantity_in_stock){
        product.selectedQty = product.quantity_in_stock
      }
    }

    

    product.totalPrice = product.selectedQty * product.price;

  }

  deCreaseProductQty(product: any){
    product.selectedQty -= 1;

    if(product.selectedQty <= 0){
      product.selectedQty = 0;
    }

    product.totalPrice = product.selectedQty * product.price;

  }

  getTotalPrice(){
    let totalPrice: any = 0;
    this.selectedProduct.map(item => {
      totalPrice += item.totalPrice
    })

    this.getOrderedProducts.emit({totalPrice: totalPrice, orderedProducts: this.selectedProduct.filter(prod => prod.selectedQty > 0)})

    return totalPrice;
  }

  deleteProduct(product: any){

    let indx = this.selectedProduct.findIndex(selectdProduct => selectdProduct.id == product.id);

    if(indx != -1){
      this.selectedProduct.splice(indx, 1);
      this.getTotalPrice();
    }

  }

  onFocusSearch(){
    this.filteredProducts = this.products;
  }

  onBlurSearch() {
    setTimeout(() => {
      this.searchProducts = null;
      this.filteredProducts = [];
      this.searchResult = false;
    }, 800)

  }

}
