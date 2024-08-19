import { Component, OnInit, Input } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-image-viewer-modal',
  templateUrl: './image-viewer-modal.component.html',
  styleUrls: ['./image-viewer-modal.component.scss'],
})
export class ImageViewerModalComponent  implements OnInit {
  @Input() car_registration_no: any;
  @Input() image: any;

  constructor(
    private modalCtrl: ModalController
  ) { }

  ngOnInit() {
    console.log("car_registration_no", this.car_registration_no);
    console.log("image", this.image);
  }

  cancel(){
    this.modalCtrl.dismiss(null)
  }

}
