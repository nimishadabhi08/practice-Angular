import {
  Component,
  OnInit, ViewEncapsulation, ViewChild, Output, EventEmitter
} from '@angular/core';
import { Router } from '@angular/router';
import { Utilities } from './../../services/utilities';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../shared/shared.service';
import 'bootstrap/dist/js/bootstrap.bundle';
import { CompanyDashboardService } from '../../portal/company-dashboard/company-dashboard.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { TranslateService } from '@ngx-translate/core';
import { LoaderService } from '../../components/loader/loader.service';

@Component({
  selector: 'app-move-objects',
  styleUrls: ['../../portal/portal.style.scss'],
  templateUrl: './move-objects.template.html',
  encapsulation: ViewEncapsulation.None
})
export class MoveObjectsComponent implements OnInit {

  @ViewChild('moveObjectModal', { static: true }) moveObjectModal: ModalDirective;
  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

  loading: boolean = false;
  moveToclients: any = [];
  siteList: any = [];
  moveSiteId: any = null;
  moveclientId: any = null;
  moveType: 'moveObjectsToClient' | 'moveToType' = 'moveObjectsToClient';
  selectedCompany = { clientName: '', clientId: 0 };
  
  type: any = "";
  ids: any = [];
  submitData: any = null;

  typeOptions: any[] = [];
  subTypeOptions: any[] = [];

  moveTypeId: any = null;
  moveSubTypeId: any = null;

  deviceList: any[] = [];
  moveDeviceID: any = null;

  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationType: string = '';
  facilities: any[] = [];
  cabinets: any[] = [];
  cabinetID: any;
  facilityID: any;
  constructor(
    public router: Router,
    private toastr: ToastrService,
    protected sharedService: SharedService,
    protected utilities: Utilities,
    private CompanyDashboardService: CompanyDashboardService,
    private translate: TranslateService,
    private loader: LoaderService,
  ) {
  }

  iconHTML = (icon) => '<i class=\'fa ' + icon + '\'></i> ';

  ngOnInit(): void {

  }

  show(type, ids, clientID?, companyName?) {
    this.selectedCompany.clientName = '';
    this.type = type;
    this.moveclientId = "0";
    this.moveTypeId = "0";
    this.moveSiteId = "0";
    this.moveSubTypeId = "0";
    this.ids = ids;

    this.getCompanyListForMove();

    if (clientID != "" && clientID != "0" && clientID != null) {
      this.selectedCompany.clientName = companyName;
      this.selectedCompany.clientId = clientID;
      this.moveclientId = clientID;
      this.getSites();
    }

  }

  getCompanyListForMove() {
    if (this.moveToclients.length == 0) {
      this.siteList.push({ label: "Select Site To Move", value: "" });
      this.moveToclients.push({ label: "Select Company", value: "0" });

      this.moveclientId = "0";
      this.moveSiteId = "0";

      this.loader.show();
      this.CompanyDashboardService.getCompanyListToMove()
        .subscribe(response => {
          if (response) {
            if (response['Login'] == 'Failed') {
              this.router.navigate(['/login']);
            } else {

              response.forEach(company => {
                this.moveToclients.push({
                  label: company.clientname,
                  value: company.clientid
                })
              });

              this.moveObjectModal.show();
              this.getTypes();
            }
          }
        }, error => {
          console.log('error: ', error);
          this.loader.hide();
        });
    }
    else {
      this.moveObjectModal.show();
      this.getTypes();
    }
  }

  getTypes() {
    this.typeOptions = [];

    if (this.type != 'Site' && this.type != 'Cabinet' && this.type != 'IPNetwork') {

      this.sharedService.getTypes(this.type)
        .subscribe(response => {
          if (response) {
            this.typeOptions = [];
            if (this.type != "KB")
              this.typeOptions.push({ label: "Select " + this.type + " Type", value: "0" });
            else
              this.typeOptions.push({ label: "Select Category", value: "0" });

            this.moveTypeId = "0";

            response.filter(x => {
              switch (this.type) {
                case "Configuration":
                  this.typeOptions.push({ label: x.ConfigObjectType, value: x.ConfigObjectTypeID });
                  break;
                case "KB":
                  this.typeOptions.push({ label: x.KBCategoryName, value: x.KBCategoryID });
                  break;
                default:
                  this.typeOptions.push({ label: x[this.type + "Type"], value: x[this.type + "TypeID"] });
                  break;
              }

            });
          }

          this.loader.hide();

          this.moveObjectModal.show();
        }, error => {
          console.log('Error: ', error);
          this.loader.hide();
        });
    }
    else {
      this.loader.hide();
      this.moveObjectModal.show();
    }
    
  }

