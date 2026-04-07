import { Component, OnInit, Input, Output, EventEmitter, HostListener, AfterViewChecked } from '@angular/core';
import { Helpers } from '../../core/helpers/customHelpers';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { LayoutService } from '../../layout/layout.service';
import { Utilities } from '../../../app/services/utilities';
import { SharedServiceForEditor } from '../../services/shared.service';
import { SharedService } from '../shared.service';
import { ToastrService } from 'ngx-toastr';
import { async, Subject, Subscription } from 'rxjs';
declare let jQuery: any;
@Component({
  selector: 'edit-note',
  templateUrl: './edit-note.component.html',
  styleUrls: ['./edit-note.component.scss']
})
export class EditNoteComponent implements OnInit, AfterViewChecked {
  private _editor: any;
  private _editorInline: any;
  private _editorDocument: any;

  @Input() displayGeneralNote: boolean = false;
  @Input() displayRemoteAccessNote: boolean = false;
  @Input() generalNoteText: string;
  @Input() remoteAccessNoteText: string;
  @Input() draftExists: boolean;
  @Input() discardDraftText: string;

  @Input() objectId: any;
  @Input() options: any;

  @Input() notes: any;
  @Input() hideDraft: boolean = false;
  @Input() showManualSaveDraftButton: boolean = false;
  @Output() notesChange: EventEmitter<any> = new EventEmitter<any>();
  @Input() displayNoteBit: boolean = true;
  @Input() noteBit: boolean;
  @Input() draftTimeString: string;
  @Output() discardDraftEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() noteBitEvent: EventEmitter<any> = new EventEmitter<any>();
  @Output() saveNoteDraftEvent: EventEmitter<any> = new EventEmitter<any>();
  @Input() allowChangeNotify: boolean = false;
  canParseLinks: boolean = true;

  @Input() prefix: any = "main";
  @Input() Editor: boolean = false;
  @Input() isDocumentEditor: boolean = false;
  @Output() saveEditorEvent: EventEmitter<any> = new EventEmitter<any>();
  @HostListener('window:keyup', ['$event'])
  keyEvent(event: KeyboardEvent) {
    if (event.keyCode === 27 && this._editor && this._editor.fullscreen.isActive()) {
      this._editor.fullscreen.toggle();
    }
    if (event.keyCode === 27 && this._editorInline && this._editorInline.fullscreen.isActive()) {
      this._editorInline.fullscreen.toggle();
    }
    if (event.keyCode === 27 && this._editorDocument && this._editorDocument.fullscreen.isActive()) {
      this._editorDocument.fullscreen.toggle();
    }
  }

  selectedObject: any;
  disabled: boolean;
  readonly: boolean;
  linkText: string = "";

  selectedCompanyChange = new EventEmitter();

  subscription: Subscription;

  results: any[] = [];
  isModalOpen: boolean = false;
  editorMode: string = "";
  modeOption = [{ label: 'Classic', value: 'Classic', checked: true }, { label: 'Inline', value: 'Inline', checked: false }, { label: 'Document Ready', value: 'Document Ready', checked: false }];
  changeMode: string = "Classic";
  draftCheckInternval: any;
  isExitFullScreen: boolean = false;
  fullscreen: boolean = false;
  canAddMarkDownSpan: boolean = true;


  @Input() displayPinToTheTop: boolean = false;
  @Input() pinToTheTop: boolean = false;
  @Output() pinToTheTopEvent: EventEmitter<any> = new EventEmitter<any>();
  openInNewTab: boolean = false;
  constructor(
    private layoutService: LayoutService,
    private helpers: Helpers,
    private _utilities: Utilities, private _toastr: ToastrService,
    private _shared: SharedServiceForEditor, private _sharedService: SharedService
  ) {
  }

