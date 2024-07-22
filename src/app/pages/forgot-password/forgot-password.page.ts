import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.page.html',
  styleUrls: ['./forgot-password.page.scss'],
})
export class ForgotPasswordPage implements OnInit {

  validationsForm: FormGroup;

  constructor(
    private router:Router,
    public formBuilder: FormBuilder
  ) { }

  ngOnInit() {
    this.validationsForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]]
    })
  }

  ionViewDidEnter(){
    this.validationsForm.reset();
  }

  

  goToPage(page:any){
    this.router.navigate(['/'+`${page}`])
  }

  onSubmit(){

  }

}
