import { AfterViewChecked, ChangeDetectorRef, Component, OnInit, ViewEncapsulation } from '@angular/core';
import { GenerateApiKeyService } from './service/generate-api-key.service';
import { ToastrService } from 'ngx-toastr';
import { APIKeys, APIKey } from './models/api-keys';
import { Utilities } from '../../../../services/utilities';
import { NgForm } from '@angular/forms';
import { DateFormatService } from '../../../../services/date-format.service';
import { SharedService } from '../../../../shared/shared.service';
import { LoaderService } from '../../../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
declare let moment: any;

@Component({
  selector: 'app-generate-api-key',
  templateUrl: './generate-api-key.component.html',
  styleUrls: ['../../../portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})
export class GenerateApiKeyComponent implements OnInit, AfterViewChecked {
  moment = moment;
  private readonly SUCCESSFULLY_DELETED: string = 'API Key Deleted.';
    APIKeys: APIKeys;
  description: string;
  newAPIKey: string;

  // Confirmation modal related variables
  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';

  // Copy to clipboard modal related variables
  shouldDisplayCopyToClipboardModal: boolean;
  copyToClipboardMessage: string = '';
  copyToClipboardMessageHeader: string = '';
  textToCopy: string = '';
  
  dateFormatForMoment: string;
  public headerDescription: string;
  public hideDescription: boolean = false;

  constructor(
    private service: GenerateApiKeyService,
    private toastr: ToastrService,
    private utilities: Utilities,
    private _dateFormatService: DateFormatService,
    private _sharedService: SharedService,
    private _cdref: ChangeDetectorRef,
    private loader: LoaderService,
    private translate: TranslateService,
    private sharedService : SharedService
  ) {
    this.getDateTimeFormat();
    this.getApiKeys();
  }

  ngOnInit() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
  }

  ngAfterViewChecked() {
    this.hideDescription = localStorage.getItem('hideHelp') ? true : false;
    this._cdref.detectChanges();
  }

  private async getApiKeys() {
    try {
      this.loader.show();

      const response = await this.service.getApiKeys().toPromise();
      this.sharedService.setAdminSettingsTitle(response, "");
      this.handleAPIKeysResponse(response);

    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileGettingAPIkeys'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  handleAPIKeysResponse(response: any): void {
    this.APIKeys = response;
    this.headerDescription = `${this.APIKeys.Description}<br>${this.APIKeys.Note}`;
  }

  async onSubmit(form: NgForm) {
    if (!this.description) {
      form.form.controls['description'].markAsTouched();
      return;
    }

    try {
      this.loader.show();

      const data = {
        Data: {
          KeyDescription: this.description
        }
      };

      const response = await this.service.generateAPIKey(data).toPromise();
      if (response) {
        if (response.Success === true) {
          this.newAPIKey = response.APIKey;
          this.loader.hide();
          this.displayCopyToClipboardModal(response.Message, response.APIKey);
        } else if (response.Success === false && response.Message) {
          this.loader.hide();
          this.toastr.error(response.Message);
        } else {
          this.loader.hide();
          this.toastr.error(response.Message);
        }

        form.resetForm();
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langErrorWhileGeneratingAPIkeys'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  deleteAPIKey(item: APIKey) {
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete API Key: ${item.Description}?`;
    this.confirmationMessageHeader = `Delete API Key`;
    this.confirmationId = item.APIKeyID;
    this.confirmationType = 'Delete';
  }

  displayCopyToClipboardModal(message: string, apiKey: string) {
    this.shouldDisplayCopyToClipboardModal = true;
    this.copyToClipboardMessage = message;
    this.copyToClipboardMessageHeader = 'API Key';
    this.textToCopy = apiKey;
    this.confirmationType = 'CopyToClipboard';
  }

  confirmationEvent(val) {
    switch (this.confirmationType) {
      case 'Delete': this.confirmDeleteAPIKey(val);
        break;

      case 'CopyToClipboard': this.copyToClipboard(val);
        break;
    }
  }

  copyToClipboard(apiKey: string) {
    const successfullyCopied = this.utilities.copyToClipboard(apiKey);
    if (successfullyCopied) {
      this.shouldDisplayCopyToClipboardModal = false;
      this.copyToClipboardMessage = '';
      this.copyToClipboardMessageHeader = '';
      this.textToCopy = '';
      this.confirmationType = '';

      this.description = '';
      this.toastr.success(this.translate.instant('langAPIKeyCopied'));

      this.getApiKeys();
    } else {
      this.toastr.error(this.translate.instant('langCopyClipboardError'));
    }
  }

  confirmDeleteAPIKey(val: number) {
    if (val) {
      const data = {
        Data: {
          APIKeyID: val
        }
      };

      this.service.deleteAPIKey(data)
        .subscribe(res => {
          if (res.Status === true && res.Message === this.SUCCESSFULLY_DELETED) {
            this.APIKeys.APIKeys.splice(this.APIKeys.APIKeys.findIndex(e => Number(e.APIKeyID) === Number(val)), 1);
            this.toastr.success(this.translate.instant('langAPIKeyDeleted'));
          } else {
            this.toastr.error(this.translate.instant('langAPIKeyDeleteError'));
          }

          this.closeConfirmation();

        }, error => {
          this.closeConfirmation();
          this.toastr.error(this.translate.instant('langAPIKeyDeleteError'));
          throw error;
        });
    } else {
      this.closeConfirmation();
    }
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';

    this.shouldDisplayCopyToClipboardModal = false;
    this.copyToClipboardMessage = '';
    this.copyToClipboardMessageHeader = '';
    this.textToCopy = '';
    this.confirmationType = '';

    if (this.newAPIKey) {
      this.newAPIKey = '';
      this.getApiKeys();
    }
  }

  getDateTimeFormat() {
    this._dateFormatService.getDateFormat()
      .subscribe(response => {
        this.dateFormatForMoment = response.DatePickerFormat;
      });
  }

  public hideHelp(): void {
    this._sharedService.hideHelp()
      .subscribe(response => {
        if (response.HideHelp) {
          this.hideDescription = true;
          localStorage.setItem('hideHelp', 'true');
          this.toastr.clear();
          this.toastr.success(this.translate.instant('langEnableHelp'), '', {
            positionClass: 'toast-top-left',
            timeOut: 5000
          });
        } else {
          this.hideDescription = false;
          localStorage.removeItem('hideHelp');
        }
      }, error => {
        this.toastr.error(this.translate.instant('langHidingHelpError'));
        throw error;
      });
  }
  async onAllowSameNamesChange() {
    const obj = {
      "Data":
      {
        "AllowSameNames": this.APIKeys['AllowSameNames'].Value
      }
      }
    const response = await this.service.allowSameName(obj).toPromise();
    if (response) {
      if (response.Status === true) {
        this.toastr.success(response.Message);
      }
      else
        this.toastr.error(response.Message);
    }
  }
}
