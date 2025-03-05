import { Component, OnInit, Input } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-loyalty-modal',
  templateUrl: './loyalty-modal.component.html',
  styleUrls: ['./loyalty-modal.component.scss'],
})
export class LoyaltyModalComponent  implements OnInit {
  loyaltyForm: FormGroup;
  @Input() washDetails: any;
  @Input() totalAmount: any;
  @Input() isOtherProduct:boolean = false;

  constructor(
    private modalCtrl: ModalController,
    private formBuilder: FormBuilder,
  ) { }

  ngOnInit() {
    console.log("washDetails: ", this.washDetails);

    this.loyaltyForm = this.formBuilder.group({
      loyalty_points: ['', Validators.required],
      redmmed_amount: ['', Validators.required]
    });
  }

  closeModal(hasData:boolean){

    if(hasData){
      this.modalCtrl.dismiss(this.loyaltyForm.value);
    } else {
      this.modalCtrl.dismiss();
    }
  }

  calculateLoyaltyValue(){
    let discountValue: any = Number(this.washDetails.total_loyalty_points * this.washDetails.loyalty_to_zar).toFixed(2);

    if(discountValue >= this.totalAmount){
      discountValue = this.totalAmount;
    }

    return discountValue;
  }

  calculateAmout(evt: any, section: any){
    let enteredValue = Number(evt.target.value);
    let billedValue = Number(this.totalAmount);
    let total_loyalty_points = Number(this.washDetails.total_loyalty_points);

    if(section == 'points'){
      if(enteredValue > total_loyalty_points){
        enteredValue = total_loyalty_points
      }

      this.loyaltyForm.patchValue({
        loyalty_points: enteredValue,
        redmmed_amount: Number(enteredValue*this.washDetails.loyalty_to_zar).toFixed(2)
      })
    } else {
      let discountValue: any = Number(this.washDetails.total_loyalty_points * this.washDetails.loyalty_to_zar).toFixed(2);

      if(discountValue > billedValue){
        discountValue = billedValue
      }

      if(enteredValue > discountValue){
        enteredValue = discountValue;
      }

      this.loyaltyForm.patchValue({
        loyalty_points: Math.round(enteredValue/this.washDetails.loyalty_to_zar),
        redmmed_amount: enteredValue
      })
    }




  }

}
