import { Component, Input, ViewChild, EventEmitter, Output, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { KEYS } from '../../services/keys';
import { SharedService } from '../shared.service';
import { ToastrService } from 'ngx-toastr';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { AppConfig } from '../../app.config';
import { LoaderService } from '../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'print-list',
  templateUrl: './print-list.template.html',
  styleUrls: ['../../portal/portal.style.scss'],
})

export class PrintListModalComponent {

  private readonly baseURL = this._config.config.rootURL;
  clientId: any;
  loading: boolean = false;
  user: any;
  selectedItems: any;
  type: any;
  dropdowns: any[] = [];
  header: any;
  description1: any;
  description2: any;
  description3: any;
  description4: any;
  showHide: boolean = false;
  @ViewChild('printListModal', { static: true }) public printListModal: ModalDirective;

  constructor(
    private router: Router, 
    protected sharedService: SharedService, 
    private storageManager: LocalStoreManager, 
    private toastr: ToastrService, 
    private _config: AppConfig,
    private loader: LoaderService,
    private translate: TranslateService,
    private _toastr: ToastrService,
    private cdRef: ChangeDetectorRef
  ) {
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  show(selectedItems, type, clientId) {
    this.loader.show();
    this.selectedItems = selectedItems;
    this.type = type;
    this.clientId = clientId;
    this.dropdowns = [];
    this.showHide = false;
    this.sharedService.getQRDropdowns(this.type, this.clientId)
      .subscribe(response => {
        if (response) {
          response.DropdownFields.filter(x => {
            this.dropdowns.push({ label: x.Text ? x.Text : 'No Header', value: x.Value });
            if (this.dropdowns.length > 0)
              this.header = this.dropdowns[0].value;
          });
          this.getQRSettingData();
        }
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
        this.toastr.error(this.translate.instant('langGettingDropdownValueError'));
      });


  }

  close() {
    this.printListModal.hide();
  }

  print() {
    this.loader.show();
    let displayFields = '';
    if (this.header)
      displayFields += `${this.header}`;
    if (this.description1)
      displayFields += `-${this.description1}`;
    if (this.description2)
      displayFields += `-${this.description2}`;
    if (this.description3)
      displayFields += `-${this.description3}`;
    if (this.description4)
      displayFields += `-${this.description4}`;

    var printObject = {
      header: this.header,
      description1: this.description1,
      description2: this.description2,
      description3: this.description3,
      description4: this.description4
    };

    const data = {
      Data: {
        Value: JSON.stringify(printObject)
      }
    };

    this.sharedService.updateSetting('QRPrint-' + this.type+'-'+ this.user.username, data).subscribe(response => {
    }, error => {
      this._toastr.error('Error while update your request');
      throw error;
    });

    this.downloadFile(displayFields);
  }

  downloadFile(displayFields) {
    let url = `${this.baseURL}/portal3/ajax-updates/?rID=PrintQRLabels`;

    if (this.selectedItems)
      url += `&ItemIDs=${this.selectedItems}`;
    if (this.type)
      url += `&ItemType=${this.type}`;
    if (displayFields)
      url += `&DisplayFields=${displayFields}`;
    if (this.clientId)
      url += `&ClientID=${this.clientId}`;

    try {
      const a = document.createElement('a');
      document.body.appendChild(a);
      a.href = url;
      a.click();
      a.remove();
    } catch (error) {
      this.toastr.error(this.translate.instant('langUnablePrintQRLabel'));
      throw error;
    }
    this.loader.hide();
  }


  getQRSettingData() {
    this.sharedService.getSetting('QRPrint-' + this.type + '-' + this.user.username).subscribe(resSetting => {
      if (resSetting && resSetting.length > 0) {
        if (resSetting[0].JSONData) {
          var headerObject = this.dropdowns.find((obj) => obj.value == resSetting[0].JSONData.header);
          if (headerObject)
            this.header = resSetting[0].JSONData.header ? resSetting[0].JSONData.header : '';
          this.description1 = resSetting[0].JSONData.description1 ? resSetting[0].JSONData.description1 : null;
          this.description2 = resSetting[0].JSONData.description2 ? resSetting[0].JSONData.description2 : null;
          this.description3 = resSetting[0].JSONData.description3 ? resSetting[0].JSONData.description3 : null;
          this.description4 = resSetting[0].JSONData.description4 ? resSetting[0].JSONData.description4 : null;
          this.showHide = true;
          this.cdRef.detectChanges();
        }
      }
      else {
        this.showHide = true;
      }
      this.printListModal.show();
    }, error => {
      this._toastr.error(this.translate.instant('langErrorWhileGettingValue'));
      this.showHide = true;
      this.printListModal.show();
      throw error;
    });
  }
}
