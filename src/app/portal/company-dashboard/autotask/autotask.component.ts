import { Component, OnInit, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { AppConfig } from '../../../app.config';
import { LoaderService } from '../../../components/loader/loader.service';
import { ModalProgressComponent } from '../../../shared/components/modal-progress/modal-progress.component';
import { CompanyDashboardService } from '../company-dashboard.service';
import { AutoTaskService } from './service/autotask.service';

@Component({
  selector: 'autotask-company',
  templateUrl: './autotask.component.html',
  styleUrls: ['../../../portal/portal.style.scss']
})
export class AutotaskComponent implements OnInit {
  @ViewChild('autoTaskModal', { static: true }) public autoTaskModal: ModalDirective;
  private reportCancelation: Subject<boolean> = new Subject<boolean>();
  @ViewChild(ModalProgressComponent, { static: false }) modalProgress: ModalProgressComponent;
  autoTaskCustomerImportSettings: any;
  ClientID: string = '';
  ClientName: string = '';
  ForeignClientID: string = '';
  siteOptions = [];
  ImportAutotaskConfigurations: boolean = false;
  selectedDefaultSite: string = '';
  ATImportConfigurations: any;
  typeOptions = [];
  resyncPasswordsArray = [];
  selectedType: any;
  maxElements: number;
  progressReport: number = 0;
  currentReportItem = '';
  resync: boolean = false;
  percentage = 0;
  selectedPasswordsImporCount: number = 0;
  canCancel = true;
  filterByStatus = '';
  FilterATDeviceTypes = [];
  ATDeviceTypes = [];
  fieldMapping: any;
  fieldMappingDropdown = [];
  ImportAutotaskMessage = '';
  showDefaultSite: boolean = false;
  readonly baseURL = this._config.config.rootURL;
  constructor(private loader: LoaderService,
    private translate: TranslateService,
    private service: AutoTaskService, private toastr: ToastrService,
    private companyDashboardService: CompanyDashboardService, private _config: AppConfig) { }

  ngOnInit() {

  }

  show(clientID, clientName, foreignClientID) {
    this.ClientID = clientID;
    this.ClientName = clientName;
    this.ForeignClientID = foreignClientID;
    this.getAutotaskCustomerConfigurationSettings();
    this.fieldMapping = null;
    this.autoTaskModal.show();
  }

  public onHide() {
    this.siteOptions = [];
    this.typeOptions = [];
    this.resyncPasswordsArray = [];
    this.FilterATDeviceTypes = [];
    this.ATDeviceTypes = [];
    this.ImportAutotaskConfigurations = null;
    this.fieldMapping = null;
    this.autoTaskModal.hide();
  }

  getAutotaskCustomerConfigurationSettings() {
    this.loader.show();
    this.siteOptions = [];
    this.showDefaultSite = false;
    this.service.getAutotaskCustomerConfigurationSettings(this.ClientID)
      .subscribe(response => {
        this.autoTaskCustomerImportSettings = response;
        response.ATDefaultSite.Options[0].RadioOptions.forEach((site) => {
          this.siteOptions.push({
            label: site.Name,
            value: site.SiteID.toString()
          });
          if (site.Selected) {
            this.selectedDefaultSite = site.SiteID;
          }
        });
        this.showDefaultSite = true;;
        this.loader.hide();
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  public async enableDisableSync(enableDisableValue) {
    //errorBackend
    try {
      this.loader.show();
      const data = {
        ItemType: "ATEnableDisableAutotaskSync",
        Data: {
          AT: enableDisableValue,
          ClientID: this.ClientID,
        }
      };

      const response = await this.service.autotasktCustomerConfigurationSettingsUpdate(data).toPromise();

      if (response && response.Success === true) {
        this.toastr.success(response.Message);
        this.autoTaskCustomerImportSettings.EnableDisableAutotaskSyncButtonText = response.EnableDisableAutotaskSyncButtonText;
      } else if (response.Success === false) {
        this.toastr.error(response.Message, '', {
          timeOut: 400
        });
      } else {
        this.toastr.error(this.translate.instant('langUpdateSettingError'));
        console.log('response: ', response);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langUpdateSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }
  public async resyncPasswordsPerItem(ItemType, ItemID, data) {
    var responseItem = await this.service.AutotaskResyncCompanyItem(ItemType, ItemID, data).toPromise();
    if (responseItem['Status']) {
      this.progressReport++;
    }
  }
  public async resyncPasswordsForItem() {
    if (this.selectedPasswordsImporCount < this.resyncPasswordsArray.length) {
      const item = this.resyncPasswordsArray[this.selectedPasswordsImporCount]
      this.currentReportItem = item.type + ' - ' + item.name
      const data = {
        ItemType: item.type,
        ItemID: item.id,
        Data: {
          ClientID: this.ClientID,
        }
      };
      const response = await this.service.AutotaskResyncCompanyItem(item.type, item.id, data).toPromise();
      if (response) {
        this.progressReport++;
      } else {
        this.toastr.error(this.translate.instant('langResyncCompanyError'));
      }

      this.selectedPasswordsImporCount++;
      this.resyncPasswordsForItem();
    }
    else {
      this.selectedPasswordsImporCount = 0;
      this.toastr.success(this.translate.instant('langSuccess'));
      this.modalProgress.close(false);
    }
  }

  public async resyncPasswords() {
    try {
      this.loader.show();
      this.resyncPasswordsArray = [];
      this.maxElements = 0;
      this.progressReport = 0;
      const response = await this.service.resyncPasswords(this.ForeignClientID).toPromise();
      if (response && response.Success === true) {
        Object.keys(response).forEach(key => {
          if (response[key] && response[key].length > 0)
            response[key].forEach(value => {
              this.resyncPasswordsArray.push(value);
            });
        });
        this.maxElements = this.resyncPasswordsArray.length;
        this.modalProgress.show();
        this.resync = true;
        this.resyncPasswordsForItem();

      } else if (response.Success === false) {
        this.toastr.error(response.Message, '', {
          timeOut: 4000
        });
      } else {
        this.toastr.error(this.translate.instant('langResyncAllPassError'));
        console.log('response: ', response);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langResyncAllPassError'));
      throw error;
    } finally {
      //this.maxElements = 0;
      //this.modalProgress.close();
      //this.progressReport = 0;
      this.loader.hide();
    }
  }
  async onSelectedDefaultSiteChange() {
    try {
      this.loader.show();
      const data = {
        ItemType: "ATDefaultSite",
        Data: {
          Value: this.selectedDefaultSite,
          ClientID: this.ClientID,
        }
      };

      const response = await this.service.autotasktCustomerConfigurationSettingsUpdate(data).toPromise();

      if (response && response.Success === true) {
        this.toastr.success(response.Message);
      } else if (response.Success === false) {
        this.toastr.error(response.Message, '', {
          timeOut: 400
        });
      } else {
        this.toastr.error(this.translate.instant('langUpdateSettingError'));
        console.log('response: ', response);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langUpdateSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  async getATImportConfigurationsText() {
    try {
      this.loader.show();
      this.FilterATDeviceTypes = [];
      this.fieldMapping = null;
      const response = await this.service.autotaskImportCustomerConfigurationSettings(this.ClientID).toPromise();
      if (response) {
        this.ATImportConfigurations = response;
        this.ImportAutotaskConfigurations = true;
        if (response.Success === true) {
          this.ATDeviceTypes = response.ATDeviceTypes;
          this.FilterATDeviceTypes = response.ATDeviceTypes;
          this.FilterATDeviceTypes.forEach((device) => {
            device.ATDevices.forEach((obj) => {
              obj['checked'] = false;
            });
          });
          response.ATCongfurationType.Options[0].RadioOptions.forEach((status) => {
            this.typeOptions.push({
              label: status.Text,
              value: status.Type
            });
            if (status.Selected) {
              this.selectedDefaultSite = status.Value;
            }
          });
          this.loader.hide();
        } else {
          this.ImportAutotaskMessage = response.Message;
          this.loader.hide();
        }
      }

    } catch (error) {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langGetATImportConfigurationsTextError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  onReportCancel() {
    this.reportCancelation.next();
  }
  filterConfiguration(event) {
    this.FilterATDeviceTypes = this.ATDeviceTypes.filter((obj) => obj.ATDeviceType == event.value);
    if (this.selectedType == '' || this.selectedType == 0)
      this.FilterATDeviceTypes = this.ATDeviceTypes;
  }
  checkALL() {
    this.FilterATDeviceTypes.forEach((device) => {
      device.ATDevices.forEach((obj) => {
        if (!obj.Disabled) {
          obj['checked'] = true;
        }
      });
    });
  }
  unCheckALL() {
    this.FilterATDeviceTypes.forEach((device) => {
      device.ATDevices.forEach((obj) => {
        if (!obj.Disabled) {
          obj['checked'] = false;
        }
      });
    });
  }
  checkValue(value, MainDeviceIndex, ATDeviceIndex) {
    this.FilterATDeviceTypes[MainDeviceIndex].ATDevices[ATDeviceIndex]['checked'] = value.target.checked
  }
  import() {
    this.loader.show();
    try {
     
      var checkedArray = [];
      if (this.FilterATDeviceTypes) {
        this.FilterATDeviceTypes.forEach((device) => {
          device.ATDevices.forEach((item) => {
            if (item.checked == true) {
              checkedArray.push(item.ATDeviceID);
            }
          });
        });
      }
      const data = {
        ItemType: "",
        ItemID: 0,
        Data: {
          ClientID: this.ClientID,
          ATDevices: checkedArray.toString(),
        }
      };
      this.service.autotasktCustomerImportConfigurations(data).subscribe((response) => {
       
        if (response) {
          if (response['Status'] === true) {
            this.toastr.success(response['Message']);
            this.getATImportConfigurationsText();
          } else if (response['Status'] === false) {
            this.toastr.error(response['Message'], '', { enableHtml: true });
          } else {
            this.toastr.error(this.translate.instant('langImportError'));
            console.log('response: ', response);
          }
        }
      }, error => {
        console.log('error: ', error);
        this.loader.hide();
      });
    }
    catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileImportDevice'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }
  kbURL(url) {
    window.open(url, "_blank");
  }

  async checkCompany() {
    try {
      this.loader.show();
      const response = await this.companyDashboardService.checkCompanyByType('AT', this.ClientName).toPromise();
      if (response) {
        if (response.Status === true) {
          this.autoTaskCustomerImportSettings.EnableDisableAutotaskSyncButtonText == 'Disable Autotask Sync';
          this.autoTaskCustomerImportSettings.CheckAutotaskCompanyButtonDisplay = false;
          this.toastr.success(response.Message);
        } else if (response.Status === false) {
          this.toastr.error(response.Message, '', { enableHtml: true });
        } else {
          this.toastr.error(this.translate.instant('langUpdateSettingError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langUpdateSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  async fieldMappings() {
    try {
      this.loader.show();
      this.ImportAutotaskConfigurations = false;
      const response = await this.service.fieldMapping(this.ClientID).toPromise();
      if(response && response.Success === true) {
        this.fieldMapping = response;
        response.Dropdowns[0].MappingFields.forEach((field) => {
          this.fieldMappingDropdown.push({
            label: field.Text,
            value: field.Value
          });
        });
        this.loader.hide();
      } else {
        
        this.loader.hide();
      }

    } catch (error) {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langGetFieldMapping'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }
  async changePortalField(event, field) {
    try {
      this.loader.show();
      const data = {
        ItemType: 'ATPortalFieldMap',
        Data: {
          ATField: field.AutotaskField,
          PortalField: event.value,
          ClientID: this.ClientID
        }
      };
      const response = await this.service.autotaskMapUpdate(data).toPromise();
      if (response && response.Success === true) {
        field.change = true;
        this.loader.hide();
      } else {

        this.loader.hide();
      }

    } catch (error) {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langErrorMapUpdate'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }
}
