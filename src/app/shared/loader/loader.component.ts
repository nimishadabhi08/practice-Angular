import { Component, Input, isDevMode } from '@angular/core';

@Component({
  selector: 'app-loader',
  templateUrl: './loader.template.html',
  styleUrls: ['./loader.style.scss']
})

export class LoaderComponent {
  @Input() Show = false;
  pathSubFolder = isDevMode() ? '' : '../../../v4';
}
