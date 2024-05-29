import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { ManualEntryPageRoutingModule } from './manual-entry-routing.module';

import { ManualEntryPage } from './manual-entry.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ManualEntryPageRoutingModule
  ],
  declarations: [ManualEntryPage]
})
export class ManualEntryPageModule {}
