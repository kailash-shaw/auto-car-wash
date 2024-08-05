import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';
import { HelperService } from '../../services/helper.service';

@Component({
  selector: 'app-terms',
  templateUrl: './terms.page.html',
  styleUrls: ['./terms.page.scss'],
})
export class TermsPage implements OnInit {

  termsData: any = "";

  constructor(
    private api: ApiService,
    private helperService: HelperService
  ) { }

  ngOnInit() {
  }

  ionViewDidEnter(){
    this.getData();
  }

  async getData() {
    
    await this.api.authApiPostData('terms-and-conditions', null, true).then(
      async (res: any) => {
        this.termsData = res.content;

        console.log(res);



      },
      (err) => {
        this.helperService.showErrorToast(this.helperService.networkError().error)
      }
    );
  }

}
