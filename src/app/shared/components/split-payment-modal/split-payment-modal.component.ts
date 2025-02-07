import { Component, OnInit } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-split-payment-modal',
  templateUrl: './split-payment-modal.component.html',
  styleUrls: ['./split-payment-modal.component.scss'],
})
export class SplitPaymentModalComponent  implements OnInit {

  constructor(
    private modalCtrl: ModalController,
  ) { }

  ngOnInit() {}

  closeModal(hasData:boolean){
    
    this.modalCtrl.dismiss(hasData);
  }

}
