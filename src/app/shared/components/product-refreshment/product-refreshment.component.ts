import { Component, EventEmitter, OnInit, Output, Input } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from 'src/app/services/api.service';
import { HelperService } from 'src/app/services/helper.service';
import { LoyaltyModalComponent } from '../loyalty-modal/loyalty-modal.component';
import { AlertController, ModalController, ToastController  } from '@ionic/angular';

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
  @Input() loyaltyPoints: any;
  availLoyaltyPoints:boolean = false;

  constructor(
    private formBuilder: FormBuilder,
    private api: ApiService,
    private router: Router,
    private route: ActivatedRoute,
    private helperService: HelperService,
    private modalCtrl:ModalController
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
    let priceAfterDiscount: any = 0;
    this.selectedProduct.map(item => {
      totalPrice += item.totalPrice
    })
    if(totalPrice > 0){

      priceAfterDiscount = totalPrice - this.calculateLoyaltyValue(totalPrice);
    }

    this.getOrderedProducts.emit({
      totalPrice: totalPrice,
      priceAfterDiscount: priceAfterDiscount, 
      orderedProducts: this.selectedProduct.filter(prod => prod.selectedQty > 0), 
      loyaltyPoints: this.loyaltyPoints
    })

    return {totalPrice, priceAfterDiscount};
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

  async openLoaltyModalCtrl(){

    this.loyaltyPoints.redeemed_loyalty_points = 0;


    const loyaltyModal = await this.modalCtrl.create({
      component: LoyaltyModalComponent,
      id: 'splitpaymentwmodal',
      backdropDismiss: false,
      componentProps: {
        washDetails: this.loyaltyPoints,
        totalAmount: this.getTotalPriceBeforeLoyalty(),
        isOtherProduct: true
      }
    })

    loyaltyModal.onDidDismiss().then((modalData: any) => {
      if(modalData.data){
        let loyaltyData = modalData.data;
        this.loyaltyPoints.redeemed_loyalty_points = loyaltyData.loyalty_points;
        this.availLoyaltyPoints = true;
      }
    })

    await loyaltyModal.present();
  }

  getTotalPriceBeforeLoyalty(){
    let totalPrice: any = 0;
    this.selectedProduct.map(item => {
      totalPrice += item.totalPrice
    })

    return totalPrice;
  }

  calculateLoyaltyValue(totalPrice: any){
    let discountValue: any = 0;
    if(this.loyaltyPoints && this.loyaltyPoints.redeemed_loyalty_points >= 0){
      discountValue = Number(this.loyaltyPoints.redeemed_loyalty_points * this.loyaltyPoints.loyalty_to_zar).toFixed(2);

      if(discountValue > totalPrice){
        this.loyaltyPoints.redeemed_loyalty_points = 0;
      }
    }
    
    return discountValue;
  }

}
