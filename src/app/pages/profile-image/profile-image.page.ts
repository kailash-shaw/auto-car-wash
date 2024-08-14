import { Component, OnInit, Renderer2, ChangeDetectorRef, ViewChild } from '@angular/core';
import {
  ActionSheetController,
  Platform,
  ToastController,
  LoadingController,
  AlertController,
  ModalController,
} from '@ionic/angular';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router, ActivatedRoute } from '@angular/router';

import {
  Camera,
  CameraOptions,
  PictureSourceType,
} from '@awesome-cordova-plugins/camera/ngx';
import { File, FileEntry } from '@awesome-cordova-plugins/file/ngx';
import { WebView } from '@awesome-cordova-plugins/ionic-webview/ngx';
import { FilePath } from '@awesome-cordova-plugins/file-path/ngx';

import { ApiService } from '../../services/api.service';
import { HelperService } from '../../services/helper.service';
// import { AndroidPermissions } from '@awesome-cordova-plugins/android-permissions/ngx';

import { phoneNumbers } from '../phone-numbers/phone-numbers';
import { IonSelect } from '@ionic/angular';

@Component({
  selector: 'app-profile-image',
  templateUrl: './profile-image.page.html',
  styleUrls: ['./profile-image.page.scss'],
})
export class ProfileImagePage implements OnInit {
  res: any;

  loginErr: any = {
    errStatus: false,
    msg: '',
    color: 'success',
  };

  validateSubmitBtn = true;

  fileUploadUrl: any = 'cwo/user/update';

  images = [];

  fullData: any;
  imageData: any;

  userInfo: any;
  sync: any;
  service: any;

  userDetails: any = [];

  urlTypeName: any;
  url: any = 'cwo/user/detail';

  apiUrl: any = 'cwo/user/update';
  validationsForm: FormGroup;
  validationMessages = this.helperService.validationMessageProfileUpdate();

  isdCodeItem: any;
  phoneNumbers = phoneNumbers;
  @ViewChild('isdcodes', { static: false }) isdcodes: IonSelect;

  constructor(
    private helperService: HelperService,
    private formBuilder: FormBuilder,
    private route: Router,
    public alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    public modalController: ModalController,
    private api: ApiService,
    private camera: Camera,
    private file: File,
    private http: HttpClient,
    private webview: WebView,
    private actionSheetController: ActionSheetController,
    private toastController: ToastController,
    private plt: Platform,
    private loadingController: LoadingController,
    private ref: ChangeDetectorRef,
    private filePath: FilePath
  ) // private androidPermissions: AndroidPermissions
  {}

  customPopoverOptions: any = {
    cssClass: 'popoverCss',
  };

  async ngOnInit() {
    /* let permissionList = [
      this.androidPermissions.PERMISSION.CAMERA,
      this.androidPermissions.PERMISSION.READ_MEDIA_IMAGES,
      this.androidPermissions.PERMISSION.WRITE_EXTERNAL_STORAGE,
      this.androidPermissions.PERMISSION.READ_EXTERNAL_STORAGE
    ]

    this.androidPermissions.requestPermissions(permissionList) */

    this.validationsForm = this.formBuilder.group({
      name: new FormControl('', [Validators.required]),
      phone: new FormControl('', ),
      address: new FormControl(''),
      email: new FormControl('', [Validators.email]),
      /* password: new FormControl('', Validators.compose([Validators.required])), */
      isdcode:[+27]
    });

    this.imageData = {
      name: '',
      image_path: '',
      filePath: '',
    };
  }

  async ionViewDidEnter() {
    await this.load();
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
        this.imageData = {
          image_path: this.userDetails.image,
        };
        this.validationsForm.patchValue({
          name: this.userDetails.name ? this.userDetails.name : '',
          phone: this.userDetails.phone ? this.userDetails.phone : '',
          email: this.userDetails.email ? this.userDetails.email : '',
          address: this.userDetails.address ? this.userDetails.address : '',
          isdcode: this.userDetails.isd_code ? this.userDetails.isd_code : '+27'
        });

        this.isdCodeItem = this.userDetails.isd_code;
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }

  pathForImage(img: any) {
    if (img === null) {
      return '';
    } else {
      const converted = this.webview.convertFileSrc(img);
      return converted;
    }
  }

  async presentToast(text: any) {
    const toast = await this.toastController.create({
      message: text,
      position: 'bottom',
      duration: 3000,
    });
    toast.present();
  }

