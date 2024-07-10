import { Component, OnInit } from '@angular/core';
import { Validators, FormBuilder, FormGroup, FormControl } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-contacts',
  templateUrl: './contacts.page.html',
  styleUrls: ['./contacts.page.scss'],
})
export class ContactsPage implements OnInit {

  contactForm: FormGroup;
	submittedForContact: boolean = false;
	userdetails: any = {};

  constructor(
    private formBuilder: FormBuilder, 
    public api: ApiService, 
    public toastController: ToastController
  ) { }

  ngOnInit() {
    let userData: any = localStorage.getItem('userInfo');
    this.userdetails = JSON.parse(userData);

    this.contactForm = this.formBuilder.group({
      contactcomment: ['', Validators.required],
    });
  }

  async submitComments(){

    this.submittedForContact = true;

    let userData: any = localStorage.getItem('userInfo');
    this.userdetails = JSON.parse(userData);

    let data = {
      user_id: this.userdetails.user_id,
      message:this.contactForm.value.contactcomment
    }

    await this.api.authApiPostData('contact-support', data, true).then(
      async (res: any) => {

        this.contactForm.reset();
        this.presentToast(res.message);
        this.submittedForContact = false;
       
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

  async presentToast(text: any) {
    const toast = await this.toastController.create({
      message: text,
      position: 'bottom',
      duration: 3000,
    });
    toast.present();
  }

}
