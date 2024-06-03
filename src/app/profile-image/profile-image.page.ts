import { Component, OnInit, Renderer2, ChangeDetectorRef } from '@angular/core';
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
// import { ImageViewerComponent } from '../shared/components/image-viewer/image-viewer.component';
import { Router, ActivatedRoute } from '@angular/router';
import {
  Camera,
  CameraOptions,
  PictureSourceType,
} from '@awesome-cordova-plugins/camera/ngx';
// import { NativeStorage } from '@ionic-native/native-storage/ngx';
// import { Crop } from '@ionic-native/crop/ngx';

import { File, FileEntry } from '@awesome-cordova-plugins/file/ngx';
import { WebView } from '@awesome-cordova-plugins/ionic-webview/ngx';
// import { Storage } from '@ionic/storage';
import { FilePath } from '@awesome-cordova-plugins/file-path/ngx';

import { finalize } from 'rxjs/operators';
// import { Diagnostic } from '@ionic-native/diagnostic/ngx';

const STORAGE_KEY = 'MahavirSolutions';

import { ApiService } from '../services/api.service';
import { HelperService } from '../services/helper.service';
// import { AndroidPermissions } from '@ionic-native/android-permissions/ngx';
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

  constructor(
    private helperService: HelperService,
    private formBuilder: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private router: ActivatedRoute,
    private route: Router,
    // private data: MasterDataService,

    public alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    public modalController: ModalController,

    private api: ApiService,
    private renderer: Renderer2,

    private camera: Camera,
    // private crop: Crop,

    private file: File,
    private http: HttpClient,
    private webview: WebView,
    private actionSheetController: ActionSheetController,
    private toastController: ToastController,
    private plt: Platform,
    private loadingController: LoadingController,
    private ref: ChangeDetectorRef,
    private filePath: FilePath // private storage: NativeStorage
  ) {}

  customPopoverOptions: any = {
    cssClass: 'popoverCss',
  };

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

    // this.service = localStorage.getItem('service');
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

    this.camera.getPicture(options).then((imagePath: any) => {
      if (
        this.plt.is('android') &&
        sourceType === this.camera.PictureSourceType.PHOTOLIBRARY
      ) {
        alert('PHOTOLIBRARY');
        imagePath = 'file://' + imagePath;

        this.filePath.resolveNativePath(imagePath).then(
          (filePath) => {
            alert(filePath);

            const correctPath = filePath.substr(
              0,
              filePath.lastIndexOf('/') + 1
            );
            alert(correctPath);
            const currentName = imagePath.substring(
              imagePath.lastIndexOf('/') + 1,
              imagePath.lastIndexOf('?')
            );
            alert(currentName);
            const d = +new Date(),
              newFileName = d + '.jpg';
            this.copyFileToLocalDir(correctPath, currentName, newFileName);
          },
          (err) => {
            console.log('err', err);
            let errs = JSON.stringify(err);
            alert(errs);
          }
        );
      } else {
        alert('else');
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
      console.log('this.imageData', this.imageData);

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
                    this.route.navigate(['/login']);
                  } else {
                    alert('file upload err:=> ' + JSON.stringify(err));
                    loading.dismiss();
                  }
                }
              )
              .catch((err) => {
                {
                  console.log('err', err);
                  if (err.status === 401) {
                    alert(err.error.message);
                    localStorage.clear();
                    this.route.navigate(['/login']);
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
    } else {
      console.log('else part');

      await this.onSubmit(values);
    }
  }

  async onSubmit(values: any) {
    if (this.validationsForm.valid) {
      console.log(values, this.userInfo.user_id);

      values.user_id = this.userInfo.user_id;

      await this.api.authApiPostData(this.apiUrl, values, true).then(
        async (res: any) => {
          if (res.success) {
            alert('data uploaded');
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
        (err) => alert('data upload error: ' + JSON.stringify(err))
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
            // await this.deleteFileFromLocalStorage( imgEntry );
            this.fullData.splice(index, 1);
            // this.checkEmptyValue();
          },
        },
      ],
      backdropDismiss: false,
    });
    await prompt.present();
  }
  /*
  deleteFileFromLocalStorage(imgEntry: any) {
    this.storage.getItem(STORAGE_KEY).then(
      (images) => {
        const arr = JSON.parse(images);
        const filtered = arr.filter((name) => name !== imgEntry.name);
        this.storage.setItem(STORAGE_KEY, JSON.stringify(filtered));

        const correctPath = imgEntry.filePath.substr(
          0,
          imgEntry.filePath.lastIndexOf('/') + 1
        );

        this.file.removeFile(correctPath, imgEntry.name).then(
          (res) => {
            this.ref.detectChanges(); // trigger change detection cycle
            // this.presentToast( 'File removed.' );
          },
          (err) => alert('local file delete error :' + JSON.stringify(err))
        );
      },
      (err) => alert('storage file error: ' + JSON.stringify(err))
    );
  }

  async picZoom(src: string, note: string) {
    // this.helperService.alert(this.domSanitizer.bypassSecurityTrustUrl(src));
    const modal = await this.modalController.create({
      component: ImageViewerComponent,
      componentProps: {
        imgSource: src,
        imgTitle: note,
        imgDescription: src,
      },
      cssClass: 'modal-fullscreen',
      keyboardClose: true,
      showBackdrop: true,
    });

    return await modal.present();
  }*/

  /***:- update array -:***/
  /*
  async updateOpt(e, index, type) {
    console.log('services', e.target.value);

    this.fullData = await this.fullData.map((val, i) => {
      if (i === index) {

        let value = e.target.value;
        if (type == 'service') {

          value = e.detail.value;
          value = value.toString();
        }
        val[type] = value;
      }
      return val;
    });
    this.checkEmptyValue();
    console.log(this.fullData);
  }

  checkEmptyValue() {
    let count = 0;
    this.fullData.map((e, i) => {
      if (
        !e.first_name ||
        !e.last_name ||
        !e.address ||
        !e.phone ||
        !e.service ||
        !e.experience
      ) {
        count++;
      }
    });

    if (count > 0) {
      this.validateSubmitBtn = true;
    } else {
      this.validateSubmitBtn = false;
    }
  }

  setData(data) {
    localStorage.setItem('userInfo', JSON.stringify(data));
  }*/

  /*
  async onSubmit(values: any) {
    if (this.validationsForm.valid) {
      if (this.fullData.length == 0) {
        alert('Please select the hospital image.');
        return false;
      }

      await this.api.postApiData(this.url, values, true).then(
        async (res: any) => {
          if (res.success) {
            const ID = await res.data.id;
            if (this.fullData.length > 0) {
              await this.startUpload(ID);
            }
          } else {
            const errData = res.data;
            this.loginErr.errStatus = true;
            this.loginErr.color = 'danger';
            if (errData.authorizePersonPhone) {
              this.loginErr.msg = errData.authorizePersonPhone[0];
            }
            if (errData.authorizePersonEmail) {
              this.loginErr.msg = errData.authorizePersonEmail[0];
            }
            setTimeout(() => {
              this.loginErr.errStatus = false;
            }, 30000);
          }
        },
        (err) => alert('data upload error: ' + JSON.stringify(err))
      );
    } else {
      //this.markFormGroupTouched(this.validationsForm);
      return false;
    }
  }*/

  /* textToLower(event) {
    console.log(event.target.value);

    this.validationsForm
      .get('authorizePersonEmail')
      .setValue(event.target.value.toLowerCase());
  }*/

  private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach((control) => {
      control.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }
}