  async handleFullScreen(editorElem, editorType) {
    var isExitFullScreen = false;

    if (editorElem.find(".itportal_fullscreen").attr("data-full") == "false") {
      editorElem.find(".itportal_fullscreen").addClass("exit_fullscreen");
      editorElem.find(".itportal_fullscreen").html("<i class='fa-solid fa-minimize' style = 'font-size:20px;color:red;' > </i>");
      editorElem.find(".itportal_fullscreen").parent().attr("data-title", "Exit Full Screen");
      editorElem.find(".itportal_fullscreen").attr("data-full", "true");
      editorElem.find(".itportal_changeMode").css("display", "block");
      $(".fr-wrapper").addClass("fr-wrapper-custom");
      $(".fr-toolbar.fr-desktop.fr-inline").addClass("mt-3");
      if (editorType == 'classic') {
        if (GlobalConstants.editorMode) {
          this.changeMode = GlobalConstants.editorMode;
          this.setModeToOption();
        }
        else {
          var editorModeResponse = await this._sharedService.getSetting('editorMode').toPromise();
          if (editorModeResponse && editorModeResponse.length > 0) {
            this.changeMode = editorModeResponse[0].JSONData ? editorModeResponse[0].JSONData : '';
            GlobalConstants.editorMode = this.changeMode;
            this.setModeToOption();
          }
        }
      }
    }
    else {
      editorElem.find(".itportal_fullscreen").text("Full Screen");
      editorElem.find(".itportal_fullscreen").attr("data-full", "false");
      editorElem.find(".itportal_changeMode").css("display", "none");
      editorElem.find(".fa-minimize").css("display", "block");
      editorElem.find(".itportal_fullscreen").removeClass("exit_fullscreen");
      editorElem.find(".itportal_fullscreen").parent().attr("data-title", "Full Screen");
      $(".fr-wrapper").removeClass("fr-wrapper-custom");
      $(".fr-toolbar.fr-desktop.fr-inline").removeClass("mt-3");
      isExitFullScreen = true;
    }

    if (editorType == "classic") {
      if (this._editor) {
        this._editor.commands.exec('fullscreen');
      }
    }
    else if (editorType == "document") {
      if (this._editorDocument) {
        this._editorDocument.commands.exec('fullscreen');
      }
    }
    else if (editorType == "inline") {
      if (this._editorInline) {
        this._editorInline.commands.exec('fullscreen');
      }
    }

    if (isExitFullScreen) {
      this.changeMode = "Classic";
      this.fullscreen = false;
    }
    else {
      this.fullscreen = true;
    }


  }

  setModeToOption() {
    this.modeOption.forEach((mode) => {
      if (mode.label == this.changeMode)
        mode.checked = true;
      else
        mode.checked = false;

    });
  }
  ngOnInit() {
    this.subscription = this._shared.receiveEditorFullScreen.subscribe(message => {
      if (message.command == 'fullScreen' && GlobalConstants.receivedEditorFullScreenCommand == false) {
        GlobalConstants.receivedEditorFullScreenCommand = true;
        this.handleFullScreen($("#" + this.objectId + "_Notes_" + this.prefix), "classic");
        this.handleFullScreen($("#" + this.objectId + "_DocumentNotes_" + this.prefix), "document");
        this.handleFullScreen($(".fr-toolbar.fr-desktop.fr-inline"), "inline");
      }
    });
  }

  ngAfterViewChecked(): void {

    try {
      var self = this;

      if (this.notes != undefined
        && this.canParseLinks == true && this._editor) {
        this.canParseLinks = false;
        setTimeout(function () {
          self.helpers.transformLinkEditor(".fr-wrapper");
          /*self.notes = self._editor.html.get();*/
          self.onChange();
        }, 2000)
      }
    }
    catch (e) {
    }
  }

  public discardDraft() {
    this.discardDraftEvent.emit();
  }

  public notebit(event) {
    this.noteBitEvent.emit(event);
  }

  public saveNoteDraft() {
    this.saveNoteDraftEvent.emit();
  }

  public initializeEditor(event): void {
    event.initialize();
    this._editor = event.getEditor();
  }

  public initializeEditorInline(event): void {
    event.initialize();
    this._editorInline = event.getEditor();
  }

  public initializeEditorDocument(event): void {
    event.initialize();
    this._editorDocument = event.getEditor();
  }

  /**
   * Fires when user pasted over the component. It triggers the image uploading process.
   * 
   * @param e is the event related to this clipboard
   */
  onPaste(e) {
    //try {
    //  const items = e.clipboardData.items;
    //  console.log(items);
    //  if (items) {
    //    const files = [];
    //    for (const item of items) {
    //      alert(4);
    //      if (item.getAsFile())
    //        files.push(item.getAsFile());
    //    }

    //    setTimeout(() => {
    //      this._editor.image.upload(files);
    //    }, 0);
    //  }
    //}
    //catch (err) {
    //  console.error(err);
    //}
  }


  onChange() {
    if (this._editor) {
      if (this._editor.markdown.isEnabled()) {
        if (this.canAddMarkDownSpan == true) {
          this._editor.selection.restore();
          this._editor.html.insert(`<span id="markdown" style="display:none">`);
          this._editor.undo.saveStep();
          this.canAddMarkDownSpan = false;
        }
        else {
          if (this.notes && !this.notes.includes('markdown')) {
            // Check if the editor instance exists and is properly initialized
            if (this._editor && this._editor.undo && this._editor.html && this._editor.$el && this._editor.$el.length) {
              // Save the current state of the editor
              this._editor.undo.saveStep();
          
              // Ensure the editor's element exists and is valid
              if (this._editor.$el[0]) {
                const element = document.createElement('span');
                element.id = 'markdown';
                element.style.display = 'none';
          
                // Append the new element to the editor's DOM
                this._editor.$el[0].appendChild(element);
          
                // Get the updated HTML content and update notes
                this.notes = this._editor.html.get();
          
                // Save the updated state of the editor
                this._editor.undo.saveStep();
              }
            }
          }
        }
      }
      else {
        this.canAddMarkDownSpan = false;
        if (this.notes.includes(`<span id="markdown" style="display:none">`)) {
          this.notes = this.notes.replace(`<span id="markdown" style="display:none">`, "");
        }
      }
    }

    if (this.allowChangeNotify)
      this.notesChange.emit({ notes: this.notes, id: this.objectId });
    else
      this.notesChange.emit(this.notes);
  }