  /***:- select images -:****/
  async selectImage() {
    const actionSheet = await this.actionSheetController.create({
      header: 'Select Image source',
      buttons: [
        {
          text: 'Load from Library',
          handler: () => {
            this.takePicture(this.camera.PictureSourceType.PHOTOLIBRARY);
          },
        },
        {
          text: 'Use Camera',
          handler: () => {
            this.takePicture(this.camera.PictureSourceType.CAMERA);
          },
        },
        {
          text: 'Cancel',
          role: 'cancel',
        },
      ],
    });
    await actionSheet.present();
  }

  takePicture(sourceType: PictureSourceType) {
    // sourceType : this.camera.PictureSourceType.CAMERA,
    const options: CameraOptions = {
      quality: 10,
      sourceType,
      saveToPhotoAlbum: false,
      correctOrientation: true,
    };

    /*const options: CameraOptions = {
      quality: 100,
      destinationType: this.camera.DestinationType.DATA_URL,
      encodingType: this.camera.EncodingType.JPEG,
      sourceType,
    };*/

    this.camera.getPicture(options).then(async (imagePath: any) => {
      /*let imageBase64 = 'data:image/jpeg;base64,' + imagePath;
      // this.imageData.image_path = imageBase64;

      const base64Response = await fetch(`data:image/jpeg;base64,${imagePath}`);

      alert('base64Response');
      alert(base64Response);
      const blob = await base64Response.blob();
      alert('blob');
      alert(blob);

      this.imageData = {
        name: '',
        image_path: imageBase64,
        filePath: blob,
      };*/

      if (
        this.plt.is('android') &&
        sourceType === this.camera.PictureSourceType.PHOTOLIBRARY
      ) {
        const filePath = this.file.dataDirectory + name;
        const resPath = this.pathForImage(imagePath);

        const newEntry = {
          image_path: resPath,
          filePath: imagePath,
        };

        this.imageData = newEntry;

        /* imagePath = 'file://' + imagePath;

        this.filePath.resolveNativePath(imagePath).then(
          (filePath) => {
            const correctPath = filePath.substr(
              0,
              filePath.lastIndexOf('/') + 1
            );
            const currentName = imagePath.substring(
              imagePath.lastIndexOf('/') + 1,
              imagePath.lastIndexOf('?')
            );
            const d = +new Date(),
              newFileName = d + '.jpg';
            this.copyFileToLocalDir(correctPath, currentName, newFileName);
          },
          (err) => {
            console.log('err', err);
            let errs = JSON.stringify(err);
            alert(errs);
          }
        ); */
      } else {
        const currentName = imagePath.substr(imagePath.lastIndexOf('/') + 1);
        const correctPath = imagePath.substr(0, imagePath.lastIndexOf('/') + 1);
        const d = +new Date(),
          newFileName = d + '.jpg';
        this.copyFileToLocalDir(correctPath, currentName, newFileName);
      }
    });
  }

  copyFileToLocalDir(namePath: any, currentName: any, newFileName: any) {
    this.file
      .copyFile(namePath, currentName, this.file.dataDirectory, newFileName)
      .then(
        (success) => {
          this.updateStoredImages(newFileName);
        },
        (err: any) => {
          alert('Error while storing file.' + JSON.stringify(err));
          this.presentToast('Error while storing file.');
        }
      );
  }

  async updateStoredImages(name: any) {
    try {
      const filePath = this.file.dataDirectory + name;
      const resPath = this.pathForImage(filePath);

      const newEntry = {
        name,
        image_path: resPath,
        filePath,
      };

      this.imageData = newEntry;

      this.ref.detectChanges();
      // trigger change detection cycle
    } catch (err: any) {
      alert(err.error.message);
    }
  }

  /***:- post api data -:***/
  async startUpload(values: any) {
    const loading = await this.loadingCtrl.create();
    await loading.present();

    return new Promise(async (resolve, reject) => {
      await this.uploadImageData(values);
      await loading.dismiss();
      return resolve(true);
    });
  }

  async uploadImageData(values: any) {
    if (this.imageData.filePath) {
      await this.dataWithFile(values);
    } else {
      await this.formDataOnly(values);
    }
  }

