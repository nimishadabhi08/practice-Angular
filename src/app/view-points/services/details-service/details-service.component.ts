import { Component, HostBinding, OnInit, EventEmitter, Output, ViewEncapsulation, OnDestroy, Injector, AfterViewChecked, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { LocalStoreManager } from '../../../services/local-store-manager.service';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../../shared/shared.service';
import { KEYS } from '../../../services/keys';
import { AppConfig } from '../../../app.config';
import { Utilities } from '../../../services/utilities';
import { take } from 'rxjs/operators';
import { Title } from '@angular/platform-browser';
import { DateFormatService } from '../../../services/date-format.service';
import { PortalDetailsBase } from '../../../portal/base-classes/portal-details-base';
import { DevicesService } from '../../../portal/devices/devices.service';
import { ServicesService } from '../services.service';
import { CurrentCompanyService } from '../../../services/current-company.service';
import { AddEditServiceComponent } from '../add-edit-service/add-edit-service.component';
import { RelationshipDiagramComponent } from '../../../shared/relationship-diagram/relationship-diagram.component';
import { LoaderService } from '../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

declare let moment: any;

@Component({
  selector: 'details-service',
  styleUrls: ['./details-service.style.scss'],
  templateUrl: './details-service.template.html',
  encapsulation: ViewEncapsulation.None
})
export class DetailsServiceComponent extends PortalDetailsBase implements OnInit, OnDestroy, AfterViewChecked {  
  @Output() refreshCompanyName: EventEmitter<any> = new EventEmitter();
  @HostBinding('class') classes = 'service-edit';
  @ViewChild('addEditServiceModal', { static: true }) addEditServiceModal: AddEditServiceComponent;
  @Output() update: EventEmitter<any> = new EventEmitter<any>();
  @ViewChild('relationShipDiagram', { static: true }) relationShipDiagram: RelationshipDiagramComponent;

  moment = moment;
  loading: boolean = false;
  deviceId = 0;
  device: any;
  interactions: any[] = [];
  ClientID: any = 0;
  interactionCount: number = 0;
  select2Options: any = {
    theme: 'bootstrap',
    width: '100%',
    openOnEnter: true,
    createSearchChoice: function (term, data) {
      if ($(data).filter(function () {
        return this.text.localeCompare(term) === 0;
      }).length === 0) {
        return { id: term, text: term };
      }
    },
  };
  isError: boolean = false;
  errorMessage: string;
  private readonly baseURL = this._config.config.rootURL;
  objectKeys = Object.keys;
  services: any[] = [];
  config: any;
  dateFormatForMoment: string;
  accessDeniedResponse: any = null;

  constructor(
    injector: Injector,
    public router: Router,
    private route: ActivatedRoute,
    private storageManager: LocalStoreManager,
    protected devicesService: DevicesService,
    toastr: ToastrService,
    public sharedService: SharedService,
    private _config: AppConfig,
    protected utilities: Utilities,
    private titleService: Title,
    config: AppConfig,
    private _dateFormatService: DateFormatService,
    private servicesService: ServicesService,
    private currentCompanyService: CurrentCompanyService,
    private loader: LoaderService,
    private translate:TranslateService
  ) {
    super(injector);
    route.params.pipe(take(1)).subscribe(params => {
      this.resetTabs();
      this.deviceId = params['editId'] ? params['editId'] : 0;
      this.ClientID = params['id'] ? params['id'] : 0;
      this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
      this.loader.show();
      this.getDateTimeFormat();
      this.getDevices();
      this.config = config.getConfig();
    });
  }

  ngAfterViewChecked() {
    const init = localStorage.getItem('init')

    if (init && init == 'Device') {
      this.getDevices();
      localStorage.removeItem('type');
      localStorage.removeItem('init');
    }
  }

  ngOnInit(): void {
    this.objectsToBreadcrumb = [];
    this.getServices();
  }

  ngOnDestroy() {
    this.titleService.setTitle(AppConfig.DEFAULT_TITLE);
    this._ngUnsubscribe.next(true);
    this._ngUnsubscribe.complete();
  }

  async getDevices(val?) {
    try {
        const deviceResponse = await this.devicesService.getDevice(this.deviceId, this.ClientID, 'View').toPromise();
        this.handleDeviceResponse(deviceResponse, val);
    } catch (error) {
      this.loader.hide();

      if (this.errorMessage)
        this.toastr.error(this.errorMessage);
      else
        this.toastr.error(this.translate.instant('langGettingDeviceError'));

      // this.router.
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  handleDeviceResponse(response: any, val?: any): any {
    if (response) {
      if (response.AccessDenied) {
        this.isError = true;
        this.errorMessage = response.Message;
        this.accessDeniedResponse = response;
      }
      else if (response.Error) {
        this.isError = true;
        this.errorMessage = response.Error;
      } else {
        this.device = response;
        this.isError = false;
        this.device.ContactName = this.device.ContactName == null || this.device.ContactName == 'null'
          ? ''
          : this.device.ContactName.trim();

        if (response.ClientName) {
          this.currentCompanyService.setCurrentCompany(this.ClientID.toString(), response.ClientName);
          this.refreshCompanyName.emit();
        }

        this.sharedService.setTitle(response.HTMLTitle);
      }
    }
  }

  getServices() {
    this.loader.show();
    this.servicesService.getService(this.deviceId, 'View')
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

  updateDevice(device, isTxt) {
    var URL = this.config.apiURL + '/updates/?rID=WMI&fID=Update1&DeviceID=' + device.DeviceID + '&Method=Edit&ClientID=' + device.ClientID + "&SiteID=" + device.SiteID;
    if (isTxt)
      URL = URL + "&Txt=1";

    // window.location.href = URL;
    window.open(URL, '_blank');
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  gotTo(type, id) {
    return [`/app/${type}/${this.ClientID}/${id}`];
  }

  editModal() {
    console.log(this.device);
    this.addEditServiceModal.show({
      ID: this.device.DeviceID,
      ClientID: this.device.ClientID,
    });
  }

  deleteDevice() {

  }

  showDiagram() {
    this.relationShipDiagram.show(this.deviceId, "Device", this.device.Title);
  }
}
