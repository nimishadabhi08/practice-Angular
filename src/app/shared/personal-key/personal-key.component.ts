import { Component, Input, EventEmitter, Output } from '@angular/core';
import { SharedService } from '../shared.service';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'personal-key',
  templateUrl: './personal-key.template.html',
  styleUrls: ['../../portal/portal.style.scss'],
})

export class PersonalKeyComponent {

  @Input() response: any;
  @Output() onPersonalKeyValid = new EventEmitter<string>();
  loading: boolean = false;
  personalKey: string = '';
  showAddHint: boolean = false;
  newhint: string = '';
  encryptedHint = '';
  resetPersonalKeyResponse = '';
  resetCode = '';
  rememberKey: boolean = false;

  constructor(
    protected sharedService: SharedService,
    private toastr: ToastrService,
    private loader: LoaderService,
    private translate: TranslateService
  ) {

  }

  public async checkPersonalKey() {
    try {
      if (this.personalKey) {
        this.loader.show();

        const body = new URLSearchParams();
        body.set('checkPersonalKey', this.personalKey);

        if (this.rememberKey == true)
          body.set("savepk", "on");
        else
          body.set("savepk", "off");

        const response = await this.sharedService.checkPersonalKey(body).toPromise();

        if (response.Success === true) {
          this.toastr.success(response.Message);
          this.onPersonalKeyValid.emit();
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langCheckingPersonalKeyError'));
          console.log('response: ', response);
        }
      }
      else {
        this.toastr.error(this.translate.instant('langPleaseAddPersonalKey'));
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langCheckingPersonalKeyError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async addHint() {
    try {
      this.loader.show();

      const response = await this.sharedService.addHint(this.newhint).toPromise();

      if (response.Success === true) {
        this.toastr.success(response.Message);
        this.showAddHint = false;
        this.response.Hint = this.newhint;
      } else if (response.Success === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langAddingHintKeyError'));
        console.log('response: ', response);
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langAddingHintKeyError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async getHint() {
    this.resetPersonalKeyResponse = '';
    try {
      this.loader.show();

      const response = await this.sharedService.getHint().toPromise();

      if (response.Success === true) {
        this.encryptedHint = response.Hint;
      } else if (response.Success === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langGettingHintError'));
        console.log('response: ', response);
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langGettingHintError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async resetPersonalKey() {
    try {
      this.showAddHint = false;
      this.encryptedHint = '';
      this.loader.show();

      const response = await this.sharedService.resetPersonalKey().toPromise();

      if (response.Success === true) {
        this.resetPersonalKeyResponse = response.Message;
      } else if (response.Success === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langResetEmaillError'));
        console.log('response: ', response);
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langResetEmaillError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async submitResetCode() {
    try {
      this.showAddHint = false;
      this.encryptedHint = '';
      this.loader.show();

      const response = await this.sharedService.resetMyPassword(this.resetCode).toPromise();

      if (response.Success === true) {
        this.personalKey = '';
        this.showAddHint = false;
        this.newhint = '';
        this.encryptedHint = '';
        this.resetPersonalKeyResponse = '';
        this.resetCode = '';
        this.response.PersonalKeyChallengeFound = false;
      } else if (response.Success === false) {
        this.toastr.error(response.Message);
      } else {
        this.toastr.error(this.translate.instant('langResetPersonalKeyError'));
        console.log('response: ', response);
      }
    } catch (error) {
      this.toastr.error(this.translate.instant('langResetPersonalKeyError'));
      throw error;
    } finally {
      this.loader.hide();
    }
  }

  public async addPersonalKey() {
    if (this.personalKey) {
      try {
        this.loader.show();

        const body = new URLSearchParams();
        body.set('addPersonalKeyChallenge', this.personalKey);

        const response = await this.sharedService.addePersonalKey(body).toPromise();

        if (response.Success === true) {
          this.toastr.success(response.Message);
          this.onPersonalKeyValid.emit();
        } else if (response.Success === false) {
          this.toastr.error(response.Message);
        } else {
          this.toastr.error(this.translate.instant('langAddPersonalKeyError'));
          console.log('response: ', response);
        }
      } catch (error) {
        this.toastr.error(this.translate.instant('langAddPersonalKeyError'));
        throw error;
      } finally {
        this.loader.hide();
      }
    }
    else {
      this.toastr.error(this.translate.instant('langPleaseAddPersonalKey'));
    }
  }
  rememberKeyChange(event) {
    this.rememberKey = event.target.checked;
  }

  getAccessDocumentTitle(title) {
    if (title) 
      return title.replace('you must specify', 'please insert');
  }
}