  getSubTypes() {
    if (this.type == "Agreement" || this.type == "KB") {

      this.loader.show();
      this.subTypeOptions = [];

      if (this.type == "Agreement")
        this.subTypeOptions.push({
          label: "Select Sub " + this.type + " Type", value: "0"
        });
      else
        this.subTypeOptions.push({
          label: "Select SubCategory", value: "0"
        });

      this.moveSubTypeId = "0";

      setTimeout(() => {
        var query = `&AgreementTypeID=${this.moveTypeId}`;
        if (this.type == "KB")
          query = `&KBCategoryId=${this.moveTypeId}`;

        this.sharedService.getTypes(this.type, query)
          .subscribe(response => {
            if (response) {
              response.filter(x => {
                switch (this.type) {
                  case "Agreement":
                    this.subTypeOptions.push({ label: x[this.type + "SubTypeName"], value: x[this.type + "SubTypeID"] });
                    break;
                  case "KB":
                    this.subTypeOptions.push({ label: x.KBSubCategoryName, value: x.KBSubCategoryID });
                    break;
                }

              });
            }

            this.loader.hide();
          }, error => {
            console.log('error: ', error);
            this.loader.hide();
          });
      }, 0);
    }
  }

  getSites() {
    this.siteList = [];
    if (this.selectedCompany) {
      this.sharedService.getLists('SiteList', this.selectedCompany.clientId)
        .subscribe(response => {
          if (response) {
            this.siteList.push({ label: "Select Site", value: "0" });
            response.filter(x => {
              this.siteList.push({ label: x.Name, value: x.SiteID });
            });
          }
          this.loader.hide();
          this.moveSiteId = "0";
        }, error => {
          console.log('Error: ', error);
          this.loader.hide();
        });
    }
  }

  onCompanyChange(event) {
    this.selectedCompany = event;
    this.moveclientId = event.clientId;
    if (this.type == "Configuration")
      this.getDevices();

    this.getSites();
  }

  getDevices() {
    this.deviceList = [];
    this.deviceList.push({ label: "Select Device", value: "0" });
    this.moveDeviceID = "0";
    this.loader.show();
    this.sharedService.getLists('DeviceList', this.selectedCompany.clientId)
      .subscribe(response => {
        if (response) {
          response.filter(x => {
            this.deviceList.push({ label: x.hostname, value: x.deviceid });
          });
        }
        this.loader.hide();
      }, error => {
        console.log('Error: ', error);
        this.loader.hide();
      });
  }

  closeMoveModal() {
    this.moveObjectModal.hide();
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationType = '';
  }

  confirmationEvent(val) {
    this.proceed();
  }

