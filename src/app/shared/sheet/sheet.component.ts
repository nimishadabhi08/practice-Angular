import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  Output,
  EventEmitter
} from '@angular/core';

import { SharedService } from '../shared.service';

import Spreadsheet from '../../../libraries/x-spreadsheet-siportal';
import { Field } from '../models/custom-template.model';
import { finalize } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

declare let moment: any;
declare let $: any;

@Component({
  selector: 'app-sheet',
  templateUrl: './sheet.template.html',
  styleUrls: ['./sheet.style.scss']
})

export class SheetComponent implements OnInit, OnDestroy {
  @Input() displayType: string = "edit";
  @Input() sheetMode?: 'edit' | 'read';
  @Input() field: Field;
  @Input() templateId;
  @Input() type: string = '';
  @Input() submitType: string = '';
  @Input() Id: string;

  // Draft related variables
  draftTimeString: string = '';
  draftTime: number;
  notes: string;
  draftExists: boolean;
  discardDraftText: string;
  public selectedAddressId: any;
  accessDeniedResponse: any = null;
  sheetDraftInterval: any;
  hideDraft: boolean = false;

  loading: boolean = false;

  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  isFullScreen: boolean = false;
  oldData: any;

  @Input() value: any;
  @Input() item: any;
  @Input() sheetId: string;
  @Input() isTemplate: boolean;

  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();

  constructor(
    public sharedService: SharedService,
    private toastr: ToastrService,
    private loader: LoaderService,
    private translate: TranslateService
  ) {

  }

  ngOnInit(): void {

   // this.clearDraftInterval();

    let self = this;

    if (this.displayType == undefined)
      this.displayType = "edit";

    if (this.type == "FormInstance")
      this.submitType = "Template";

    if (this.field)
      this.isTemplate = true;
    else if (this.item)
      this.isTemplate = false;

    setTimeout(function () {
      if (self.type == "change")
        self.renderChangeSheetControl();
      else
        self.renderSheetControl(false);
    }, 500)
  }

  ngOnDestroy(): void {
   // this.clearDraftInterval();
  }

  renderChangeSheetControl() {

    this.sheetMode = "edit";

    //if (this.displayType == "view")
    //  this.sheetMode = "read";

    var showContextmenu = false;
    if (this.sheetMode == "edit")
      showContextmenu = true;

    var sheet = new Spreadsheet("#" + this.sheetId, {
      mode: this.sheetMode,
      showToolbar: false,
      showGrid: true,
      showContextmenu: showContextmenu,
      view: {
        height: () => {
          return this.getSheetHeight(this.sheetId, false)
        },
        width: () => {
          return this.getSheetWidth(this.sheetId, false) - 10
        },
      },
      row: {
        len: 1000,
        height: 25,
      },
      col: {
        len: 300,
        width: 100,
        indexWidth: 60,
        minWidth: 60,
      }
    });

    if (this.value) {
      sheet.loadData(JSON.parse(this.value));
    }
  }

  renderSheetControl(fullScreen) {
    if ($('#' + this.getSheetControlID(fullScreen)).attr("loaded") == undefined) {
      $('#' + this.getSheetControlID(fullScreen)).attr("loaded", "true");

      this.sheetMode = "edit";
      this.draftExists = false;

      //if (this.displayType == "view")
      //  this.sheetMode = "read";

      var showContextmenu = false;
      if (this.sheetMode == "edit")
        showContextmenu = true;

      var sheetOptions =
      {
        mode: this.sheetMode,
        showToolbar: true,
        showGrid: true,
        showContextmenu: showContextmenu,
        view: {
          height: () => {
            return this.getSheetHeight(this.getSheetControlID(fullScreen), fullScreen)
          },
          width: () => {
            return this.getSheetWidth(this.getSheetControlID(fullScreen), fullScreen)
          },
        },
        row: {
          len: 1000,
          height: 25,
        },
        col: {
          len: 300,
          width: 100,
          indexWidth: 60,
          minWidth: 60,
        },
       
      };

      var sheet = new Spreadsheet('#' + this.getSheetControlID(fullScreen), sheetOptions);
      
      
      $('#' + this.getSheetControlID(fullScreen)).data("sheet", sheet);
      $('#' + this.getSheetControlID(fullScreen)).data("field", this.field);

      try {
        if (this.isTemplate == true) {
          if (this.displayType == "edit") {
            if (this.field.FieldDraft) {
              this.draftExists = true;
              sheet.loadData(JSON.parse(this.field.FieldDraft.FieldValue));
              this.discardDraftText = this.sharedService.getDiscardDraftText(this.field.FieldDraft.DraftUserName,
                this.field.FieldDraft.DraftDateTime);
            } else {
              if (this.field.FieldValue) {
                sheet.loadData(JSON.parse(this.field.FieldValue));
              }
              this.draftExists = false;
            }
          }
          else {
            if (this.field.FieldValue) {
              sheet.loadData(JSON.parse(this.field.FieldValue));
            }
            this.draftExists = false;
          }
        }
        else {
          if (this.displayType == "edit") {
            if (this.item.Sheet) {
              this.oldData = JSON.parse(this.item.Sheet);
            }
            if (this.item.SheetDraft) {
              this.draftExists = true;
              sheet.loadData(JSON.parse(this.item.SheetDraft.DraftSheet));
              this.discardDraftText = this.sharedService.getDiscardDraftText(this.item.SheetDraft.DraftUserName, this.item.SheetDraft.DraftDateTime);
              this._emitter.emit(sheet.getData());
            } else {
              if (this.item.Sheet) {
                sheet.loadData(JSON.parse(this.item.Sheet));
              }
              this.draftExists = false;
            }
          }
          else {
            if (this.item.Sheet) {
              sheet.loadData(JSON.parse(this.item.Sheet));
            }
            this.draftExists = false;
          }
        }
        if (this.displayType && this.displayType != 'edit') {
          $('.x-spreadsheet-overlayer').css('pointer-events', 'none');
          $('.x-spreadsheet-selector-area').css('background', 'transparent');
          $('.x-spreadsheet-selector-area').css('border', 'none');
        }
      }
      catch (e) {
        console.log(e);
        console.log("invalid data for sheet");
      }

      let self = this;

      //setTimeout(function () {
      //  if (self.displayType == "edit") {
      //    self.addDraft(self.getSheetControlID(fullScreen));
      //    self.startDraftTimer();
      //  }
      //}, 100);

      if (this.displayType == "edit") {
        sheet.change(data => {
          if (this.isTemplate == true) {
            this.setFieldData(sheet.getData(), false);
          }
          else {
            this._emitter.emit(sheet.getData());
          }
        });
      }

      setInterval(function () {
        if (self.isTemplate == true) {
          self.setFieldData(sheet.getData(), false);
        }
        else {
          self._emitter.emit(sheet.getData());
        }
      }, 200);
    }
  }

