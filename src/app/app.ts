import { Component } from '@angular/core';
import { HmiEditor } from './features/hmi/components/hmi-editor/hmi-editor';

@Component({
  selector: 'app-root',
  imports: [ HmiEditor ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
}
