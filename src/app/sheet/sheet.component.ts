import {
  Component,
  OnInit, ViewEncapsulation, ViewChild, OnDestroy, AfterViewChecked, Output, EventEmitter, Input
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import 'bootstrap/dist/js/bootstrap.bundle';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { LocalStoreManager } from '../services/local-store-manager.service';
import { SharedService } from '../shared/shared.service';
import { KEYS } from '../services/keys';
import { Subscription } from 'rxjs';
import * as CryptoJS from 'crypto-js';
import { LoaderService } from '../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { finalize } from 'rxjs/operators';


declare let moment: any;
declare let jQuery: any;

@Component({
  selector: 'app-sheet-page',
  styleUrls: ['./sheet.style.scss'],
  templateUrl: './sheet.template.html',
  encapsulation: ViewEncapsulation.None
})

export class SheetComponent implements OnInit {

  private paramsSub: Subscription;

  loading: boolean = false;
  itemType: string;
  itemId: string;
  displayType: string;

  current_user: any;

  selectedSheet: any;
  sheetId: number;
  fieldId: number;
  field: any;
  templateId: any;
  isRevision: boolean = false;

  type: string = "Object";
  draftTimeString: string = '';
  draftTime: number;
  sheetDraftInterval: any;
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  isFullScreen: boolean = false;
  isTemplate: boolean = false;
  submitType: string = '';
  draftExists: boolean;
  discardDraftText: string;
  sheetMode?: 'edit' | 'read';
  oldData: any;
  min: any;
  sec: any;
  sheetID: any;
  sheetSubmitType: any;
  typeOfObject: any;
  @ViewChild('sheetModal', { static: true }) sheetModal: ModalDirective;
  @ViewChild('sheetRevisionsModal', { static: true }) sheetRevisionsModal: ModalDirective;

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private toastr: ToastrService,
    private storageManager: LocalStoreManager,
    protected sharedService: SharedService,
    private loader: LoaderService,
    private translate: TranslateService
  ) {
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);

    this.paramsSub = route.params.subscribe(params => {
      this.paramsSub = this.route.queryParams
        .subscribe(queryParams => {
          if (queryParams.displaytype) {
            this.displayType = queryParams.displaytype;
          }
          else
            this.displayType = "edit";

          if (!this.current_user.addpermissions)
            this.displayType = "view";

          if (queryParams.revision)
            this.isRevision = queryParams.revision;

          if (queryParams.type) {
            this.type = queryParams.type
          }

          if (queryParams.templateid && queryParams.itemid && queryParams.itemtype) {
            this.type = "Template";
          }
          this.isTemplate = this.type == 'Template' ? true : false;

          if (this.displayType == "edit") {
            this.startDraftTimer();
          }

          if (this.type == "Object") {
            this.sheetId = params['id'] ? this.getSheetID(params['id']) : 0;
            if (this.isRevision)
              this.displayRevision();
            else
              this.displaySheet();
          }
          else {
            this.fieldId = params['id'] ? this.getSheetID(params['id']) : 0;
            // Find field from the template
            if (queryParams.templateid && queryParams.itemid && queryParams.itemtype) {
              this.itemId = queryParams.itemid;
              this.itemType = queryParams.itemtype;
              this.templateId = queryParams.templateid;
              var localStorageFieldId = 'field_' + this.templateId + "_" + this.itemType + "_" + this.itemId + "_" + this.fieldId;
              const field = localStorage.getItem(localStorageFieldId) != '' ? JSON.parse(localStorage.getItem(localStorageFieldId)) : undefined;
              if (field)
                this.field = field;
            }
          }
        });
    });
  }

  iconHTML = (icon) => '<i class=\'fa ' + icon + '\'></i> ';

  ngOnInit(): void {
    jQuery("body").css("zoom", "100%");
  }
  ngOnDestroy(): void {
      this.clearDraftInterval();
  }
  updateSheet(val) {
    this.loader.show();
    if (this.type == "Object") {
      this.sharedService.updateSheet(this.selectedSheet.SheetID, "Sheet", this.selectedSheet.Sheet).subscribe(response => {
        this.loader.hide();
        if (response) {
          if (response.Save == 'Success') {
            this.toastr.success(this.translate.instant('langSheetUpdated'));
            if (val)
              window.close();
          } else if (response.Save == 'Failed') {
            this.toastr.error(this.translate.instant('langSheetUpdationFailed'));
          }
        }
      }, error => {
        this.loader.hide();
        console.log('error', error);
        this.toastr.error(this.translate.instant('langSheetUpdationFailed'));
      });
    }
    else {
      const body = new URLSearchParams();
      body.set('field' + this.fieldId, this.field.FieldValue);

      this.sharedService.saveTemplateSheet(this.itemType, this.itemId, body).subscribe(response => {
        this.loader.hide();
        if (response) {
          if (response.Save == 'Success') {

            var localStorageFieldId = 'field_' + this.templateId + "_" + this.itemType + "_" + this.itemId + "_" + this.fieldId;
            localStorage.setItem(localStorageFieldId, JSON.stringify(this.field));

            this.toastr.success(this.translate.instant('langSheetUpdated'));
            if (val)
              window.close();
          } else if (response.Save == 'Failed') {
            this.toastr.error(this.translate.instant('langSheetUpdationFailed'));
          }
        }
      }, error => {
        this.loader.hide();
        console.log('error', error);
        this.toastr.error(this.translate.instant('langSheetUpdationFailed'));
      });
    }
  }

  onSheetChange(sheetValue) {
    this.selectedSheet.Sheet = JSON.stringify(sheetValue);
  }

  displayRevision() {
    this.loader.show();
    this.sharedService.getSheetRevisionByRevisionID(
      this.sheetId
    ).subscribe(response => {
      this.loader.hide();
      if (response) {
        this.itemId = response.ItemID;
        this.selectedSheet = response;
      }
      else {
        this.toastr.error(this.translate.instant('langGettingRevisionSheetError'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingRevisionSheetError'));
      this.loader.hide();
    });
  }

  displaySheet() {
    this.loader.show();
    this.sharedService.getSheet(
      this.sheetId
    ).subscribe(response => {
      this.loader.hide();
      if (response) {
        this.itemId = response.ItemID;
        this.selectedSheet = response;
      }
      else {
        this.toastr.error(this.translate.instant('langGettingSheetError'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langGettingSheetError'));
      console.log('error: ', error);
      this.loader.hide();
    });
  }

  getSheetID(id) {
    var result = atob(id).toString().split("_");
    if (result.length > 0)
      return Number(result[0]);
    return 0;
  }

  getSheetControlID(fullScreen) {
    var typeObject;
    if (this.selectedSheet && this.type == 'Object')
      typeObject = this.selectedSheet.ItemType;
    else
      typeObject = this.itemType;

    //alert(this.templateId);
    //console.log(this.selectedSheet);
    if (typeObject) {
      if (this.templateId) {
        if (!fullScreen)
          return "field" + this.templateId + "_" + this.field.FieldID + "_" + typeObject + "_" + this.displayType;
        else
          return "field" + this.templateId + "_" + this.field.FieldID + "_" + typeObject + "_" + this.displayType + "_fullscreen";
      }
      else {
        if (!fullScreen)
          return "field" + this.selectedSheet.SheetID + "_" + typeObject + "_" + this.displayType;
        else
          return "field" + this.selectedSheet.SheetID + "_" + typeObject + "_" + this.displayType + "_fullscreen";
      }
    }
  }
  startDraftTimer() {
    this.clearDraftInterval();
    this.draftTime = 121;

    this.sheetDraftInterval = setInterval(() => {

      this.checkForDraftExist();

      this.draftTime -= 1;

      if (this.draftTime == 0) {

        this.saveDraft();
        this.draftTime = 120;
      }

      const min = Math.floor(this.draftTime / 60);
      const sec = this.draftTime % 60;
      if (sec < 10) {
        this.min = min;
        this.sec = sec;
      } else {
        this.min = min;
        this.sec = sec;
      }

    }, 1000);

  }
  saveDraft() {
    this.onSubmitDraft();
  }
  setValue() {
    if (this.selectedSheet && this.type == 'Object') {
      this.sheetID = this.selectedSheet.SheetID;
      this.submitType = 'Object';
      this.typeOfObject = this.selectedSheet.ItemType;
    }
    else {
      this.sheetID = this.itemId;
      this.submitType = 'Template';
      this.typeOfObject = this.itemType;
    }

    if (this.type == "FormInstance")
      this.submitType = "Template";
  }
  onSubmitDraft() {
    var sheetObject = $("#" + this.getSheetControlID(this.isFullScreen)).data("sheet");
    if (sheetObject) {
      var value = JSON.stringify(sheetObject.getData());

      this.loader.show();
      const body = new URLSearchParams();

      body.set('Sheet', JSON.stringify(sheetObject.getData()));

      var fieldId = null;
      if (this.isTemplate == true)
        fieldId = this.field.FieldID;
      this.setValue();

      this.sharedService.saveSheetDraft(this.typeOfObject, this.submitType, this.sheetID, fieldId, body).pipe(
        finalize(() => this.loader.hide())
      ).subscribe(response => {
        if (response &&
          response.Status === 'Success') {
          this.loader.hide();
          this.draftExists = true;
          this.discardDraftText = this.sharedService.getDiscardTemplateSheetDraftText(response.DraftUserName, response.DraftDateTime);
          this.toastr.success(this.translate.instant('langDraftSaveSuccess'));

          if (this.isTemplate == true) {
            this.field.FieldDraft = {
              FieldValue: value,
              DraftUserNam: response.DraftUsername,
              DraftDateTime: response.DraftDateTime
            }

            const templateData = JSON.parse(localStorage.getItem('templateData'));
            const index = templateData.findIndex(x => x.templateId == this.templateId
              && x.id == this.sheetID && x.type == this.type);

            const tab = templateData[index].sections;

            if (index > -1) {
              tab.filter(x => {
                x.Fields.filter(y => {
                  if (y.FieldID == this.field.FieldID) {
                    y.FieldDraft = this.field.FieldDraft;
                    y.FieldValue = value;
                  }
                });
              });
            }

            localStorage.setItem('templateData', JSON.stringify(templateData));
          }
          else
            this.onSheetChange(sheetObject.getData());
        } else {
          if (response.Status == "Duplicate") {
            console.log("Nothing to update");
          }
          else
            this.toastr.error(this.translate.instant('langErrorWhileSaveDraft'));
        }
      }, error => {
        this.toastr.error(this.translate.instant('langErrorWhileSaveDraft'));
        throw error;
      });
    }
  }
  public clearDraftInterval() {
    if (this.sheetDraftInterval) {
      clearInterval(this.sheetDraftInterval);
    }
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'DiscardDraft': this.confirmDiscardDraft(); break;
    }
  }

  public discardDraft() {
    this.isConfirmation = true;
    this.confirmationMessage = 'Are you sure you want to discard draft?';
    this.confirmationMessageHeader = 'Discard Draft?';
    this.confirmationType = 'DiscardDraft';
  }

  private confirmDiscardDraft() {
    var fieldId = null;
    if (this.isTemplate == true)
      fieldId = this.field.FieldID;
    this.setValue();
    this.sharedService.discardSheetDraft(this.typeOfObject, this.submitType,this.sheetID, fieldId).subscribe(response => {
      if (response && response.Save === 'Success') {
        this.toastr.success(this.translate.instant('langDraftDiscardedSuccess'));
        this.closeConfirmation();
        this.draftExists = false;

        var sheet = $('#' + this.getSheetControlID(this.isFullScreen)).data("sheet");

        if (sheet) {
          if (this.isTemplate == true) {
            if (this.field.Value) {
              sheet.loadData(JSON.parse(this.field.Value));
            }
            else
              sheet.loadData({});

            const templateData = JSON.parse(localStorage.getItem('templateData'));
            const index = templateData.findIndex(x => x.templateId == this.templateId
              && x.id == this.sheetID && x.type == this.type);
            const tab = templateData[index].sections;

            if (index > -1) {
              tab.filter(x => {
                x.Fields.filter(y => {
                  if (y.FieldID == this.field.FieldID) {
                    if (this.field.FieldValue)
                      y.Value = JSON.stringify(this.field.FieldValue);
                  }
                });
              });
            }

            localStorage.setItem('templateData', JSON.stringify(templateData));
          }
          else {
            if (this.oldData) {
              this.onSheetChange(this.oldData);
              sheet.loadData(this.oldData);
            }
            else {
              sheet.loadData({});
              this.onSheetChange({});
            }
          }
        }

      } else {
        this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      }
    }, error => {
      this.toastr.error(this.translate.instant('langErrorWhileDiscardedDraft'));
      throw error;
    });
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }
  checkForDraftExist() {
    var sheetID;
    if (this.selectedSheet && this.type == 'Object') {
      sheetID = this.selectedSheet.SheetID;
    }
    else {
      sheetID = this.itemId;
    }


    if (this.templateId != 0
      && this.isTemplate) {

      const _fileData = localStorage.getItem('templateData') != '' ?
        JSON.parse(localStorage.getItem('templateData')) : undefined;
      if (_fileData) {

        var templates = _fileData.filter(x => x.templateId == this.templateId
          && x.id == sheetID && x.type == this.type);

        if (templates.length > 0) {
          templates[0].sections.filter(z => {
            z.Fields.filter(y => {
              if (y.FieldID == this.field.FieldID.toString()) {
                if (!y.FieldDraft) {
                  this.draftExists = false;
                }
                else
                  this.draftExists = true;
              }
            })
          });
        }
      }
    }
  }
}
