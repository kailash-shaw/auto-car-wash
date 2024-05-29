import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuController } from '@ionic/angular';

import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { HelperService } from '../../services/helper.service';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage implements OnInit {
  res: any;
  keepLogin = true;
  loginErr = {
    errStatus: false,
    msg: '',
  };
  constructor(
    private router: Router,
    private menuCtrl: MenuController,
    public api: ApiService,
    private helperService: HelperService,
    public formBuilder: FormBuilder
  ) {}

  apiUrl = 'cwo/login';
  validationsForm: FormGroup;
  validationMessages = this.helperService.validationMessageLogin();

  async ngOnInit() {
    await this.load();
  }

  async load() {
    this.validationsForm = this.formBuilder.group({
      email: new FormControl(
        '',
        Validators.compose([
          Validators.required,
          Validators.pattern('^[a-z]+[a-z0-9._]+@[a-z]+.[a-z.]{2,5}$'),
        ])
      ),
      password: new FormControl(
        '',
        Validators.compose([
          Validators.required,
        ])
      ),
    });
  }
  async onSubmit(values: any) {
    console.log(values);

    await this.api.postApiData(this.apiUrl, values, true).then(
      async (res: any) => {
        if (res.success) {
          localStorage.setItem('userInfo', JSON.stringify(res));
          localStorage.setItem('token', res.token);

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
  ionViewDidEnter() {
    this.menuCtrl.enable(false);
  }

  goToPage(page: any) {
    this.router.navigate(['/' + `${page}`]);
  }
}
