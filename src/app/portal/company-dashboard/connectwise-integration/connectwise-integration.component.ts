import { Component, OnInit, ViewChild } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { LoaderService } from '../../../components/loader/loader.service';
import { ModalProgressComponent } from '../../../shared/components/modal-progress/modal-progress.component';
import { CompanyDashboardService } from '../company-dashboard.service';
import { ConnectwiseIntegrationService } from './service/connectwise-integration.service';

@Component({
  selector: 'connectwise-integration-company',
  templateUrl: './connectwise-integration.component.html',
  styleUrls: ['../../../portal/portal.style.scss']
})
export class ConnectwiseIntegration implements OnInit {
  @ViewChild('connectwiseIntegrationModal', { static: true }) public connectwiseIntegrationModal: ModalDirective;
  private reportCancelation: Subject<boolean> = new Subject<boolean>();
  @ViewChild(ModalProgressComponent, { static: false }) modalProgress: ModalProgressComponent;
  connectwiseCustomerImportSettings: any;
  ClientID: string = '';
  ClientName: string = '';
  ForeignClientID: string = '';
  siteOptions = [];
  ImportConnectWiseConfigurations: boolean = false;
  selectedDefaultSite: string = '';
  CWImportConfigurations: any;
  congfurationType = [];
  resyncPasswordsArray = [];
  selectedCongfurationType: any;
  maxElements: number;
  progressReport: number = 0;
  currentReportItem = '';
  resync: boolean = false;
  percentage = 0;
  selectedPasswordsImporCount: number = 0;
  canCancel = true;
  filterByStatus = '';
  FilterCWDeviceTypes = [];
  CWDeviceTypes = [];
  isShow: boolean = false;
  showDefaultSite: boolean = false;
  constructor(private loader: LoaderService,
    private translate: TranslateService,
    private service: ConnectwiseIntegrationService, private toastr: ToastrService, private companyDashboardService: CompanyDashboardService) { }

  ngOnInit() {

  }

  show(clientID, clientName, foreignClientID, isShow) {
    this.ClientID = clientID;
    this.ClientName = clientName;
    this.ForeignClientID = foreignClientID;
    this.getConnectwiseCustomerImportSettings();
    this.isShow = isShow;
    this.connectwiseIntegrationModal.show();
  }

  public onHide() {
    this.siteOptions = [];
    this.congfurationType = [];
    this.resyncPasswordsArray = [];
    this.FilterCWDeviceTypes = [];
    this.CWDeviceTypes = [];
    this.ImportConnectWiseConfigurations = null;
    this.isShow = false;

    this.connectwiseIntegrationModal.hide();
  }

