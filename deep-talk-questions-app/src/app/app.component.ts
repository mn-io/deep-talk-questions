import { Component, inject, Signal, signal } from '@angular/core';
// import { RouterOutlet } from '@angular/router';
import { HttpClientService } from '../services/http-client.service';
import { QuestionsCataloque } from '../services/Questions.interface';

@Component({
  selector: 'app-root',
  imports: [
    // RouterOutlet,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  standalone: true,
})
export class AppComponent {
  title = 'deep talk questions';

  catalogueSignal : Signal<QuestionsCataloque>;
  httpClientService: HttpClientService = inject(HttpClientService);

  constructor() {
    this.catalogueSignal = this.httpClientService.getCataloque();
  }
}
