import { Component, ViewChild, EventEmitter, Output } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { KEYS } from '../../../services/keys';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { DevicesService } from '../devices.service';
import { DateFormatService } from '../../../services/date-format.service';
import { LoaderService } from '../../../components/loader/loader.service';

@Component({
  selector: 'list-info',
  templateUrl: './list-info.template.html',
  styleUrls: ['../../portal.style.scss'],
})

export class ListInfoModalComponent {
  wmiObject: any[] = [];
  wmiObjectDetail: any;
  wmiObjectType: string;
  wmiObjectSubType: any;
  loading: boolean = false;
  user: any;
  objectKeys = Object.keys;
  dateFormatForMoment: string;

  @ViewChild('listFilesModal', { static: true }) public listFilesModal: ModalDirective;
  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

  constructor(
    private storageManager: LocalStoreManager, 
    private devicesServices: DevicesService,
    private _dateFormatService: DateFormatService,
    private loader: LoaderService,
  ) {
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  show(link: string, type?: string) {
    this.loader.show();
    this.getDateTimeFormat();
    this.wmiObjectType = type;
    this.wmiObjectSubType = type.substring(0, type.length - 1);

    this.devicesServices.objectDetails(link)
      .subscribe(response => {
        this.wmiObjectDetail = response.WMIObjectDetailDisplayName;
        this.wmiObject = response[`${this.wmiObjectType}`] ? response[`${this.wmiObjectType}`] : [];

        this.loader.hide();
      }, error => {
        this.loader.hide();
        throw error;
      });

    this.listFilesModal.show();
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;        
      });
  }

  close() {
    this.listFilesModal.hide();
  }
}
