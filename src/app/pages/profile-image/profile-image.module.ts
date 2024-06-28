import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ProfileImagePageRoutingModule } from './profile-image-routing.module';

import { ProfileImagePage } from './profile-image.page';
import { IonIntlTelInputModule } from 'ion-intl-tel-input';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ProfileImagePageRoutingModule,
    
  ],
  declarations: [ProfileImagePage],

  providers: [
    IonIntlTelInputModule
  ]
})
export class ProfileImagePageModule {}
