import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { LoaderService } from '../../components/loader/loader.service';
import { Helpers } from '../../core/helpers/customHelpers';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { KEYS } from '../../services/keys';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { Utilities } from '../../services/utilities';
import { SynopsisSelection } from '../../shared/models/synopsis-selection.model';
import { SharedService } from '../../shared/shared.service';
import { SynopsisSelectorComponent } from '../../shared/synopsis-selector/synopsis-selector.component';

@Component({
  selector: 'app-synopsis',
  templateUrl: './synopsis.component.html',
  styleUrls: ['./synopsis.component.scss']
})
export class SynopsisComponent implements OnInit {
  @ViewChild(SynopsisSelectorComponent) synopsisSelector: SynopsisSelectorComponent;
  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();
  synopsis: any;
  user: any;
  columns: number = 4;
  ClientID: any;
  constructor(private storageManager: LocalStoreManager,
    protected utilities: Utilities, private _toastr: ToastrService,
    private sharedService: SharedService,
    public translate: TranslateService, private loader: LoaderService, private route: ActivatedRoute ) {
    this.user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    this.route.params.subscribe(param => {
      if (param['id']) {
        this.ClientID = param['id'];
      }
    });

    if (this.ClientID == null || this.ClientID == undefined) {
      if (GlobalConstants.clientId) {
        this.ClientID = GlobalConstants.clientId;
      }
    }
  }

  ngOnInit() {
    this.getSynopsis();
  }
  getGeneralSynopsisLink(obj) {
    switch (obj.LinkType) {
      case 'AccountList':
        obj.link = '/app/accounts';
        break;

      case 'AgreementList':
        obj.link = '/app/agreements';
        break;

      case 'ContactList':
        obj.link = '/app/contacts';
        break;

      case 'SiteList':
        obj.link = '/app/sites';
        break;

      case 'FacilityList':
        obj.link = '/app/facilities';
        break;

      case 'IPNetworkList':
        obj.link = '/app/ipnetworks';
        break;

      case 'EstimatedUsersList':
        obj.link = '/app/contacts';
        break;

      case 'ConfigList':
        obj.link = '/app/configurations';
        break;

      case 'DeviceList':
        obj.link = '/app/devices';
        break;

      case 'DocumentList':
        obj.link = '/app/documents';
        break;

      case 'CompanyList':
        obj.link = '/app/companies';
        break;

      case 'CabinetList':
        obj.link = '/app/cabinets';
        break;

      default:
        break;
    }

    return obj.link;
  }

  getSynopsis() {
    const key = this.utilities.getSynopsisSelectorKeyByClientId(this.user.CompanyID);
    const selection = this.storageManager.getDataObject<SynopsisSelection>(key);
    this.onselectSynopsisEvent(selection);
  }
  public onselectSynopsisEvent(selection: SynopsisSelection, saveToDatabase = false): void {
    if (selection) {
      const key = this.utilities.getSynopsisSelectorKeyByClientId(this.user.CompanyID);
      localStorage.setItem(key, JSON.stringify(selection));

      if (saveToDatabase) {
        this.sharedService.setSynopsisSelection(selection)
          .subscribe(response => {
            if (response && response.status != "success") {
              this._toastr.error("Unable to save synopsis selection setting", "Something went wrong");
            }
          }, (error) => {
            console.log("Error: ", error)
          });
      }
    }

    this.loader.show();
    this.sharedService.getSynopsis(selection, this.ClientID).pipe(
      takeUntil(this._ngUnsubscribe),
      finalize((() => this.loader.hide()))
    ).subscribe(response => {
      this.synopsis = this.utilities.setUpSynopsis(response, this.columns, true);
      this.synopsisSelector.close();
    }, error => {
      this._toastr.error('Error while getting Synopsis');
      this.loader.hide();
      throw error;
    });
  }

  showCWWarnings() {
    if (localStorage.getItem("CWCheckOnce") == null
      || localStorage.getItem("CWCheckOnce") == "true") {
      if (this.user.hasOwnProperty("CW")) {
        if (this.user.CW == "on") {
          if (this.user.CWBasicAuthState == false) {
            this._toastr.error(this.translate.instant("langCWRestAuthWarningSynopsis"), 'Error',
              {
                disableTimeOut: true,
                enableHtml: true,
                positionClass: 'toast-bottom-right'
              });
          }

          if (this.user.CWComTypesInitState == false) {
            this._toastr.error(this.translate.instant("langCWComTypesWarningSynopsis"), 'Error',
              {
                disableTimeOut: true,
                enableHtml: true,
                positionClass: 'toast-bottom-right'
              });
          }

          if (this.user.CWSyncNeeded == true) {
            this._toastr.error(
              this.translate.instant('langCWSyncNeeded'),
              this.translate.instant('langCWSyncNeededTitle'),
              { timeOut: 0, extendedTimeOut: 0, positionClass: 'toast-bottom-right', tapToDismiss: true, enableHtml: true }
            );
          }

          localStorage.setItem("CWCheckOnce", "false");
        }
      }
    }
  }
  checkCount(count) {
    if (!count)
      return false;
    else if (count === '')
      return false;
    else if (count == 0)
      return false;
    else
      return true;
  }
  public openSynopsisSelector(): void {
    this.synopsisSelector.show(this.user.CompanyID);
  }

}
