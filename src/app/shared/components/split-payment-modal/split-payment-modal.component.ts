import { Component, OnInit, Input } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-split-payment-modal',
  templateUrl: './split-payment-modal.component.html',
  styleUrls: ['./split-payment-modal.component.scss'],
})
export class SplitPaymentModalComponent  implements OnInit {
  splitPaymentForm: FormGroup;
  @Input() car: any;
  @Input() currency: any;

  constructor(
    private modalCtrl: ModalController,
    private formBuilder: FormBuilder,
  ) { }

  ngOnInit() {
    this.splitPaymentForm = this.formBuilder.group({
      cash_amount: ['', Validators.required],
      card_amount: ['', Validators.required]
    });

    console.log("car ", this.car);
  }

  closeModal(hasData:boolean){

    if(hasData){
      this.modalCtrl.dismiss(this.splitPaymentForm.value);
    } else {
      this.modalCtrl.dismiss();
    }
    
    
  }

  calculateAmout(evt: any, inputFieldName: any){

    let enteredAmout: any = evt.target.value;
    let total_amount = this.car.total_amount;

    if(enteredAmout > total_amount){
      enteredAmout = total_amount;
    }
    
    if(inputFieldName == 'cash'){
      this.splitPaymentForm.patchValue({
        cash_amount: enteredAmout,
        card_amount: total_amount - enteredAmout
      })
    } else {
      this.splitPaymentForm.patchValue({
        cash_amount: total_amount - enteredAmout,
        card_amount: enteredAmout
      })
    }


  }

}