  moveObjects() {
    if (this.type == "Site" || this.type == "Cabinet") {
      if (this.moveclientId == "0") {
        this.toastr.error(this.translate.instant('langKindlySelectCompanyToMove'));
        return;
      }
      else {
        this.submitData = {
          Data: {
            "IDs": this.ids.join('-'),
            "MoveToClientID": this.moveclientId == "0" ? '' : this.moveclientId
          }
        };
      }
    }
    else if (this.type == "IPNetwork") {
      if (this.moveclientId == "0" && this.moveSiteId == "0") {
        this.toastr.error(this.translate.instant('langKindlySelectCompanyORSiteToMove'));
        return;
      }
      else {
        this.submitData = {
          Data: {
            "IDs": this.ids.join('-'),
            "MoveToClientID": this.moveclientId == "0" ? '' : this.moveclientId,
            "MoveToSite": this.moveSiteId == "0" ? '' : this.moveSiteId
          }
        };
      }
    }
    else if (this.type == "Account" ||
      this.type == "Contact" ||
      this.type == "Configuration" ||
      this.type == "Device" ||
      this.type == "Document" ||
      this.type == "Facility") {
      if (this.moveclientId == "0" && this.moveTypeId == "0" && this.moveSiteId == "0") {
        if (this.type == "Document") {
          this.toastr.error(this.translate.instant('langKindlySelectDocumentTypeToMove'));
          return;
        }
        this.toastr.error(this.translate.instant('langKindlySelectCompany') +'or' + this.type + this.translate.instant('langTypeSiteToMove'));
        return;
      }
      else {
        if (this.type == "Device") {
          if (this.moveclientId != "0" && this.moveSiteId == "0") {
            this.toastr.error(this.translate.instant('langKindlySelectSiteToMove'));
            return;
          }
        }
        if (this.type == "Document") {
          if (this.moveclientId != "0" && this.moveTypeId == "0") {
            this.toastr.error(this.translate.instant('langKindlySelectDocumentTypeToMove'));
            return;
          }
        }
        this.submitData = {
          Data: {
            "IDs": this.ids.join('-'),
            "MoveToClientID": this.moveclientId == "0" ? '' : this.moveclientId,
            "MoveToSite": this.moveSiteId == "0" ? '' : this.moveSiteId,
            "MoveToTypeID": this.moveTypeId == "0" ? '' : this.moveTypeId,
          }
        };

        if (this.type == "Configuration") {
          this.submitData.Data.MoveToDeviceID = (this.moveDeviceID  == "0" ? '' :this.moveDeviceID);
          this.submitData.Data.MoveToSite = '';
        }
      }
      if (this.type == "Device") {
        this.submitData['Data']['MoveToCabinetID'] = this.cabinetID;
        this.submitData['Data']['MoveToFacilityID'] = this.facilityID;
      }
    }
    else if (this.type == "Agreement" || this.type == "KB") {
      if (this.moveclientId == "0"
        && this.moveTypeId == "0"
        && this.moveSubTypeId == "0"
        && this.moveSiteId == "0") {
        if (this.type == "Agreement")
          this.toastr.error(this.translate.instant('langKindlySelectCompanyAgreementSiteCategoryToMove'));
        else
          this.toastr.error(this.translate.instant('langKindlySelectCompanyORCategoryToMove'));

        return;
      }
      else {
        if (this.type == "KB") {
          if (this.moveTypeId != "0" && this.moveSubTypeId == "0") {
            this.toastr.error(this.translate.instant('langKindlySelectSubCategoryToMove'));
            return;
          }
        }

        this.submitData = {
          Data: {
            "IDs": this.ids.join('-'),
            "MoveToClientID": this.moveclientId == "0" ? '' : this.moveclientId,
            "MoveToSite": this.moveSiteId == "0" ? '' : this.moveSiteId,
            "MoveToTypeID": this.moveTypeId == "0" ? '' : this.moveTypeId,
            "MoveToSubTypeID": this.moveSubTypeId == "0" ? '' : this.moveSubTypeId,
          }
        };
      }
    }
    else if (this.type == "Client") {
      if (this.moveType === 'moveObjectsToClient') {
        if (this.moveclientId == "0") {
          this.toastr.error(this.translate.instant('langSelectCompanyToMove'));
          return;
        }
        else {
          this.submitData = {
            Data: {
              "IDs": this.ids.join('-'),
              "MoveToClientID": this.moveclientId == "0" ? '' : this.moveclientId
            }
          };
        }
      }
      else if (this.moveType === 'moveToType') {
        if (this.moveTypeId == "0") {
          this.toastr.error(this.translate.instant('langSelectTypeToMove'));
          return;
        }
        else {
          this.submitData = {
            Data: {
              "IDs": this.ids.join('-'),
              "MoveToTypeID": this.moveTypeId == "0" ? '' : this.moveTypeId
            }
          };
        }
      }
    }

    if (this.ids.length > 0) {

      if (this.type == "Client") {
        this.isConfirmation = true;
        this.confirmationMessage = 'Mass Change/Moving objects to another Company cannot automatically be reversed. Are you sure?';
        this.confirmationMessageHeader = 'Warning';
      }
      else
        this.proceed();
    }

  }

  proceed() {
    this.loader.show();
    this.sharedService.massMoveObjects(this.type, this.submitData)
      .subscribe(response => {
        this.closeConfirmation();
        if (response) {
          if (response['Login'] == 'Failed') {
            this.router.navigate(['/login']);
          }
          else if (response.Status == "Success") {
            this.modalSave.emit();

            this.toastr.success(this.translate.instant('langMassChangeSuccess'));
            this.closeMoveModal();
          }
          else {
            this.toastr.error(this.translate.instant('langCommittingMassMoveError'));
          }
        }

        this.loader.hide();

      }, error => {
          this.closeConfirmation();
        console.log('error: ', error);
        this.loader.hide();
      });
  }

  /**
   * Callback when a radio button is changed and when company is on mass change.
   * 
   * @param event is the event associated with the change
   */
  onCompanyMoveTypeChanged(event) {
    this.moveType = event.target.value;
    
    switch(event.target.value) {
      case 'moveObjectsToClient':
        break;
      case 'moveToType':
        break;
      default:
        break;
    }
  }

  changeSite() {
    this.sharedService.getFacilityListtBySite(this.moveSiteId, this.selectedCompany.clientId).subscribe(response => {
      if (response) {
        this.facilities = [];
        response.filter(x => {
          if (x.SiteFacilities.length > 0) {
            x.SiteFacilities.filter(y => {
              this.facilities.push({ label: y.Name, value: +y.FacilityID });
            });
          }
        });
      }
    }, error => {
      console.log('error', error);
    });

  this.sharedService.getCabinetListBySite(this.moveSiteId, this.selectedCompany.clientId).subscribe(response => {
    if (response) {
      this.cabinets = [];
      response.filter(x => {
        if (x.SiteCabinets.length > 0) {
          x.SiteCabinets.filter(y => {
            this.cabinets.push({ label: y.Name, value: +y.SiteID });
          });
        }
      });
    }
  }, error => {
    console.log('error', error);
  });
  }

  displayFacilityCabinet() {
    if (this.moveSiteId) {
      if (this.moveSiteId == 0)
        return false;
      else
       return true;
    }
    else
      return false;
  }
}
