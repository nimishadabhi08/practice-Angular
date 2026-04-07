import { ChangeDetectionStrategy, Component, Input, isDevMode } from '@angular/core';
import { LoaderService } from './loader.service';

@Component({
  selector: 'loader',
  templateUrl: './loader.template.html',
  styleUrls: ['./loader.style.scss'],
  changeDetection: ChangeDetectionStrategy.Default,
})

export class LoaderComponent {
  @Input() Show = false;
  pathSubFolder = isDevMode() ? '' : '../../../v4';
  loading = false;

  constructor(loaderService: LoaderService) {
    loaderService.loadingChange.subscribe(res => {
      this.loading = res;
    });
  }
}
