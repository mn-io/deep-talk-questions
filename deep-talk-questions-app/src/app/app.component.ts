import { Component, inject } from '@angular/core';
// import { RouterOutlet } from '@angular/router';
import { HttpClientService } from '../services/http-client.service';{}

@Component({
  selector: 'app-root',
  imports: [
    // RouterOutlet,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'deep talk questions';

  categories: String[] = [];  
  
  httpClientService: HttpClientService = inject(HttpClientService);

  constructor() {
    this.categories = this.httpClientService.getCategories();  
  }
}
