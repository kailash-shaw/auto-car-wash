import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Camera, CameraOptions } from '@awesome-cordova-plugins/camera/ngx';
import {
  ActionSheetController,
  Platform,
  AlertController,
} from '@ionic/angular';
import { ApiService } from '../../services/api.service';

import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { HelperService } from '../../services/helper.service';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
})
export class ProfilePage implements OnInit {
  res: any;
  keepLogin = true;
  loginErr = {
    errStatus: false,
    msg: '',
  };

  constructor(
    private api: ApiService,
    private helperService: HelperService,
    public formBuilder: FormBuilder,
    private router: Router,
    private camera: Camera,
    private actionSheetCtrl: ActionSheetController,
    private alertCtrl: AlertController
  ) {}

  userDetails: any = [];
  userInfo: any;

  urlTypeName: any;
  url: any = 'cwo/user/detail';

  apiUrl: any = 'cwo/user/update';
  validationsForm: FormGroup;
  validationMessages = this.helperService.validationMessageProfileUpdate();

  async ngOnInit() {
    this.validationsForm = this.formBuilder.group({
      name: new FormControl('', Validators.compose([Validators.required])),
      phone: new FormControl('', Validators.compose([Validators.required])),
      address: new FormControl('', Validators.compose([Validators.required])),
      email: new FormControl(
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern('^[a-z]+[a-z0-9._]+@[a-z]+.[a-z.]{2,5}$'),
        ])
      ),
      password: new FormControl('', Validators.compose([Validators.required])),
    });
  }


  ionViewDidEnter(){
    this.load();
  }

  async load() {
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);

    /***:- Load Jobs Data -:***/
    await this.getUserDetails();
  }

  async getUserDetails() {
    let data = {
      user_id: this.userInfo.user_id,
    };
    await this.api.authApiPostData(`${this.url}`, data, true).then(
      async (res: any) => {
        this.userDetails = await res;

        this.validationsForm.patchValue({
          name: this.userDetails.name ? this.userDetails.name : '',
          phone: this.userDetails.phone ? this.userDetails.phone : '',
          email: this.userDetails.email ? this.userDetails.email : '',
          address: this.userDetails.address ? this.userDetails.address : '',
        });
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

  async presentActionSheet() {
    let buttons: any = [];
    buttons.push(
      {
        text: 'Choose Photo',
        handler: () => {
          this.getPicture(this.camera.PictureSourceType.PHOTOLIBRARY); // 0 == Library
        },
      },
      {
        text: 'Take Photo',
        handler: () => {
          this.getPicture(this.camera.PictureSourceType.CAMERA); // 1 == Camera
        },
      }
    );
    buttons.push({
      text: 'Cancel',
      role: 'cancel',
    });

    let actionSheet = await this.actionSheetCtrl.create({
      buttons: buttons,
    });
    actionSheet.present();
  }

  getPicture(sourceType: number) {
    const options: CameraOptions = {
      sourceType: sourceType,
      quality: 100,
      destinationType: this.camera.DestinationType.FILE_URI,
      encodingType: this.camera.EncodingType.JPEG,
      mediaType: this.camera.MediaType.PICTURE,
      correctOrientation: true,
    };

    this.camera.getPicture(options).then(
      (imageData) => {
        imageData = imageData.split('?')[0];
        let filename = imageData.replace(/^.*[\\\/]/, '');
        let fileData = {
          name: filename,
          caption: '',
          path: imageData,
        };
      },
      (err) => {
        this.imageErrorModal();
      }
    );
  }

  async imageErrorModal() {
    let alertOptions: any = {
      title: 'Image Error',
      message:
        'Unable to upload image. Please choose a different image or take an new picture',
      cssClass: 'myAlerts',
      buttons: ['OK'],
    };
    let alert = await this.alertCtrl.create(alertOptions);
    alert.present();
  }

  async onSubmit(values: any) {
    console.log(values, this.userDetails.user_id);

    values.user_id = this.userInfo.user_id;

    await this.api.authApiPostData(this.apiUrl, values, true).then(
      async (res: any) => {
        if (res.success) {
          // localStorage.setItem('userInfo', JSON.stringify(res));
          // localStorage.setItem('token', res.token);

          this.router.navigate([`/tabs`]);
        } else {
          alert(res.message);
          this.loginErr.errStatus = true;
          this.loginErr.msg = res.message;

          setTimeout(() => {
            this.loginErr.errStatus = false;
          }, 10000);
        }
      },
      (err) => {
        console.log('err', err);
        if (err.status === 401) {
          alert(err.error.message);
          localStorage.clear();
          this.router.navigate(['/login']);
        } else {
          alert('ngOnInit:=>' + JSON.stringify(err));
        }
      }
    );
  }
}
