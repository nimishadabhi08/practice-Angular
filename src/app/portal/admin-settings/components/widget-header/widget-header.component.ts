import { Component, OnInit, ViewEncapsulation, Input, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AppConfig } from '../../../../app.config';
import { KEYS } from '../../../../services/keys';
import { LocalStoreManager } from '../../../../services/local-store-manager.service';
import { IframeModalomponent } from '../../../../shared/iframe-modal/iframe-modal.component';

@Component({
  selector: 'widget-header',
  templateUrl: './widget-header.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class WidgetHeaderComponent implements OnInit {
  @ViewChild('iframeModal', { static: true }) iframeModal: IframeModalomponent;
  @Input() icon: string;
  @Input() title: string;
  @Input() description: string;
  @Input() backLink: string;
  @Input() backText: string;
  @Input() logTitle: string='';
  baseURL: any;
  current_user: any;
  constructor(
    private _router: Router,
    private appConfig: AppConfig,
    private storageManager: LocalStoreManager
  ) {
    this.baseURL = this.appConfig.config.rootURL;
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  ngOnInit() {
  }

  public navigateTo(backLink: string) {
    this._router.navigate([backLink]);
  }
  showLog() {
    this.iframeModal.show(this.baseURL + '/support/?rID=Sync&Item=' + this.logTitle);
  }
}
