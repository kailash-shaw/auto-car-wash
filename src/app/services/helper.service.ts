import { Injectable } from '@angular/core';
import { ToastController, AlertController } from '@ionic/angular';

@Injectable({
  providedIn: 'root',
})
export class HelperService {
  constructor(
    private toastCtrl: ToastController,
    public alertCtrl: AlertController
  ) {}

  /***:- print validation message -:****/
  validationMessage() {
    return {
      address: [{ type: 'required', message: 'Please enter the address.' }],
      phone: [{ type: 'required', message: 'The Phone number is required.' }],

      mobile: [
        { type: 'required', message: 'The Phone number is required.' },
        {
          type: 'minlength',
          message: 'The phone number must be numbers only.',
        },
        {
          type: 'maxlength',
          message: 'The phone number must be 10 digit long.',
        },
        {
          type: 'pattern',
          message: 'The phone number must be numbers only.',
        },
      ],
      district: [{ type: 'required', message: 'The district is required.' }],

      pincode: [
        { type: 'required', message: 'The pincode number is required.' },
        {
          type: 'minlength',
          message: 'The pincode number must be numbers only.',
        },
        {
          type: 'maxlength',
          message: 'The pincode number must be 6 digit long.',
        },
        {
          type: 'pattern',
          message: 'The pincode number must be numbers only.',
        },
      ],
      first_name: [
        { type: 'required', message: 'Please enter the first name.' },
        {
          type: 'pattern',
          message: 'The first name should be alphabet only.',
        },
      ],
      last_name: [
        { type: 'required', message: 'Please enter the last name.' },
        {
          type: 'pattern',
          message: 'The last name should be alphabet only.',
        },
      ],
      password: [
        { type: 'required', message: 'The password is required.' },
        {
          type: 'minlength',
          message: 'The password should be minimum 4 digit long.',
        },
        {
          type: 'maxlength',
          message: 'The password should be at least 4 digit long.',
        },
        {
          type: 'pattern',
          message: 'Please enter only number value.',
        },
      ],
      cpassword: [
        { type: 'required', message: 'The confirm password  is required.' },
        {
          type: 'minlength',
          message: 'The confirm password  should be minimum 4 digit long.',
        },
        {
          type: 'maxlength',
          message: 'The confirm password should be at least 4 digit long.',
        },
        {
          type: 'pattern',
          message: 'Please enter only number value.',
        },
        {
          type: 'mustMatch',
          message: 'The confirm password not match.',
        },
      ],

      /***:-login validation-:***/
      username: [
        { type: 'required', message: 'User name is required.' },
        { type: 'pattern', message: 'Please enter a valid user name.' },
      ],
    };
  }

  validationMessageLogin() {
    return {
      email: [
        { type: 'required', message: 'Please enter email address.' },
        {
          type: 'pattern',
          message: 'Please enter the valid email format.',
        },
      ],

      password: [
        { type: 'required', message: 'The password is required.' },
        {
          type: 'minlength',
          message: 'The password should be minimum 4 digit long.',
        },
        {
          type: 'pattern',
          message: 'Please enter only number value.',
        },
      ],
    };
  }

  validationMessageProfileUpdate() {
    return {
      name: [{ type: 'required', message: 'Please enter the full name.' }],
      address: [{ type: 'required', message: 'Please enter the address.' }],
      phone: [
        { type: 'required', message: 'Please enter the phone number.' },
        {
          type: 'pattern',
          message: 'Please enter the valid phone number.',
        },
      ],
      email: [
        { type: 'required', message: 'Please enter the email address.' },
        {
          type: 'pattern',
          message: 'Please enter the valid email format.',
        },
      ],

      password: [
        { type: 'required', message: 'The enter the password.' },
        {
          type: 'minlength',
          message: 'The password should be minimum 4 digit long.',
        },
        {
          type: 'pattern',
          message: 'Please enter only number value.',
        },
      ],
    };
  }

  validationCWORegister() {
    return {
      cwo_name: [{ type: 'required', message: 'Please enter the full name.' }],
      cwo_company: [
        { type: 'required', message: 'Please enter the company name.' },
      ],
      cwo_business_details: [
        { type: 'required', message: 'Please enter the business detail.' },
      ],
      address: [{ type: 'required', message: 'Please enter the address.' }],
      address_line_1: [
        { type: 'required', message: 'Please enter the address.' },
      ],
      address_line_2: [
        { type: 'required', message: 'Please enter the address.' },
      ],
      cwo_phone: [
        { type: 'required', message: 'Please enter the phone number.' },
        {
          type: 'pattern',
          message: 'Please enter the valid phone number.',
        },
      ],
      cwo_email: [
        { type: 'required', message: 'Please enter the email address.' },
        {
          type: 'pattern',
          message: 'Please enter the valid email format.',
        },
      ],

      password: [
        { type: 'required', message: 'The enter the password.' },
        {
          type: 'minlength',
          message: 'The password should be minimum 4 digit long.',
        },
        {
          type: 'pattern',
          message: 'Please enter only number value.',
        },
      ],
    };
  }

  networkError(){
    return {
      error: "Error connecting to the server, try again"
    }
  }

  /***:- Show the error message -:****/
  async showErrorToast(data: any, colors = 'danger') {
    const toast = await this.toastCtrl.create({
      message: data,
      duration: 4000,
      position: 'bottom',
      color: colors,
    });

    toast.present();
  }
  /***:- Show the error message -:****/
  async removeHtmlTag(result: any) {
    const resultEdited = result
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, "'")
      .replace(/&nbsp;/g, "'")
      .replace(/<p>/g, '')
      .replace(/<&sol;p>/g, '');

    return resultEdited;
  }

  /***:- Set alert massage -:***/
  async alert(msg: any) {
    const alert = await this.alertCtrl.create({
      // header: 'Validation select',
      header: msg,
      buttons: [
        {
          text: 'Ok',
          handler: async (data) => {},
        },
      ],
      backdropDismiss: false,
    });
    alert.present();
  }
}