  async dataWithFile(values: any) {
    await this.file
      .resolveLocalFilesystemUrl(this.imageData.filePath)
      .then(async (entry: any) => {
        await (entry as FileEntry).file(async (file: any) => {
          const reader: any = new FileReader();
          const imgData = new FormData();
          reader.onloadend = async () => {
            const imgBlob = new Blob([reader.result], {
              type: file.type,
            });

            imgData.append('image', imgBlob, file.name);
            imgData.append('name', values.name);
            imgData.append('user_id', this.userInfo.user_id);
            imgData.append('email', values.email);
            imgData.append('phone', values.phone);
            imgData.append('address', values.address);
            imgData.append('isd_code', values.isdcode);
          };

          reader.readAsArrayBuffer(file);
          const loading = await this.loadingController.create();
          await loading.present();
          await this.api
            .authApiPostFile(`${this.fileUploadUrl}`, imgData, true)
            .then(
              async (res: any) => {
                loading.dismiss();
                if (res.success) {
                  alert('Your profile has been updated successful.');
                  await this.getUserDetails();
                  return;
                } else {
                  this.presentToast('File upload failed.');
                  this.loginErr.errStatus = true;
                  this.loginErr.msg = res.message;
                  this.loginErr.color = 'danger';

                  setTimeout(() => {
                    this.loginErr.errStatus = false;
                  }, 10000);
                  // loading.dismiss();
                }
              },
              (err) => {
                console.log('err', err);
                if (err.status === 401) {
                  alert(err.error.message);
                  localStorage.clear();
                  this.route.navigate(['/login']);
                } else {
                  this.helperService.showErrorToast(this.helperService.networkError().error)
                  loading.dismiss();
                }
              }
            )
            .catch((err) => {
              {
                loading.dismiss();
                console.log('err', err);
                if (err.status === 401) {
                  alert(err.error.message);
                } else {
                  this.helperService.showErrorToast(this.helperService.networkError().error)
                  loading.dismiss();
                }
              }
            });
        });
      })
      .catch((err: any) => {
        this.presentToast('Error while reading file.');
      });
  }

  async formDataOnly(values: any) {
    if (this.validationsForm.valid) {
      values.user_id = this.userInfo.user_id;
      values.isd_code = this.validationsForm.value.isdcode;

      // values.image = this.imageData.image_path;

      await this.api.authApiPostFile(this.apiUrl, values, true).then(
        async (res: any) => {
          if (res.success) {
            alert('Your profile has been updated successful.');
            await this.getUserDetails();
            return;
          } else {
            const errData = res.data;
            this.loginErr.errStatus = true;
            this.loginErr.color = 'danger';
            this.loginErr.msg = 'error';
            setTimeout(() => {
              this.loginErr.errStatus = false;
            }, 30000);
          }
        },
        (err) => {
          this.helperService.showErrorToast(this.helperService.networkError().error)
        }
      );
    } else {
      return this.markFormGroupTouched(this.validationsForm);
    }
  }

  /****:- delete uploaded image -:****/
  async deleteImage(index: any, imgEntry: any) {
    const prompt = await this.alertCtrl.create({
      header: 'Are you sure want to delete?',
      // message: this.address,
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
            await this.deleteFileFromLocalStorage(imgEntry);
          },
        },
      ],
      backdropDismiss: false,
    });
    await prompt.present();
  }

  /***:- delete images -:***/
  async deleteFileFromLocalStorage(imgEntry: any) {
    const correctPath = imgEntry.filePath.substr(
      0,
      imgEntry.filePath.lastIndexOf('/') + 1
    );

    this.file.removeFile(correctPath, imgEntry.name).then(
      (res) => {
        this.ref.detectChanges();
        this.presentToast('File removed.');
      },
      (err) => alert('local file delete error :' + JSON.stringify(err))
    );
    this.imageData = {};
  }

  private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach((control) => {
      control.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  onISDCodeChange(evt:any){
    console.log(evt.detail.value);

    this.validationsForm.patchValue({
      isdcode: evt.detail.value
    })

  }

  openisdCodeSelect(){
    this.isdcodes.open();
  }

  async openDeleteAlert(){
    const prompt = await this.alertCtrl.create({
      header: 'Are you sure, you want to delete this account!',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          cssClass: 'secondary',
          handler: (data) => {},
        },
        {
          text: 'OK',
          role: 'confirm',
          cssClass: 'secondary',
          handler: (data) => {
            this.deleteAccount();
          },
        }

        
        
      ],
    });
    await prompt.present();
  }

  async deleteAccount(){
    let apiUrl= 'cwo/delete';
    let values = {'user_id': this.userInfo.user_id};

    await this.api.authApiPostFile(apiUrl, values, true).then(
      async (res: any) => {
        if (res.success) {
          localStorage.clear();
          this.route.navigate(['/login']);
        }

        this.helperService.showErrorToast(res.message, 'dark')
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }
}