  setFieldData(data, updateServerValue) {
    var localStorageFieldId = 'field_' + this.templateId + "_" + this.type + "_" + this.Id + "_" + this.field.FieldID;
    
    const field = JSON.parse(localStorage.getItem(localStorageFieldId));
    if (field) {
      if (field.FieldID == this.field.FieldID) {
        if (this.draftExists)
          field.FieldDraft.FieldValue = JSON.stringify(data);
        else {
          field.FieldValue = JSON.stringify(data);
          if (field.FieldDraft)
            delete field.FieldDraft;
        }

        if (updateServerValue)
          field.Value = JSON.stringify(data);
      }

      if (this.draftExists) {
        this.field.FieldDraft.FieldValue = JSON.stringify(data);
      }
      else {
        this.field.FieldValue = JSON.stringify(data);
        if (this.field.FieldDraft)
          delete this.field.FieldDraft;
      }

      localStorage.setItem(localStorageFieldId, JSON.stringify(field));
    }
  }

  getSheetWidth(elemID, fullScreen) {
    return document.documentElement.clientWidth;
  }

  getSheetHeight(elemID, fullScreen) {
    if (this.displayType == "edit")
      return document.documentElement.clientHeight;
    else
      return document.documentElement.clientHeight;
  }

  addDraft(elemID) {
    let self = this;
    if (this.displayType == "edit") {
      let element = $("#" + elemID).find(".x-spreadsheet").find(".x-spreadsheet-toolbar").find(".x-spreadsheet-toolbar-btns");
      if (element.find('[data-tooltip="Draft"]').length == 0) {
        element.append('<div class="x-spreadsheet-toolbar-btn btn-draft" data-tooltip="Draft">' +
          '<div class="x-spreadsheet-icon">' +
          '<button class= "btn btn-success btn-fab mb-0 btn-xs draft-' + this.getSheetControlID(true) + '" type="button" style ="float:right;margin-top:0px; margin-left:10px;"></button>' +
          '</div>' +
          '</div>');
      }

      $(".draft-" + this.getSheetControlID(true)).unbind("click");
      $(".draft-" + this.getSheetControlID(true)).click(function () {
        self.onSubmitDraft();
      })
    }
  }

  getSheetControlID(fullScreen) {
    if (this.isTemplate == true) {
      if (!fullScreen)
        return "field" + this.Id + "_" + this.field.FieldID + "_" + this.type + "_" + this.displayType;
      else
        return "field" + this.Id + "_" + this.field.FieldID + "_" + this.type + "_" + this.displayType + "_fullscreen";
    }
    else {
      if (!fullScreen)
        return "field" + this.Id + "_" + this.type + "_" + this.displayType;
      else
        return "field" + this.Id + "_" + this.type + "_" + this.displayType + "_fullscreen";
    }
  }

  checkForDraftExist() {
    if (this.templateId != 0
      && this.isTemplate) {

      const _fileData = localStorage.getItem('templateData') != '' ?
        JSON.parse(localStorage.getItem('templateData')) : undefined;
      if (_fileData) {

        var templates = _fileData.filter(x => x.templateId == this.templateId
          && x.id == this.Id && x.type == this.type);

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
        $(".draft-" + this.getSheetControlID(true)).html("Saving draft in " + min + 'm 0' + sec + 's');
      } else {
        $(".draft-" + this.getSheetControlID(true)).html("Saving draft in " + min + 'm ' + sec + 's');
      }

    }, 1000);

  }

  saveDraft() {
    this.onSubmitDraft();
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

      this.sharedService.saveSheetDraft(this.type, this.submitType, this.Id, fieldId, body).pipe(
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
              && x.id == this.Id && x.type == this.type);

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
            this._emitter.emit(sheetObject.getData());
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

    this.sharedService.discardSheetDraft(this.type, this.submitType, this.Id, fieldId).subscribe(response => {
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
              && x.id == this.Id && x.type == this.type);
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
              this._emitter.emit(this.oldData);
              sheet.loadData(this.oldData);
            }
            else {
              sheet.loadData({});
              this._emitter.emit({});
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
}
