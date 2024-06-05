import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class PayfastService {
  private payfastUrl = 'https://payment.payfast.io/eng/process';

  constructor(private http: HttpClient) {}

  createPayment(paymentData: any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
    });
    const body = new URLSearchParams();
    for (const key in paymentData) {
      if (paymentData.hasOwnProperty(key)) {
        body.set(key, paymentData[key]);
      }
    }
    return this.http.post(this.payfastUrl, body.toString(), {
      headers,
      responseType: 'text',
    });
  }
}
