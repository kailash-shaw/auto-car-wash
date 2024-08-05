import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { AlertController, ToastController, IonSelect  } from '@ionic/angular';
import { HelperService } from '../../services/helper.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.page.html',
  styleUrls: ['./forgot-password.page.scss'],
})
export class ForgotPasswordPage implements OnInit {

  validationsForm: FormGroup;

  constructor(
    private router:Router,
    public formBuilder: FormBuilder,
    public api: ApiService,
    public toastCtrl: ToastController,
    private helperService: HelperService
  ) { }

  ngOnInit() {
    this.validationsForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]]
    })
  }

  ionViewDidEnter(){
    this.validationsForm.reset();
  }

  goToPage(page:any){
    this.router.navigate(['/'+`${page}`])
  }

  async onSubmit(){

    let apiUrl = 'cwo/forgot-password';
    let values = {
      email: this.validationsForm.value.email
    }

    await this.api.postApiData(apiUrl, values, true).then(
      async (res: any) => {
        if (res.success) {
          this.router.navigate(['/login']);
        }

        this.presentToast(res.message)
      },
      (err:any) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }

  async presentToast(msg:any) {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 6000,
      position: 'middle',
    });

    await toast.present();
  }

}
