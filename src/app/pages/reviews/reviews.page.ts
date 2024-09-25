import { Component, OnInit } from '@angular/core';
import { HelperService } from '../../services/helper.service';
import { ApiService } from '../../services/api.service';
import { AlertController, ModalController, ToastController } from '@ionic/angular';
import { ReplyReviewComponent } from './reply-review/reply-review.component';

@Component({
  selector: 'app-reviews',
  templateUrl: './reviews.page.html',
  styleUrls: ['./reviews.page.scss'],
})
export class ReviewsPage implements OnInit {

  userInfo: any;
  reviewCount: any = 0;
  rating: any = 0;
  reviews: any[] = [];

  constructor(
    private api: ApiService,
    private helperService: HelperService,
    private modalCtrl: ModalController,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
  ) { }

  ngOnInit() {
  }

  ionViewDidEnter() {
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);
    this.getReviews();
  }

  async getReviews(){

    let payLoad: any = {
      cwo_id: this.userInfo.cwo_id
    }

    await this.api.authApiPostData(`cwo/get-reviews`, payLoad, true).then(
      async (resp: any) => {
        if (resp.success) {
          this.rating = resp.rating;
          this.reviewCount = resp.reviewCount;
          this.reviews = resp.reviews;
        }
      }
    )
  }

  async onReplyMsg(reivewId: any){

    let componentProps: any = {
      reivewId: reivewId
    }

    const modal = await this.modalCtrl.create({
      component: ReplyReviewComponent,
      componentProps: componentProps,
      id: 'replyreviewmodal',
      backdropDismiss: false,
    })

    modal.onDidDismiss().then(modalData => {
      if(modalData.data == true){
        this.getReviews();
      }
    })

    modal.present();
  }

  async deleteReview(reviewId: any){
    const prompt = await this.alertCtrl.create({
      header: 'Are you sure want to delete this review?',
      buttons: [
        {
          text: 'No',
          role: 'cancel',
          cssClass: 'secondary',
          handler: (data) => {},
        },
        {
          text: 'Yes',
          handler: async (data) => {
            this.confirmDelete(reviewId);
          }
        },
      ],

      backdropDismiss: false,
    });
    await prompt.present();
  }

  async confirmDelete(reviewId: any){
    let payLoad: any = {
      review_id: reviewId
    }

    await this.api.authApiPostData(`cwo/delete-review`, payLoad, true).then(
      async (resp: any) => {
        if (resp.success) {
          this.presentToast(resp.message);
          this.getReviews();
        }
      }
    )
  }

  async presentToast(msg:any) {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 3000,
      position: 'bottom',
    });

    await toast.present();
  }

}
