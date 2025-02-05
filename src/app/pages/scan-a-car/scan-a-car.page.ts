import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BarcodeScanner } from '@awesome-cordova-plugins/barcode-scanner/ngx';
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

import {
  FormBuilder,
  FormGroup,
  Validators,
  FormControl,
  FormGroupDirective,
  NgForm,
} from '@angular/forms';
import { ApiService } from '../../services/api.service';
@Component({
  selector: 'app-scan-a-car',
  templateUrl: './scan-a-car.page.html',
  styleUrls: ['./scan-a-car.page.scss'],
})
export class ScanACarPage implements OnInit {
  loginErr: any = {
    errStatus: false,
    msg: '',
    color: 'success',
  };

  carInformationForm: FormGroup;
  viewScanSection: boolean = false;
  manualsubmittedForCarInfo: boolean = false;
  userInfo: any;
  carDetails: any;
  ownerDetails: any;
  urlTypeName: any;

  bodyTypeUrl: any = 'get-body-types';
  bodyTypeArr: any[] = [];

  timeout: any = null;

  imageData: any;

  constructor(
    private api: ApiService,
    private barcodeScanner: BarcodeScanner,
    private route: ActivatedRoute,
    private router: Router,
    private formBuilder: FormBuilder,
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
    let userData: any = localStorage.getItem('userInfo');
    this.userInfo = JSON.parse(userData);

    let typeName: any = this.route.snapshot.paramMap.get('type');
    this.urlTypeName = typeName;

    this.carInformationForm = this.formBuilder.group({
      regn_no: [''],
      control_no: [''],
      btype: ['', Validators.required],
      make: [''],
      keytag: [''],
      engine_num: [''],
      vin: [''],
      name: [''],
      licence_expiry: [''],
      vehicle_color: [''],
      car_model: ['']

    });

    this.imageData = {
      name: '',
      image_path: '',
      filePath: '',
    };
  }

