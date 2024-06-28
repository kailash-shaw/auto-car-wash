import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';

import {
  ActionSheetController,
  Platform,
  ToastController,
  LoadingController,
  AlertController,
  ModalController,
} from '@ionic/angular';

import {
  Camera,
  CameraOptions,
  PictureSourceType,
} from '@awesome-cordova-plugins/camera/ngx';
import { File, FileEntry } from '@awesome-cordova-plugins/file/ngx';
import { WebView } from '@awesome-cordova-plugins/ionic-webview/ngx';
import { FilePath } from '@awesome-cordova-plugins/file-path/ngx';

@Component({
  selector: 'app-manual-entry',
  templateUrl: './manual-entry.page.html',
  styleUrls: ['./manual-entry.page.scss'],
})
export class ManualEntryPage implements OnInit {
  loginErr: any = {
    errStatus: false,
    msg: '',
    color: 'success',
  };

  userInfo: any;
  carDetails: any;
  ownerDetails: any;
  bodyTypeUrl: any = 'get-body-types';
  manualsubmittedForCarInfo: boolean = false;
  manualInformationForm: FormGroup;
  bodyTypeArr: any[] = [];
  showScanedBtype: boolean = false;
  driverSection: boolean = false;

  manualRegnForm: FormGroup;
  isRegistrationSubmitted: boolean = false;

  fileUploadUrl: any = 'cwo/user/update';
  images = [];
  fullData: any;
  imageData: any;
  sync: any;
  service: any;
  userDetails: any = [];
  cleaners: any[] = [];

  constructor(
    private formBuilder: FormBuilder,
    private api: ApiService,
    private router: Router,
    private camera: Camera,
    private file: File,
    private webview: WebView,
    private actionSheetController: ActionSheetController,
    private loadingCtrl: LoadingController,
    private toastController: ToastController,
    private plt: Platform,
    private loadingController: LoadingController,
    private ref: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.manualRegnForm = this.formBuilder.group({
      regn_no: ['', Validators.required],
    });

    this.manualInformationForm = this.formBuilder.group({
      regn_no: ['', Validators.required],
      name: ['', Validators.required],
      mobile: ['', [Validators.pattern('[0-9]{10}')]],
      btype: ['', Validators.required],
      email: ['', [Validators.email]],
      make: [''],
      keytag: [''],
      cleaners: ['', Validators.required],
    });
  }

  ionViewDidEnter() {
    this.isRegistrationSubmitted = false;
    this.manualRegnForm.reset();
    this.manualInformationForm.reset();
    this.load();
  }

  async load() {
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);

    /***:- Load Jobs Data -:***/
    await this.getBodyTypeList();
    await this.getCleners();
  }

  async getBodyTypeList() {
    let data = {
      cwo_id: this.userInfo.cwo_id,
    };
    await this.api.authApiPostData(`${this.bodyTypeUrl}`, data, true).then(
      async (res: any) => {
        this.bodyTypeArr = await res.body_types;
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

  async mannualUpdateCarInfo(data: any) {
    let carData: any = {
      car_registration_no: data.regn_no,
      body_type_id: data.btype,
    };
    console.log('this.ownerDetails', this.ownerDetails);

    if (this.carDetails) {
      carData.car_id = this.carDetails.id;
      carData.name = data.name;
      carData.phone = data.mobile;
      carData.email = data.email;

      this.addCarOwner(carData);
    } else {
      this.getCarData(carData);
    }
  }

  async addCarOwner(carData: any) {
    await this.api.authApiPostData(`add-driver-details`, carData, true).then(
      async (res: any) => {
        if (res.success) {
          await this.api
            .authApiPostData(`car/manual-entry`, carData, true)
            .then(async (res: any) => {
              /* this.carDetails = await res.car_details;
              this.ownerDetails = await res.car_owner_details; */

              this.router.navigate(['/tabs/wash-type'], {
                state: {
                  carDetails: res.car_details,
                  ownerDetails: res.car_owner_details,
                  cleaners: this.manualInformationForm.value.cleaners,
                },
              });

              console.log(res);
            });
        } else {
          alert(res.message);
        }
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

  async getCarData(carData: any) {
    await this.api.authApiPostData(`car/manual-entry`, carData, true).then(
      async (res: any) => {
        this.isRegistrationSubmitted = true;

        console.log(res);

        this.carDetails = await res.car_details;
        this.ownerDetails = await res.car_owner_details;

        /***:- update form -:***/

        this.manualInformationForm.patchValue({
          regn_no: this.carDetails.car_registration_no,
          btype:
            this.carDetails.body_type_id > 0
              ? this.carDetails.body_type_id
              : null,
          name:
            this.ownerDetails && this.ownerDetails.co_fname
              ? `${this.ownerDetails.co_fname}`
              : '',
          mobile:
            this.ownerDetails && this.ownerDetails.co_phone
              ? `${this.ownerDetails.co_phone}`
              : '',
          email:
            this.ownerDetails && this.ownerDetails.email
              ? this.ownerDetails.email
              : '',
        });
      },
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

  regnSubmitted() {
    if (this.manualRegnForm.valid) {
      let formData = this.manualRegnForm.value;

      let carData: any = {
        car_registration_no: formData.regn_no,
        body_type_id: null,
      };

      this.getCarData(carData);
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

  /***:- camera section -:***/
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

        alert(imagePath);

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
  pathForImage(img: any) {
    if (img === null) {
      return '';
    } else {
      const converted = this.webview.convertFileSrc(img);
      return converted;
    }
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
                  // await this.getUserDetails();
                  return;
                } else {
                  alert(JSON.stringify(res));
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
                  // this.route.navigate(['/login']);
                } else {
                  alert('file upload err:=> ' + JSON.stringify(err));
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
                  alert('file upload catch:=> ' + JSON.stringify(err));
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
    if (this.manualInformationForm.valid) {
      values.user_id = this.userInfo.user_id;

      // values.image = this.imageData.image_path;

      await this.api.authApiPostFile(this.fileUploadUrl, values, true).then(
        async (res: any) => {
          alert(res.message);
          if (res.success) {
            alert('Your profile has been updated successful.');
            //await this.getUserDetails();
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
        (err) => alert('form data upload error: ' + JSON.stringify(err))
      );
    } else {
      return this.markFormGroupTouched(this.manualInformationForm);
    }
  }
  private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach((control) => {
      control.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }
  async getCleners() {
    let data = {
      cwo_id: this.userInfo.cwo_id,
    };
    await this.api
      .authApiPostData(`cleaner/list`, data, true)
      .then(async (res: any) => {
        this.cleaners = res.cleaners;
      });
  }
}
