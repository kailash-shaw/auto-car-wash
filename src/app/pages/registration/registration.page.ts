import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { PayfastService } from '../../services/payfast.service';
import {
  InAppBrowser,
  InAppBrowserOptions,
} from '@awesome-cordova-plugins/in-app-browser/ngx';
import { IonSelect, ToastController } from '@ionic/angular';
import { ApiService } from '../../services/api.service';
import { HelperService } from '../../services/helper.service';

import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';

import { phoneNumbers } from '../phone-numbers/phone-numbers';

@Component({
  selector: 'app-registration',
  templateUrl: './registration.page.html',
  styleUrls: ['./registration.page.scss'],
})
export class RegistrationPage implements OnInit {
  loginErr: any = {
    errStatus: false,
    msg: '',
    color: 'success',
  };

  currentUrl: string;
  queryParams: { [key: string]: string };
  userInfo: any;
  apiUrl: any = 'cwo/register';
  validationsForm: FormGroup;
  validationMessages = this.helperService.validationCWORegister();
  isdCodeItem: any;
  phoneNumbers = phoneNumbers;
  @ViewChild('isdcodes', { static: false }) isdcodes: IonSelect;

  prebookingTypes: any[]=[];

  constructor(
    private helperService: HelperService,
    private formBuilder: FormBuilder,
    private router: Router,
    private iab: InAppBrowser,
    private api: ApiService,
    public toastCtrl: ToastController,
  ) {}

  ngOnInit() {
    this.validationsForm = this.formBuilder.group({
      cwo_name: ['', Validators.required],
      cwo_company:  ['', Validators.required],
      mobilecarwash:  [''],
      drivetoyou: [''],
      cwo_email: ['', [Validators.required, Validators.pattern('^[a-z]+[a-z0-9._]+@[a-z]+.[a-z.]{2,5}$')]],
      cwo_phone: ['', [Validators.required]],
      isdcode: ['', Validators.required],
      address_line_1: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  async ionViewDidEnter() {
    this.validationsForm.reset();
    this.validationsForm.patchValue({
      isdcode: '+27'
    });


    this.getPrebookingTypes();
  }

  goToPage(page: any) {
    this.router.navigate(['/' + `${page}`]);
  }

  openisdCodeSelect(){
    this.isdcodes.open();
  }

  onISDCodeChange(evt:any){
     this.validationsForm.patchValue({
      isdcode: evt.detail.value
    })

  }

  async formDataOnly(values: any) {
    if(this.validationsForm.valid){

      let formValue = this.validationsForm.value;

      let prebooking_types: any[]=[];

      let _prebooking_types = this.prebookingTypes.filter(item => item.checked );

      this.prebookingTypes.map(item => {
        if(item.checked){
          prebooking_types.push({"prebooking_type_id": item.id})
        }
      })

      let _apiURL: any = 'cwo/app/registration';
      let data: any = {
        cwo_name: formValue.cwo_name,
        cwo_company: formValue.cwo_company,
        cwo_email: formValue.cwo_email,
        cwo_isd: formValue.isdcode,
        cwo_phone: formValue.cwo_phone,
        password: formValue.password,
        address: formValue.address_line_1,
        prebooking_types: prebooking_types

    }

      await this.api.authApiPostData(_apiURL, data, true).then(
        (res: any) => {
          if(res.success){
            this.validationsForm.reset();
            this.goToPage('login');
          }

          this.presentToast(res.message);
          
        },
        (err) => {
          this.helperService.showErrorToast(this.helperService.networkError().error)
        })
    }
  }

  async presentToast(msg:any) {
    const toast = await this.toastCtrl.create({
      message: msg,
      duration: 3000,
      position: 'bottom',
    });

    await toast.present();
  }

  async getPrebookingTypes(){
    this.prebookingTypes = [];
    let _url = 'cwo/app/all-prebooking-types';

    await this.api.authApiPostData(_url, null, true).then(
      (res: any) => {
        if(res.success){
          this.prebookingTypes = res.prebookingTypes;
          this.prebookingTypes.map(item => {
            item.checked = false;
          })
        }

        
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      })

  }

  checkPrebookingOptions(evt: any){
    let chkbox = evt.detail;
    let selectedChkBox = this.prebookingTypes.find(item => item.id == chkbox.value);
    if(selectedChkBox){
      selectedChkBox.checked = chkbox.checked;
    }
  }
}
