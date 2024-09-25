import { Component, OnInit, Input } from '@angular/core';
import { ModalController, ToastController } from '@ionic/angular';
import { ApiService } from '../../../services/api.service';
import { HelperService } from '../../../services/helper.service';
import { Validators, FormBuilder, FormGroup, FormControl } from '@angular/forms';

@Component({
  selector: 'app-reply-review',
  templateUrl: './reply-review.component.html',
  styleUrls: ['./reply-review.component.scss'],
})
export class ReplyReviewComponent  implements OnInit {
  contactForm: FormGroup;
  userInfo: any;
  @Input() reivewId: any;

  constructor(
    private api: ApiService,
    private helperService: HelperService,
    private modalCtrl:ModalController,
    public toastController: ToastController,
    private formBuilder: FormBuilder 
  ) { }

  ngOnInit() {
    this.contactForm = this.formBuilder.group({
      replymsg: ['', Validators.required],
    });
  }

  ionViewDidEnter() {
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);
    this.contactForm.reset();
  }

  closeModal(isUpdate:boolean){
    this.modalCtrl.dismiss(isUpdate);
  }

  async onSubmitReply(){
    if(this.contactForm.valid){
      let payLoad: any = {
        review_id: this.reivewId,
        user_id: this.userInfo.user_id,
        review_reply: this.contactForm.value.replymsg
      }
  
      await this.api.authApiPostData(`cwo/review-reply/add`, payLoad, true).then(
        async (resp: any) => {
          if (resp.success) {
            this.closeModal(true);
          }
        }
      )      
    }
  }
}
