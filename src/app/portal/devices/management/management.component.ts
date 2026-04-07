import { ChangeDetectorRef, Component, Input, OnInit, ViewChild } from '@angular/core';
import { AbstractControl, UntypedFormBuilder, UntypedFormGroup, Validators } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { AppConfig } from '../../../app.config';
import { LoaderService } from '../../../components/loader/loader.service';
import { Helpers } from '../../../core/helpers/customHelpers';
import { DefaultPriorities } from '../../../core/services/modals/default-priorities.enum';
import { ModalsService } from '../../../core/services/modals/modals.service';
import { SharedService } from '../../../shared/shared.service';
import { DevicesService } from '../devices.service';

@Component({
  selector: 'device-management',
  templateUrl: './management.component.html'
})
export class DeviceManagementComponent implements OnInit {
  @ViewChild('protocolModal', { static: true }) public protocolModal: ModalDirective;
  @Input() DeviceId: any;
  @Input() ClientId: any;
  @Input() ManagementList: any;
  @Input() IPLists: any = [];
  @Input() DeviceProtocols: any = [];

  isAdd: boolean = false;
  managementForm: UntypedFormGroup;
  ManagementURLId: any = "0";
  readonly baseURL = this._config.config.rootURL;

  public isConfirmation: boolean = false;
  public confirmationMessage: string = '';
  public confirmationMessageHeader: string = '';
  public confirmationId: string = '';
  public confirmationType: string = '';

  get title(): AbstractControl { return this.managementForm.get('title'); }
  get url(): AbstractControl { return this.managementForm.get('url'); }

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  DeviceProtocolsArray: any = [];
  deviceProtocol: any;

  constructor(protected devicesService: DevicesService,
    private sharedService: SharedService,
    private modals: ModalsService,
    private toastr: ToastrService,
    private _config: AppConfig,
    private sanitizer: DomSanitizer,
    private cdref: ChangeDetectorRef,
    private loader: LoaderService,
    private fb: UntypedFormBuilder,
    private translate: TranslateService) { }

  ngOnInit() {
    this.managementForm = this.fb.group({
      title: ['', Validators.required],
      url: ['', Validators.required],
      notes: [''],
      default: [false, Validators.required],
      titleTemp: ['', Validators.required],
      urlTemp: ['', Validators.required]
    });

    setTimeout(() => {
      this.DeviceProtocolsArray = [{ label: 'select Protocol', value: 0 }]
      this.DeviceProtocols.forEach(x => this.DeviceProtocolsArray.push({ label: x.Access, value: x.AccessID }));
    }, 3000);

  }

  parseList(DMURLs) {
    if (DMURLs) {
      DMURLs.map((col) => {
        col.IPIcon = "";
        col.PreferredAccessURL = col.URL;
        Helpers.getPreferredAccessNew(this.baseURL, col);
      });
      return DMURLs;
    }
  }

  getDeviceManagementURLs() {
    this.ManagementList = null;

    this.devicesService.getDeviceManagementURLs(this.DeviceId, this.ClientId)
      .subscribe(response => {
        if (response) {
          this.ManagementList = response;
          this.parseList(this.ManagementList.DMURLs);
        }
        else
          this.toastr.error(this.translate.instant('langGetDeviceManagementURLError'));
      }, error => {
        this.toastr.error(this.translate.instant('langGetDeviceManagementURLError'));
        console.log('Error: ', error);
      });
  }

  reset() {
    this.ManagementURLId = "0";
    this.managementForm.patchValue({
      title: "",
      url: "",
      notes: "",
      default: true
    })
  }