  getConnectwiseCustomerImportSettings() {
    this.loader.show();
    this.siteOptions = [];
    this.showDefaultSite = false;
    this.service.getConnectwiseCustomerImportSettings(this.ClientID, this.ClientName)
      .subscribe(response => {
        this.connectwiseCustomerImportSettings = response;
        if (response && response.CWDefaultSite) {
          response.CWDefaultSite.Options[0].RadioOptions.forEach((site) => {
            this.siteOptions.push({
              label: site.Name,
              value: site.SiteID
            });
            if (site.Selected) {
              this.selectedDefaultSite = site.SiteID;
            }
          });
        }
      
        this.showDefaultSite = true;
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
        ItemType: "CWEnableDisableSync",
        Data: {
          CW: enableDisableValue,
          ClientID: this.ClientID,
          ForeignClientID: this.ForeignClientID
        }
      };

      const response = await this.service.updatePassportalMSPCustomerSettings(data).toPromise();

      if (response && response.Success === true) {
        this.toastr.success(response.Message);
        this.connectwiseCustomerImportSettings.CWEnableDisableSyncButtonDisplay = false;
        //this.connectwiseCustomerImportSettings.PassportalAccountsDisplay = false;
        this.connectwiseCustomerImportSettings.CWeCheckCompanyButtonDisplay = true;
        this.connectwiseCustomerImportSettings.CWResyncCompanyButtonDisplay = false;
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
    var responseItem = await this.service.getResyncCompany(ItemID).toPromise();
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
      const response = await this.service.resyncCompanyItem(data).toPromise();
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
      this.maxElements = 0;
      this.progressReport = 0;
      this.modalProgress.close(false);
    }
  }

  public async resyncPasswords() {
    try {
      this.loader.show();
      this.resyncPasswordsArray = [];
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
        ItemType: "CWDefaultSite",
        Data: {
          Value: this.selectedDefaultSite,
          ClientID: this.ClientID,
        }
      };

      const response = await this.service.updatePassportalMSPCustomerSettings(data).toPromise();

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

  async getCWImportConfigurationsText() {
    try {
      this.loader.show();
      this.FilterCWDeviceTypes = [];
      const response = await this.service.getCWImportConfigurationsText(this.ClientID).toPromise();

      if (response && response.Success === true) {
        this.ImportConnectWiseConfigurations = true;
        this.CWImportConfigurations = response;
        this.CWDeviceTypes = response.CWDeviceTypes;
        this.FilterCWDeviceTypes = response.CWDeviceTypes;
        this.FilterCWDeviceTypes.forEach((device) => {
          if (!device.ErrorText || !device.Disabled) {
            device.CWDevices.forEach((obj) => {
              obj.checked = false;
            });
          }
        });
        if (response && response.CWCongfurationType) {
          response.CWCongfurationType.Options[0].RadioOptions.forEach((congfurationType) => {
            if (congfurationType.Text == "" && congfurationType.Value == "")
              congfurationType.Text = "Select Configuration Type";

            this.congfurationType.push({
              label: congfurationType.Text,
              value: congfurationType.Value
            });
            if (congfurationType.Selected) {
              this.selectedCongfurationType = congfurationType.Value;
            }
          });
        }


        this.filterByStatus = this.CWImportConfigurations.CWCongfurationStatus.Text;
        this.loader.hide();
      } else {
        this.ImportConnectWiseConfigurations = false;
        this.loader.hide();
      }

    } catch (error) {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langGetCWImportConfigurationsTextError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  onReportCancel() {
    this.reportCancelation.next();
  }
  filterConfiguration() {
    this.FilterCWDeviceTypes = this.CWDeviceTypes.filter((obj) => obj.CWDeviceTypeName == this.selectedCongfurationType || obj.CWDeviceTypeName.includes(this.selectedCongfurationType));
    if (this.selectedCongfurationType == '')
      this.FilterCWDeviceTypes = this.CWDeviceTypes;
  }
  checkALL() {
    this.FilterCWDeviceTypes.forEach((device) => {
      if (!device.ErrorText && !device.Disabled) {
        device.CWDevices.forEach((obj) => {
          if (!obj.Disabled)
            obj.checked = true;
        });
      }
    });
  }
  unCheckALL() {
    this.FilterCWDeviceTypes.forEach((device) => {
      if (!device.ErrorText && !device.Disabled) {
        device.CWDevices.forEach((obj) => {
          if (!obj.Disabled)
            obj.checked = false;
        });
      }
    });
  }
  import() {
    this.loader.show();
    var checkedDevice = [];
    var checkedArray = [];
    if (this.FilterCWDeviceTypes) {
      this.FilterCWDeviceTypes.forEach((device) => {
        checkedDevice = [];
        device.CWDevices.forEach((item) => {
          if (item.checked == true) {
            checkedDevice.push(item.CWDeviceID);
          }
        });
        if (checkedDevice.length > 0) 
          checkedArray.push({ CWDeviceType: device.CWDeviceType, checkedDevice: checkedDevice });
      });
      this.importItem(checkedArray);
    }

  }


  async importItem(checkedArray) {
    try {
      if (checkedArray) {
        checkedArray.forEach(async (checkDevice,index) => {
          const data = {
            ItemType: '',
            ItemID: 0,
            Data: {
              ClientID: this.ClientID,
              CWDeviceType: checkDevice.CWDeviceType,
              CWDeviceID: checkDevice.checkedDevice.toString(),
            }
          };
          var response = await this.service.ConnectwiseCustomerImportConfigurations(data, this.ClientID).toPromise();
          if (response) {
            if (response['Success'] === true) {
              if (index == checkedArray.length - 1) {
                this.getCWImportConfigurationsText();
              }
              this.toastr.success(response['Message']);
            } else if (response['Success'] === false) {
              this.toastr.error(response['Message'], '', { enableHtml: true });
            } else {
              this.toastr.error(this.translate.instant('langImportError'));
              console.log('response: ', response);
            }
          }
        });
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langImportError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  kbURL(url) {
    window.open(url, "_blank");
  }
  async checkCompanyURL() {
    try {
      this.loader.show();
      const response = await this.companyDashboardService.checkCompanyByType('AT', this.ClientName).toPromise();
      if (response) {
        if (response.Status === true) {
          this.connectwiseCustomerImportSettings.CWEnableDisableSyncButtonDisplay = true;
          this.connectwiseCustomerImportSettings.CWCheckCompanyButtonDisplay = false;
          this.connectwiseCustomerImportSettings.CWResyncCompanyButtonDisplay = true;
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
  checkValue(value, MainDeviceIndex, CWDeviceIndex) {
    this.FilterCWDeviceTypes[MainDeviceIndex].CWDevices[CWDeviceIndex]['checked'] = value.target.checked
  }
}