  closeModal() {
    this.onClearSearchPortalObject();
    jQuery("#searchPortalModal").hide();
    GlobalConstants.isPortalLinkModalModalOpen = false;
    jQuery('.searchPortalModal').css('display', 'none');
  }

  _value: any;

  get value(): any {
    return this.selectedObject;
  }

  set value(v: any) {
    this.selectedObject = v;
  }

  writeValue(value: any): void {
    this.selectedObject = value;
  }


  onTouched: () => void;

  registerOnChange(fn: (_: any) => void): void {
    // throw new Error('Method not implemented.');
  }

  registerOnTouched(fn: () => void): void {
    // throw new Error('Method not implemented.');
  }

  search(val) {
    this.layoutService.search(val, 'ALL').subscribe(response => {
      if (response) {
        this.results = response;
      }
    }, error => {
      console.log('error', error);
    });
  }

  onResultSelected(result: any) {
    this.selectedObject = result;
    this.linkText = result.caption;
  }

  onClearSearchPortalObject() {
    this.selectedObject = null;
    this.linkText = '';
    this.openInNewTab = false;
  }

  onPortalObjectLinkAdd() {
    var objectLink = '';

    if (this.openInNewTab) 
      objectLink = '<a target="_blank" class="font-weight" href="' + this.getSearchLink(this.selectedObject) + '">' + this.linkText + '</a>';
     else
      objectLink = '<a target="_self" class="font-weight" href="' + this.getSearchLink(this.selectedObject) + '">' + this.linkText + '</a>';

    this._editor.selection.restore();
    this._editor.html.insert(objectLink);
    this._editor.undo.saveStep();
    this.closeModal();
  }

  getSearchLink(result) {
    if (result.itemType == 'Company') {
      if (["localhost", "127.0.0.1", ""].includes(window.location.hostname)) {
        return `/app/companies/${result.id}`;
      }
      else
        return `/v4/app/companies/${result.id}`;

    } else {
      let clientId = 0;

      if (result.clientId != undefined)
        if (result.clientId != null && result.clientId != '')
          clientId = result.clientId;

      const url = `${result.url}/${clientId}/${result.id}`;

      if (["localhost", "127.0.0.1", ""].includes(window.location.hostname)) {
        return "/" + url;
      }
      else
        return "/v4/" + url;

    }
  }

  closeChangeModal() {
    jQuery("#changePortalModal").hide();

    GlobalConstants.editorMode = this.editorMode;

    if (GlobalConstants.editorMode == 'Document Ready') {
      this.changeMode = "Document Ready";
    }
    else if (GlobalConstants.editorMode == 'Inline') {
      this.changeMode = "Inline";
    }
    else if (GlobalConstants.editorMode == 'Classic') {
      this.changeMode = "Classic";
    }

    GlobalConstants.isPortalLinkModalModalOpen = false;
    this.updateSetting();
  }
  close() {
    jQuery("#changePortalModal").hide();
  }
  updateSetting() {
    const data = {
      Data: {
        Value: this.changeMode
      }
    };
    this._sharedService.updateSetting('editorMode', data).subscribe(response => {

    }, error => {
      this._toastr.error('Error while update your request');
      throw error;
    });
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
    GlobalConstants.receivedEditorFullScreenCommand = false;
  }

  public updateEditorMode(value: string) {
    this.editorMode = value;
  }

  getInlineToolBarOptions() {
    if (this.options) {
      var options = JSON.parse(JSON.stringify(this.options));
      options["toolbarInline"] = true;
      options["toolbarVisibleWithoutSelection"] = true;
      return options;
    }

    return {};
  }

  getDocumentToolBarOptions() {
    if (this.options) {
      var options = JSON.parse(JSON.stringify(this.options));
      options["documentReady"] = true;
      return options;
    }

    return {};
  }

  public changePinToTheTop(event) {
    this.pinToTheTopEvent.emit(event);
  }
  editorCheck() {
    this.saveEditorEvent.emit(this.Editor)
  }


  public changeOpenInNewTab(event) {
    this.openInNewTab = event.target.checked;
  }
}