  onSubmit() {
    if (this.managementForm.value.title == " " ||
      this.managementForm.value.title == "" ||
      this.managementForm.value.title == null ||
      this.managementForm.value.title == "0") {
      this.toastr.error(this.translate.instant('langTitleRequired'));
    }
    else if (this.managementForm.value.url == " " ||
      this.managementForm.value.url == "" ||
      this.managementForm.value.url == null ||
      this.managementForm.value.url == "0") {
      this.toastr.error(this.translate.instant('langURLRequired'));
    }
    else {
      this.loader.show();

      const body: any = new URLSearchParams();
      var titleValue = this.managementForm.value.title == "0" ? ' ' : this.managementForm.value.title;
      var urlValue = this.managementForm.value.url == "0" ? ' ' : this.managementForm.value.url;
      body.set('ManagementURLID', this.ManagementURLId);
      body.set('Title', titleValue);
      body.set('URL', urlValue);
      body.set('DefaultURL', this.managementForm.value.default);
      body.set('DeviceID', this.DeviceId);

      var Notes = /^\s*$/.test(this.managementForm.value.notes);
      if (!Notes && this.managementForm.value.notes != null)
        body.set('Notes', this.managementForm.value.notes);

      this.devicesService.submitDeviceManagementURL(body, this.ClientId).pipe(
        takeUntil(this._ngUnsubscribe)
      ).subscribe(response => {
        this.loader.hide();
        if (response && response.Save === "Success") {
          this.toastr.success(this.translate.instant('langSaveDeviceManagementURLSuccess'));
          this.getDeviceManagementURLs();
          this.isAdd = false;
          this.reset();
        } else {
          if (response.Error)
            this.toastr.error(response.Error);
          else
            this.toastr.error(response.Message);
        }
      }, error => {
        this.loader.hide();
        this.toastr.error(this.translate.instant('langErrorSubmitDeviceManagementURL'));
        throw error;
      });
    }
    
  }

  edit(item) {
    this.reset();
    this.managementForm.patchValue({
      title: item.Title,
      url: item.URL,
      notes: item.Notes,
      default: item.DefaultURL
    });
    this.ManagementURLId = item.ManagementURLID;
    this.isAdd = true;
  }

  changeMode(isAdd) {
    this.isAdd = isAdd;
    this.reset();
    this.cdref.detectChanges();
  }

  public delete(item: any) {
    this.isConfirmation = true;
    this.confirmationMessage = this.translate.instant('langDeleteDeviceManagementURLConfirmation');
    this.confirmationMessageHeader = this.translate.instant('langDelete');
    this.confirmationId = item.ManagementURLID.toString();
    this.confirmationType = 'Delete';
  }

  public confirmationEvent(id) {
    switch (this.confirmationType) {
      case 'Delete': this.confirmDeleteManagementURL(id);
        break;
    }
  }

  private confirmDeleteManagementURL(id: string) {
    this.loader.show();
    this.devicesService.deleteManagementURL(id).pipe(
      takeUntil(this._ngUnsubscribe)
    ).subscribe(response => {
      this.loader.hide();
      if (response && response.Status === "success") {
        this.getDeviceManagementURLs();
        this.toastr.success(this.translate.instant('langManagementURLDeletedSuccessfully'));
        this.closeConfirmation();
      } else {
        this.toastr.error(this.translate.instant('langManagementURLDeleteError'));
      }
    }, error => {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langManagementURLDeleteError'));
      throw error;
    });
  }

  public closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  showNotes(record) {
    this.modals.enqueue({
      title: this.translate.instant('langNotes'),
      html: "<div style='text-align:left'>" + record.Notes.replace(/\r\n/g, "<br>").replace(/\n/g, "<br>") + "</div>",
      showCloseButton: true,
      showConfirmButton: false,
      width: 650
    }, DefaultPriorities.SHOW_NOTES, record.DeviceID, true).subscribe();
  }

  sanitizeUrl(url: string) {
    return this.sanitizer.bypassSecurityTrustUrl(url);
  }


  networkInterface(value,type) {
    if (type == 'title') {
      this.managementForm.controls['title'].setValue(value);
      this.managementForm.controls['titleTemp'].setValue(value);
      this.protocolModal.show();
    }
    else {
      this.managementForm.controls['url'].setValue(value);
      this.managementForm.controls['urlTemp'].setValue(value);
      this.protocolModal.show();
    }
  }
  close() {
    this.protocolModal.hide();
  }

  protocolselected() {
    if (this.deviceProtocol != 0) {
      var deviceProtocolValue = this.DeviceProtocolsArray.find((obj) => obj.value == this.deviceProtocol);
      if (this.managementForm.controls['title'].value != " " && this.managementForm.controls['title'].value != "" && this.managementForm.controls['title'].value != null) {
        this.managementForm.controls['title'].setValue(deviceProtocolValue.label + '://' + this.managementForm.controls['titleTemp'].value);
      }
      if (this.managementForm.controls['url'].value != " " && this.managementForm.controls['url'].value != "" && this.managementForm.controls['url'].value != null) {
        this.managementForm.controls['url'].setValue(deviceProtocolValue.label + '://' + this.managementForm.controls['urlTemp'].value);
      }
      this.protocolModal.hide();
    }
  }

  getDefaultValue() {
    return this.managementForm.controls['default'].value;
  }
}
