import { Component, OnInit, ChangeDetectorRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { phoneNumbers } from '../phone-numbers/phone-numbers';
import { IonSelect } from '@ionic/angular';
import { HelperService } from '../../services/helper.service';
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

  fileUploadUrl: any = 'car/update-car-image';
  images = [];
  fullData: any;
  imageData: any;
  sync: any;
  service: any;
  userDetails: any = [];
  cleaners: any[] = [];
  isdCodeItem: any;
  birthDate: any;

  phoneNumbers = phoneNumbers;
  @ViewChild('isdcodes', { static: false }) isdcodes: IonSelect;

  uploadedImageUrl: any = '';
  maxDate: any;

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
    private ref: ChangeDetectorRef,
    private helperService: HelperService
  ) {}

  ngOnInit() {
    this.manualRegnForm = this.formBuilder.group({
      regn_no: ['', Validators.required],
    });

    this.manualInformationForm = this.formBuilder.group({
      regn_no: [''],
      name: ['', Validators.required],
      mobile: [''],
      btype: ['', Validators.required],
      email: ['', [Validators.email]],
      make: [''],
      keytag: [''],
      cleaners: [''],
      isdcode: [''],
      vehicle_color: [''],
      car_model: ['']
    });
  }

  ionViewDidEnter() {
    this.isRegistrationSubmitted = false;
    this.uploadedImageUrl = null;

    let _maxDate = new Date();
    this.maxDate = _maxDate.toISOString();
    
    this.manualRegnForm.reset();
    this.manualInformationForm.reset();

    this.load();

    this.imageData = {
      name: '',
      image_path: '',
      filePath: '',
    };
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
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }

  async mannualUpdateCarInfo(data: any) {

    let regn_no = data.regn_no;

    let carData: any = {
      car_registration_no: regn_no.toUpperCase(),
      body_type_id: data.btype,
      cwo_id: this.userInfo.cwo_id
    };

    let make = data.make;
    let car_model = data.car_model;

    if (this.carDetails) {
      carData.car_id = this.carDetails.id;
      carData.name = data.name;
      carData.phone = data.mobile;
      carData.email = data.email;
      carData.make = make.toUpperCase();
      carData.keytag = data.keytag;
      carData.isd_code = data.isdcode;
      carData.driver_email = data.email;
      carData.vehicle_color = data.vehicle_color;
      carData.dob = this.birthDate;
      carData.car_model  = car_model.toUpperCase();

      this.addCarOwner(carData);
    } else {
      this.getCarData(carData);
    }
  }

  async addCarOwner(carData: any) {

    let _carData: any = carData;
    _carData.is_phone_check = 1;
    _carData.is_new_loyalty = 1;

    await this.api.authApiPostData(`add-driver-details`, _carData, true).then(
      async (resp: any) => {
        if (resp.success) {
          await this.api
            .authApiPostData(`car/manual-entry`, carData, true)
            .then(async (res: any) => {
              /* this.carDetails = await res.car_details;
              this.ownerDetails = await res.car_owner_details; */

              let _carDetails: any = res.car_details;
              _carDetails.body_type_id = this.manualInformationForm.value.btype;

              let params = {
                carDetails: JSON.stringify(_carDetails),
                ownerDetails: JSON.stringify(res.car_owner_details),
                cleaners: JSON.stringify(this.manualInformationForm.value.cleaners),
                driverName: carData.name,
                isd_code: carData.isd_code,
                phone: carData.phone,
                is_free_wash: resp.is_free_wash,
                driver_email: carData.driver_email,
                image: this.uploadedImageUrl ? this.uploadedImageUrl : '',
                discount_value_in_percentage: resp.discount_value_in_percentage,
                loyalty_type: resp.loyalty_type,
                no_of_paid_wash: resp.no_of_paid_wash,
                dob: this.birthDate,
                loyalty_to_zar: resp.loyalty_to_zar,
                total_loyalty_points: resp.total_loyalty_points
              }

              this.router.navigate(['/tabs/wash-type'], {queryParams: params});

            });
        } else {
          alert(resp.message);
        }
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }

  async getCarData(carData: any) {
    await this.api.authApiPostData(`car/manual-entry`, carData, true).then(
      async (res: any) => {
        this.isRegistrationSubmitted = true;

        console.log(res);

        this.carDetails = await res.car_details;
        this.ownerDetails = await res.car_owner_details;
        this.birthDate = this.ownerDetails && this.ownerDetails.dob ? this.ownerDetails.dob : null;

        /* if (this.carDetails.image) {
          this.imageData.image_path = this.carDetails.image;
        } */

        /***:- update form -:***/

        this.manualInformationForm.patchValue({
          regn_no: this.carDetails.car_registration_no,
          btype: this.carDetails.body_type_id > 0 ? this.carDetails.body_type_id : null,
          name: this.ownerDetails && this.ownerDetails.co_fname ? `${this.ownerDetails.co_fname}` : '',
          mobile: this.ownerDetails && this.ownerDetails.co_phone ? `${this.ownerDetails.co_phone}` : '',
          email: this.ownerDetails && this.ownerDetails.email ? this.ownerDetails.email : '',
          make: this.ownerDetails && this.ownerDetails.make ? this.ownerDetails.make : '',
          isdcode: this.ownerDetails && this.ownerDetails.isd_code ? `+${this.ownerDetails.isd_code}` : '+27',
          vehicle_color: this.carDetails && this.carDetails.vehicle_color ? this.carDetails.vehicle_color : '',
          car_model: this.carDetails && this.carDetails.car_model ? this.carDetails.car_model : ''
        });

    
        this.isdCodeItem = this.manualInformationForm.value.isdcode;
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }

  regnSubmitted() {
    if (this.manualRegnForm.valid) {
      let formData = this.manualRegnForm.value;

      let regn_no = formData.regn_no;

      let carData: any = {
        car_registration_no: regn_no.toUpperCase(),
        body_type_id: null,
        cwo_id: this.userInfo.cwo_id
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
    const options: CameraOptions = {
      quality: 10,
      sourceType,
      saveToPhotoAlbum: false,
      correctOrientation: true,
    };

    this.camera.getPicture(options).then(async (imagePath: any) => {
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
      } else {
        const currentName = imagePath.substr(imagePath.lastIndexOf('/') + 1);
        const correctPath = imagePath.substr(0, imagePath.lastIndexOf('/') + 1);
        const d = +new Date(),
          newFileName = d + '.jpg';
        this.copyFileToLocalDir(correctPath, currentName, newFileName);
      }

      /***:- upload the image data -:***/
      await this.startUpload(this.carDetails);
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
  async startUpload(values: any): Promise<any> {
    if (this.carDetails.id) {
      const loading = await this.loadingCtrl.create();
      await loading.present();

      return new Promise(async (resolve, reject) => {
        await this.uploadImageData(values);
        await loading.dismiss();
        return resolve(true);
      });
    }
  }

  async uploadImageData(values: any) {
    if (this.imageData.filePath) {
      await this.dataWithFile(values);
    } else {
      //await this.formDataOnly(values);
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
            imgData.append('id', values.id);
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
                  //alert('Your profile has been updated successful.');
                  // await this.getUserDetails();

                  /* alert(JSON.stringify(res)); */
                  
                  this.uploadedImageUrl = res.car_details.image;
                  this.presentToast('Picture has been uploaded successfully.');

                  return;
                } else {
                  //alert(JSON.stringify(res));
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
                  //alert('Picture has been uploaded successfully.');
                  this.presentToast('File upload failed.');
                  localStorage.clear();
                  // this.route.navigate(['/login']);
                } else {
                  this.presentToast('File upload failed.');
                  loading.dismiss();
                }
              }
            )
            .catch((err) => {
              {
                loading.dismiss();
                console.log('err', err);
                if (err.status === 401) {
                  this.presentToast('File upload failed.');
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
    if (this.manualInformationForm.valid) {
      values.user_id = this.userInfo.user_id;

      // values.image = this.imageData.image_path;

      await this.api.authApiPostFile(this.fileUploadUrl, values, true).then(
        async (res: any) => {
          if (res.success) {
            /* alert(JSON.stringify(res)); */
            this.uploadedImageUrl = res.car_details.image;
            this.presentToast('Picture has been uploaded successfully.');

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
        (err) => {
          this.helperService.showErrorToast(this.helperService.networkError().error)
        }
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
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      });
  }

  onISDCodeChange(evt:any){
    console.log(evt.detail.value);

    this.manualInformationForm.patchValue({
      isdcode: evt.detail.value
    })

  }

  openisdCodeSelect(){
    this.isdcodes.open();
  }
  
}
