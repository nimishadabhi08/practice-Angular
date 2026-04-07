import {
  Component,
  HostBinding,
  OnInit,
  ViewChild,
  EventEmitter,
  Output,
  OnDestroy
} from '@angular/core';
import { Router } from '@angular/router';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { KEYS } from '../../../services/keys';
import { AppConfig } from './../../../app.config';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../../shared/shared.service';
import { DateFormatService } from '../../../services/date-format.service';
import { SidebarService } from '../../../layout/sidebar/sidebar.service';
import { GlobalConstants } from '../../../core/helpers/global-constants';
import { Helpers } from '../../../core/helpers/customHelpers';
import { DevicesService } from '../../../portal/devices/devices.service';
import { ServicesService } from '../services.service';
import { LoaderService } from '../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

declare let moment: any;

@Component({
  selector: 'app-add-edit-service',
  templateUrl: './add-edit-service.component.html',
  styleUrls: ['./add-edit-service.component.scss']
})
export class AddEditServiceComponent implements OnInit, OnDestroy {
  @HostBinding('class') classes = 'service-edit';
  @ViewChild('addEditServiceModal', { static: true }) public addEditServiceModal: ModalDirective;
  @Output() update: EventEmitter<any> = new EventEmitter<any>();
  emptyRelationships: boolean;

  moment = moment;
  device: any;
  deviceValue: any;
  deviceId: any;
  clientId: any;
  loading: boolean = false;
  page: string;
  company: any;
  current_user: any;
  config: any;
  form: any;
  private readonly baseURL = this._config.config.rootURL;
  services: any[] = [];
  dateFormatForMoment: string;
  submitStatus: boolean = false;
  saving: boolean = false;

  constructor(
    public router: Router,
    private storageManager: LocalStoreManager,
    private _config: AppConfig,
    private sharedService: SharedService,
    private sidebarService: SidebarService,
    private toastr: ToastrService,
    private _dateFormatService: DateFormatService,
    private devicesService: DevicesService,
    private servicesService: ServicesService,
    private loader: LoaderService,
    private translate:TranslateService
  ) {
  }

  ngOnInit(): void {
    this.company = '';
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    this.device = {
      Name: '',
      ClientID: 0,
      ExpireDate: undefined,
      Description: '',
      Representative: '',
      WebSite: '',
      TechTel: '',
      SalesTel: '',
      Fax: 0,
    };

    this.deviceValue = {
      company: ''
    };

    this.config = this._config.getConfig();
  }

  ngOnDestroy() {
  }

  show(device: any): void {
    this.reset();
    this.loader.show();
    this.deviceValue = device;
    this.deviceId = device.ID;
    this.clientId = device.ClientID;
    this.page = device.page;
    this.getDateTimeFormat();
    this.getServices();
    this.addEditServiceModal.show();
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  close() {
    this.closeModal();
  }

  closeModal() {
    Helpers.handleTemplateData(this.deviceValue.deviceID);
    this.addEditServiceModal.hide();
    this.sharedService.resetZoom();
    this.addEditServiceModal.hide();
  }

  getServices() {
    this.loader.show();
    this.servicesService.getService(this.deviceId, 'Edit')
      .subscribe(response => {
        if (response) {
          this.services = response.Services;
        }
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  async onSubmit(val?) {
    this.loader.show();
    this.saving = true;
    const saveid = 1;
    const body: any = new URLSearchParams();

    body.set('DeviceID', this.deviceId);
    body.set('ClientID', this.clientId);
    body.set('Method', 'Edit');
    
    this.services.filter(x => {
      if (x.selected) {
        body.set(`Service${x.ServiceNameID}`, 'on');
        body.set(`ServiceDescription${x.ServiceNameID}`, `${x.ServiceDescription}`);
      }
    });

    try {
      const deviceSaveResponse = await this.devicesService.save(saveid, this.device.ClientID, body).toPromise();

      if (deviceSaveResponse.Save == 'Success') {
        this.toastr.success(this.translate.instant('langDeviceSavedSuccess'), null, { positionClass: 'toast-top-left' });     
        
        const clientId = GlobalConstants.clientId;
        if (clientId && Number(GlobalConstants.clientId) !== Number(this.device.ClientID)) {
          this.sidebarService.getLeftMenu(this.device.ClientID);
        }

        if (val) {                              
          this.close();
        }
      } else {
        this.toastr.error(this.translate.instant('langDeviceSavedError'), null, { positionClass: 'toast-top-left' });
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langDeviceSavedError'), null, { positionClass: 'toast-top-left' });
      throw error;
    } finally {
      this.loader.hide();
      this.saving = false;
    }
  }

  saveAndClose() {
    this.onSubmit(true);
  }

  reset() {
    this.services = [];
  }

  onHide() {
    
  }
}
