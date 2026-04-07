import {
  Component,
  OnInit, ViewEncapsulation, ViewChild, OnDestroy, AfterViewChecked, Output, EventEmitter, Input, AfterContentChecked, ChangeDetectorRef
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Utilities } from './../../services/utilities';
import { ToastrService } from 'ngx-toastr';
import { SharedService } from '../../shared/shared.service';
import 'bootstrap/dist/js/bootstrap.bundle';
// import { CompanyDashboardService } from '../../portal/company-dashboard/company-dashboard.service';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';
// import * as CryptoJS from 'crypto-js';
import { LoaderService } from '../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

declare let moment: any;

@Component({
  selector: 'app-object-sheets',
  styleUrls: ['../../portal/portal.style.scss'],
  templateUrl: './object-sheets.template.html',
  encapsulation: ViewEncapsulation.None
})
export class ObjectSheetsComponent implements OnInit,AfterContentChecked {

  loading: boolean = false;
  @Input() itemType: string;
  @Input() itemId: string;
  @Input() displayType: string;
  @Input() public dateFormatForMoment: string;

  current_user: any;

  sheetValue: any;
  sheetName: string = '';
  sheetDescription: string = '';
  isAddSheet: boolean = false;
  isSheetShowDeleted: boolean = false;

  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';

  selectedSheet: any;
  sheetRevisions: [];

  moment = moment;

  @ViewChild('sheetModal', { static: true }) sheetModal: ModalDirective;
  @ViewChild('sheetRevisionsModal', { static: true }) sheetRevisionsModal: ModalDirective;
  

  constructor(
    public router: Router,
    private toastr: ToastrService,
    private storageManager: LocalStoreManager,
    protected sharedService: SharedService,
    protected utilities: Utilities,
    private loader: LoaderService,
    private translate: TranslateService,
    private cdr: ChangeDetectorRef
  ) {
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
  }

  iconHTML = (icon) => '<i class=\'fa ' + icon + '\'></i> ';

  ngOnInit(): void {
    this.getSheets();
  }

  ngAfterContentChecked() {
    this.cdr.detectChanges();
    // call or add here your code
  }

  getSheets() {
    this.sharedService.getSheets(
      this.itemType, this.itemId
    ).subscribe(response => {
      if (response) {
        this.loader.hide();
        this.sheetValue = response;
      }
      else {
        this.toastr.error(this.translate.instant('langGettingSheetError'));
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  addSheet() {
    this.reset();
    this.isAddSheet = true;
  }

  closeSheet() {
    this.isAddSheet = !this.isAddSheet;
  }

  reset() {
    this.sheetName = "";
    this.sheetDescription = "";
  }

  addNewSheet() {
    if (this.sheetName == "")
      this.toastr.error(this.translate.instant('langPleaseProvideSheetName'));
    else {
      const body: any = new URLSearchParams();
      body.set('Name', this.sheetName);
      body.set('Description', this.sheetDescription);
      body.set('SheetId', 0);

      this.sharedService
        .saveSheet(this.itemType, this.itemId, body).subscribe(response => {
          if (response) {
            this.loader.hide();
            this.toastr.success(this.translate.instant('langSheetSaveSuccess'));
            this.isAddSheet = false;
            this.reset();
            this.sheetValue = response;
          }
        }, error => {
          this.loader.hide();
          this.toastr.error(error, null, { positionClass: 'toast-top-left' });
          throw error;
        });
    }
  }

  deleteSheet(sheet) {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to delete sheet ?';
    this.confirmationMessageHeader = 'Delete Sheet';
    this.confirmationId = sheet.SheetID;
    this.confirmationType = 'Sheet';
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Sheet': this.confirmDeleteSheet(val); break;
    }
  }

  confirmDeleteSheet(val: number) {
    if (val) {
      this.loader.show();
      this.sharedService.deleteSheet(val).subscribe(response => {
        this.loader.hide();
        if (response) {
          if (response.Status == true) {
            this.sheetValue = this.sheetValue.filter(x => x.SheetID != val);
            this.toastr.success(this.translate.instant('langSheetDeleteSuccess'));
          } else {
            this.toastr.error(response.Message);
          }

          this.closeConfirmation();
        }
        else {
          this.toastr.error(this.translate.instant('langSheetDeleteFailed'));
        }
      }, error => {
        this.toastr.error(error);
      });
    } else {
      this.loader.hide();
      this.closeConfirmation();
    }
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  closeRevisionModal() {
    this.selectedSheet = null;
    this.sheetRevisionsModal.hide();
  }

  displayRevisions(sheet) {
    this.loader.show();
    this.sharedService.getSheetRevisions(
      sheet.SheetID
    ).subscribe(response => {
      this.loader.hide();
      if (response) {
        this.selectedSheet = sheet;
        this.sheetRevisions = response;
        this.sheetRevisionsModal.show();
      }
      else {
        this.toastr.error(this.translate.instant('langGettingRevisionSheetError'));
      }
    }, error => {
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getSheetLink(SheetID) {
    var id = SheetID + "_" + Math.random();
    return btoa(id);
  }

  updateSheet(field, sheet) {
    //this.loader.show();
    let value;
    if (field == 'SheetName')
      value = sheet.Name;
    else
      value = sheet.Description;

    this.sharedService.updateSheet(sheet.SheetID, field, value).subscribe(response => {
      //this.loader.hide();
      if (response) {
        if (response.Save == 'Success') {
          this.toastr.success(this.translate.instant('langSheetUpdated'));
        } else if (response.Save == 'Failed') {
          this.toastr.error(this.translate.instant('langSheetUpdationFailed'));
        }
      }
    }, error => {
      //this.loader.hide();
      console.log('error', error);
      this.toastr.error(this.translate.instant('langSheetUpdationFailed'));
    });

  }
}