  async ionViewDidEnter() {
    this.viewScanSection = false;

    if (this.urlTypeName == 'manual-entry') {
      this.viewScanSection = true;
    }

    await this.getBodyTypeList();

    this.carInformationForm.reset();

    this.imageData = {
      name: '',
      image_path: '',
      filePath: '',
    };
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

  async openUpScanner() {
    await this.getBodyTypeList();
    this.barcodeScanner
      .scan({ formats: 'PDF_417' })
      .then(async (barcodeData) => {
        this.viewScanSection = true;

        var barcodeDataST = JSON.stringify(barcodeData.text);

        var barcodeDataSTArray = barcodeDataST.split('%');

        //alert(JSON.stringify(barcodeDataSTArray));

        this.carInformationForm.patchValue({
          regn_no: barcodeDataSTArray[6],
          control_no: barcodeDataSTArray[5],
          // btype: barcodeDataSTArray[8],
          make: barcodeDataSTArray[9],
          engine_num: barcodeDataSTArray[13],
          vin: barcodeDataSTArray[12],
          licence_expiry: barcodeDataSTArray[14],
          vehicle_color: barcodeDataSTArray[11],
          car_model: barcodeDataSTArray[10]
        });

        /* await this.bodyTypeArr.filter(async (item) => {
          if (item.name == barcodeDataSTArray[8]) {
            alert(`${item.name} -  ${barcodeDataSTArray[8]}`);

            await this.carInformationForm.patchValue({
              btype: item.id,
            });
          }
        }); */

        /* alert(barcodeDataSTArray[8]);

        let _btype = this.bodyTypeArr.find((item: any) => item.name == barcodeDataSTArray[8])
        if(_btype){
          this.carInformationForm.patchValue({
              btype: _btype.id,
            })
        } */

        var data = {
          car_registration_no: this.carInformationForm.value.regn_no,
          cwo_id: this.userInfo.cwo_id
        };

        await this.api.authApiPostData(`car/manual-entry`, data, true).then(
          async (res: any) => {
            let _carDetails = await res.car_details;

            console.log("_carDetails.body_type_id ", _carDetails.body_type_id)
        
            if (_carDetails) {
              this.carInformationForm.patchValue({
                btype: _carDetails.body_type_id > 0 ? _carDetails.body_type_id : null
              });
            }
          },
          (err) => {
            this.helperService.showErrorToast(this.helperService.networkError().error)
          }
        );

        if (barcodeData.cancelled) {
          this.viewScanSection = false;
        }
      })
      .catch((err) => {
        alert(err);
        // console.log('Error', err);
      });
  }

  async getCarData(val: any) {
    var data = {
      car_registration_no: val,
      cwo_id: this.userInfo.cwo_id
    };

    await this.api.authApiPostData(`car/manual-entry`, data, true).then(
      async (res: any) => {
        this.carDetails = await res.car_details;
        this.ownerDetails = await res.car_owner_details;

        let regnNumber: any = this.carDetails.car_registration_no;

        if (this.carDetails) {
          this.carInformationForm.patchValue({
            regn_no: regnNumber.toUpperCase(),
            control_no: this.carDetails.control_no,
            btype: this.carDetails.body_type_id > 0 ? this.carDetails.body_type_id : null,
            make: this.carDetails.make,
            engine_num: this.carDetails.engine_no,
            vin: this.carDetails.vin,
            licence_expiry: this.carDetails.license_expiry_date,
            vehicle_color : this.carDetails.vehicle_color,
            car_model: this.carDetails.car_model
          });
        }
      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }

  onKeySearch(event: any) {
    clearTimeout(this.timeout);
    var $this = this;
    this.timeout = setTimeout(function () {
      if (event.keyCode != 13) {
        $this.executeListing(event.target.value);
      }
    }, 2000);
  }

  private executeListing(value: any) {
    const val = value;
    if (val.length > 6) {
      this.getCarData(val);
    }

    if (val.length == 0) {
      this.carInformationForm.reset();
    }
  }

  /***:- image upload -:***/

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
      //await this.startUpload(this.carDetails);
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
      await this.updateCarInfo(values);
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

            imgData.append('car_registration_no', values.regn_no);
            imgData.append('control_no', values.control_no);
            imgData.append('car_model', values.make);
            imgData.append('keytag', values.keytag);
            imgData.append('make', values.make);
            imgData.append('body_type_id', values.btype);
            // data.body_type_id = 2;
            imgData.append('engine_no', values.engine_num);
            imgData.append('vin', values.vin);
            imgData.append('license_expiry_date', values.licence_expiry);
            imgData.append('vehicle_color ', values.vehicle_color);
            imgData.append('car_model ', values.car_model);
            imgData.append('cwo_id', this.userInfo.cwo_id);
          };

          reader.readAsArrayBuffer(file);
          const loading = await this.loadingController.create();
          await loading.present();
          await this.api
            .authApiPostFile(`car/scan`, imgData, true)
            .then(
              async (res: any) => {
                loading.dismiss();

                if (res.success) {
                  let car_registration_no = await res.car_registration_no;
                  let car_id = await res.car_id;


                  let params: any = {
                    car_registration_no: car_registration_no,
                    car_id: car_id,
                    type: this.urlTypeName,
                    body_type_id: values.btype,
                    make: values.make,
                    keytag: values.keytag,
                    image: res.image
                  }
        
                  this.router.navigate(['/tabs/driver-details'], {queryParams: params});


                  /* this.router.navigateByUrl('/tabs/driver-details', {
                    state: {
                      car_registration_no: car_registration_no,
                      car_id: car_id,
                      type: this.urlTypeName,
                    },
                  }); */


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
                  this.presentToast('File upload failed.');
                  localStorage.clear();
                  // this.route.navigate(['/login']);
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

  /*async formDataOnly(values: any) {
    if (this.carInformationForm.valid) {
      values.user_id = this.userInfo.user_id;

      // values.image = this.imageData.image_path;

      await this.api
        .authApiPostFile(this.carInformationForm, values, true)
        .then(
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
      return this.markFormGroupTouched(this.carInformationForm);
    }
  }*/

  async updateCarInfo(values: any) {
    let data: any = {};
    data.car_registration_no = values.regn_no;
    data.control_no = values.control_no;
    data.keytag = values.keytag;
    data.make = values.make;
    data.body_type_id = values.btype;
    // data.body_type_id = 2;
    data.engine_no = values.engine_num;
    data.vin = values.vin;
    data.license_expiry_date = values.licence_expiry;
    data.vehicle_color = values.vehicle_color;
    data.car_model = values.car_model;
    data.cwo_id = this.userInfo.cwo_id;

    console.log("scan ", data);

    if (this.carInformationForm.valid) {
      await this.api
        .authApiPostData('car/scan', data, true)
        .then(async (res: any) => {

          let car_registration_no = await res.car_registration_no;
          let car_id = await res.car_id;

          let params: any = {
            car_registration_no: car_registration_no,
            car_id: car_id,
            type: this.urlTypeName,
            body_type_id: values.btype,
            make: values.make,
            keytag: values.keytag,
            image: res.image
          }

          this.router.navigate(['/tabs/driver-details'], {queryParams: params});

        })
        .catch((err) => {
          alert(err);
          // console.log('Error', err);
        });
    } else {
      return this.markFormGroupTouched(this.carInformationForm);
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
}
