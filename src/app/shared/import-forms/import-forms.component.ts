import { Component, OnInit, ViewEncapsulation, ChangeDetectorRef, ViewChild, Output, EventEmitter, Input } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { ImportFormsService } from './service/import-forms.service';
import { Router } from '@angular/router';
import { UntypedFormBuilder, UntypedFormGroup, Validators, AbstractControl } from '@angular/forms';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { Subject } from 'rxjs';
import { LoaderService } from '../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

declare let moment: any;

@Component({
  selector: 'app-import-forms',
  templateUrl: './import-forms.component.html',
  styleUrls: ['../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class ImportFormsComponent implements OnInit {
  @ViewChild('importFormModal') public importFormModal: ModalDirective;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @Output() onImported: EventEmitter<any> = new EventEmitter<any>();
  importFormsViaCloudForm: UntypedFormGroup;
  formImportResponse: any;
  cloudFormsList: any = [];
  publishedFormsList: any = [];
  publishForm: UntypedFormGroup;
  form: any;
  uploadedFiles: any[] = [];
  formData: FormData;
  importSchemaResponse: string = "";

  get searchName(): AbstractControl { return this.importFormsViaCloudForm.get('searchName'); }
  get searchDescription(): AbstractControl { return this.importFormsViaCloudForm.get('searchDescription'); }
  get searchAuthor(): AbstractControl { return this.importFormsViaCloudForm.get('searchAuthor'); }

  get authorName(): AbstractControl { return this.publishForm.get('authorName'); }
  get displayEmailToOtherPortalUsers(): AbstractControl { return this.publishForm.get('displayEmailToOtherPortalUsers'); }
  get authorEmail(): AbstractControl { return this.publishForm.get('authorEmail'); }
  get displayNameToOtherPortalUsers(): AbstractControl { return this.publishForm.get('displayNameToOtherPortalUsers'); }
  get formID(): AbstractControl { return this.publishForm.get('formID'); }

  private _ngUnsubscribe: Subject<boolean> = new Subject<boolean>();

  public configurationFilled: boolean = false;

  @Input() isModal: boolean = true;

  public uniqueID: any = "";

  constructor(
    private service: ImportFormsService,
    private toastr: ToastrService,
    private router: Router,
    private fb: UntypedFormBuilder,
    private cdr: ChangeDetectorRef,
    private loader: LoaderService,
    private translate: TranslateService
  ) {
    this.uniqueID = (new Date()).getTime();
  }

  ngOnInit() {
    this.importFormsViaCloudForm = this.fb.group({
      searchName: [''],
      searchDescription: [''],
      searchAuthor: ['']
    });

    this.publishForm = this.fb.group({
      authorName: [''],
      displayEmailToOtherPortalUsers: [''],
      authorEmail: [''],
      displayNameToOtherPortalUsers: [''],
      formID: ['', Validators.required]
    });

  }

  ngAfterViewChecked() {
    //your code to update the model
    this.cdr.detectChanges();
    if (this.isModal == true)
      this.importFormModal.onHidden.subscribe(() => this.onImported.emit());
  }

  public show() {
    this.getSetting();
    this.importFormModal.show();
  }

  public loadImport() {
    this.isModal = false;
    this.getSetting();
    this.cdr.detectChanges();
  }

  public async getSetting() {
    try {
      this.loader.show();
      const response = await this.service.getSetting().toPromise();
      this.formImportResponse = response;
      this.cdr.detectChanges();
      this.publishForm.patchValue({
        authorName: response.Tabs[2].AuthorName.Text,
        authorEmail: response.Tabs[2].AuthorEmail.Text,
        displayNameToOtherPortalUsers: false,
        displayEmailToOtherPortalUsers: false
      });

      this.publishedFormsList = response.Tabs[2].FormsList;

    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingImportSettingError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async searchCloudForms() {
    try {
      this.cloudFormsList = [];
      this.loader.show();
      const response = await this.service.searchCloudForms(this.importFormsViaCloudForm.value.searchName,
        this.importFormsViaCloudForm.value.searchDescription,
        this.importFormsViaCloudForm.value.searchAuthor).toPromise();
      this.cloudFormsList = response.FormsList;
      if (this.cloudFormsList.length == 0)
        this.toastr.error(this.translate.instant('langNoFormFound'));
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingCloudFormListError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async importCloudForm(record) {
    try {
      this.loader.show();
      const data = {
        Data: {
          CloudFormID: record.id
        }
      };

      const response = await this.service.importCloudForm(data).toPromise();

      if (response) {
        if (response.Status === true) {
          this.toastr.success(response.Message);
          this._emitter.emit(response);

          // Will only emit onImported after a successfull response.
          if (this.isModal == true) {
            this.importFormModal.onHidden.subscribe(() => this.onImported.emit(response));
            this.importFormModal.hide();
          }
        } else if (response.Status === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langImportFormError'));
          console.log('response: ', response);
        }
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langImportFormError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async publishCloudForm() {
    try {
      this.loader.show();
      const response = await this.service.publishCloudForm(this.publishForm.value.formID,
        this.publishForm.value.authorName,
        this.publishForm.value.displayNameToOtherPortalUsers,
        this.publishForm.value.authorEmail,
        this.publishForm.value.displayEmailToOtherPortalUsers).toPromise();

      if (response.Status === true) {
        this.toastr.success(response.Message.replace(/(<([^>]+)>)/ig, '').replace("&nbsp;", "").replace("x", ""), null, {
          timeOut: 3000
        });
      } else if (response.Status === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langPublishFormError'));
        console.log('response: ', response);
      }

    } catch (error) {
      this.toastr.error(this.translate.instant('langPublishFormError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  addImportSchema(event, form) {
    this.importSchemaResponse = "";
    const fileList = event.files;
    this.form = form;
    for (let i = 0; i < fileList.length; i++) {
      this.uploadedFiles.push(fileList[i].name);
      this.formData = new FormData();
      this.formData.append('ImportFile', fileList[i], fileList[i].name);
    }
  }

  importSchema() {
    this.importSchemaResponse = "";
    this.loader.show();
    this.service.importSchema(this.formData).subscribe(response => {
      if (response) {
        if (response.Status === true) {
          this.uploadedFiles = [];
          this._emitter.emit();
          this.importSchemaResponse = response.Message;
        } else if (response.Status === false) {
          this.toastr.error(response.Message, '', {
            enableHtml: true
          });
        } else {
          this.toastr.error(this.translate.instant('langImportFailed'));
          console.log('response: ', response);
        }
      } else
        this.toastr.error(this.translate.instant('langImportFailed'));
      this.loader.hide();
    }, error => {
      this.toastr.error(this.translate.instant('langImportFailed'));
      this.loader.hide();
    });
  }

  close() {
    this.importFormModal.hide();
  }
}
