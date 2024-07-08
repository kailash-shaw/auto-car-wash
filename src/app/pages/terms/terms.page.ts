import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-terms',
  templateUrl: './terms.page.html',
  styleUrls: ['./terms.page.scss'],
})
export class TermsPage implements OnInit {

  termsData: any = "";

  constructor(
    private api: ApiService,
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
      (err) => alert('ngOnInit:=>' + JSON.stringify(err))
    );
  }

}
