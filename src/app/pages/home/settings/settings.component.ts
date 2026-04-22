import { Component } from '@angular/core';
import { Location } from '@angular/common';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css']
})
export class SettingsComponent {
  pronunciation = '美式';
  darkMode = '跟随系统';
  showSubAccount = false;
  version = '6.6.17';

  constructor(private location: Location) {}

  goBack() {
    this.location.back();
  }
}
