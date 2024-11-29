import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class HttpClientService {

  constructor(private http: HttpClient) {
    console.log("Hello");
  }

  getCategories(): String[] {
    return ["cat1", "cat2", "cat3"]
  }
}
