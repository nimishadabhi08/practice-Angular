import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  Output,
  EventEmitter
} from '@angular/core';

import { SharedService } from '../shared.service';

import { Field } from '../models/custom-template.model';
import { finalize } from 'rxjs/operators';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { AppConfig } from '../../app.config';

declare let moment: any;
declare let $: any;

@Component({
  selector: 'app-drawing',
  templateUrl: './drawing.template.html',
  styleUrls: ['./drawing.style.scss']
})

export class DrawingComponent implements OnInit, OnDestroy {
  @Input() displayType: string = "edit";
  @Input() drawingMode?: 'edit' | 'read';
  @Input() field: Field;
  @Input() templateId;
  @Input() type: string = '';
  @Input() submitType: string = '';
  @Input() Id: string;
  @Input() isRevision: boolean = false;
  // Draft related variables
  draftTimeString: string = '';
  draftTime: number;
  notes: string;
  draftExists: boolean;
  discardDraftText: string;
  public selectedAddressId: any;
  accessDeniedResponse: any = null;
  drawingDraftInterval: any;
  hideDraft: boolean = false;

  loading: boolean = false;

  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  isFullScreen: boolean = false;
  oldData: any;
  drawData: any = "";

  config: any;

  @Input() value: any;
  @Input() item: any;
  @Input() drawingId: string;
  @Input() isTemplate: boolean;

  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @Output() onSave: EventEmitter<any> = new EventEmitter<any>();

  iframe: any;

  constructor(
    public sharedService: SharedService,
    private toastr: ToastrService,
    private loader: LoaderService,
    config: AppConfig,
    private translate: TranslateService
  ) {
    this.config = config.getConfig();
  }

  ngOnInit(): void {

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
      self.renderDrawIO();
    }, 1000);
    
  }

  renderDrawIO() {
    this.drawingMode = "edit";
    this.draftExists = false;

    if (this.displayType == "view")
      this.drawingMode = "read";

    var self = this;
    var editor = 'https://embed.diagrams.net/?embed=1&ui=atlas&spin=1&proto=json';

    if (this.displayType == "view") {
      editor = editor + "&chrome=0"
    }

    this.iframe = document.createElement('iframe');
    this.iframe.setAttribute('frameborder', '0');

    var close = function () {
      window.removeEventListener('message', receive);
      document.body.removeChild(self.iframe);
    };

    var self = this;

    var receive = function (evt) {
      
      if (evt.data.length > 0) {
        var msg = JSON.parse(evt.data);
        
        if (msg.event == 'init') {
          self.iframe.contentWindow.postMessage(JSON.stringify({
            action: 'load',
            autosave: 1,
            xml: self.drawData
          }), '*');

          self.iframe.contentWindow.postMessage(JSON.stringify({
            action: 'status',
            modified: true
          }), '*');

        }
        else if (msg.event == 'autosave') {
          self._emitter.emit(msg);
          self.drawData = msg.xml;
        }
        else if (msg.event == 'save') {
          localStorage.setItem('DrawingSave','true');
          self.drawData = msg.xml;
          self.onSave.emit(msg);
        }
        else if (msg.event == 'exit') {
          close();
          window.close();
        }
      }
    };

    try {
      if (this.isTemplate == true) {
        if (this.displayType == "edit") {
          if (this.field.FieldDraft) {
            this.draftExists = true;
            this.drawData = this.field.FieldDraft.FieldValue;
            this.discardDraftText = this.sharedService.getDiscardDraftText(this.field.FieldDraft.DraftUserName,
              this.field.FieldDraft.DraftDateTime);
          } else {
            if (this.field.FieldValue) {
              this.drawData = this.field.FieldValue;
            }
            this.draftExists = false;
          }
        }
        else {
          if (this.field.FieldValue) {
            this.drawData = this.field.FieldValue;
          }
          this.draftExists = false;
        }
      }
      else {
        if (this.displayType == "edit") {
          if (this.item.Drawing) {
            this.oldData = this.item.Drawing;
          }
          if (this.item.DrawingDraft) {
            this.draftExists = true;
            this.drawData = this.item.DrawingDraft.DraftDrawing;
            this.discardDraftText = this.sharedService.getDiscardDraftText(this.item.DrawingDraft.DraftUserName, this.item.DrawingDraft.DraftDateTime);
            this._emitter.emit(this.drawData);
          } else {
            if (this.item.Drawing) {
              this.drawData = this.item.Drawing;
            }
            this.draftExists = false;
          }
        }
        else {
          if (this.item.Drawing) {
            this.drawData = this.item.Drawing;
          }
          this.draftExists = false;
        }
      }
    }
    catch (e) {
      console.log(e);
      console.log("invalid data for drawing");
    }

    setTimeout(function () {
      if (self.displayType == "edit") {
        self.startDraftTimer();
      }
    }, 100);

    window.addEventListener('message', receive);
    this.iframe.setAttribute('src', editor);
    document.body.appendChild(this.iframe);
  }

  ngOnDestroy(): void {
    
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
    this.drawingDraftInterval = setInterval(() => {

      this.checkForDraftExist();

      this.draftTime -= 1;
      if (this.draftTime == 0) {
        this.saveDraft();
        this.draftTime = 120;
      }
      const min = Math.floor(this.draftTime / 60);
      const sec = this.draftTime % 60;
      if (sec < 10) {
        this.draftTimeString = min + 'm 0' + sec + 's';
      } else {
        this.draftTimeString = min + 'm ' + sec + 's';
      }

    }, 1000);
  }

  saveDraft() {
    this.onSubmitDraft();
  }

  onSubmitDraft() {
    this.loader.show();
    const body = new URLSearchParams();

    body.set('Drawing', this.drawData);

    var fieldId = null;
    if (this.isTemplate == true)
      fieldId = this.field.FieldID;

    this.sharedService.saveDrawingDraft(this.type, this.submitType, this.Id, fieldId, body).pipe(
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
            FieldValue: this.drawData,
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
                  y.FieldValue = this.drawData;
                }
              });
            });
          }

          localStorage.setItem('templateData', JSON.stringify(templateData));
        }
        else
          this._emitter.emit(this.drawData);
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

  public clearDraftInterval() {
    if (this.drawingDraftInterval) {
      clearInterval(this.drawingDraftInterval);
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

    this.sharedService.discardDrawingDraft(this.type, this.submitType, this.Id, fieldId).subscribe(response => {
      if (response && response.Save === 'Success') {
        this.toastr.success(this.translate.instant('langDraftDiscardedSuccess'));
        this.closeConfirmation();
        this.draftExists = false;

        // Reload Draw Drawing
        if (this.isTemplate == true) {
          if (this.field.Value) {
            this.drawData = this.field.Value;
            //sheet.loadData(JSON.parse(this.field.Value));
          }
          else
            this.drawData = "";
            //sheet.loadData({});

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

          this._emitter.emit(this.drawData);
        }
        else {
          if (this.oldData) {
            this.drawData = this.oldData;
            this._emitter.emit(this.oldData);
          }
          else {
            this.drawData = "";
            this._emitter.emit("");
          }

          this.iframe.contentWindow.postMessage(JSON.stringify({
            action: 'load',
            autosave: 1,
            xml: this.drawData
          }), '*');

          this.iframe.contentWindow.postMessage(JSON.stringify({
            action: 'status',
            modified: true
          }), '*');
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

  clearDraft() {
    this.draftExists = false;
  }
  
}
