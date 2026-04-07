import { Component, OnInit, Input, Output, EventEmitter, ViewEncapsulation } from '@angular/core';
import { DateFormatService } from '../../services/date-format.service';
import { KEYS } from '../../services/keys';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { SharedService } from '../../shared/shared.service';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../../components/loader/loader.service';
import { TranslateService } from '@ngx-translate/core';
import { Utilities } from '../../services/utilities';
import { NavbarService } from '../../layout/navbar/navbar.service';

declare let moment: any;

@Component({
  selector: 'generate-password',
  templateUrl: './generate-password.component.html',
  styleUrls: ['./generate-password.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class GeneratePasswordComponent implements OnInit {
  @Input() copyPassword: boolean = false;
  @Output() _emitter: EventEmitter<any> = new EventEmitter<any>();
  @Output() _close: EventEmitter<any> = new EventEmitter<any>();

  modal: any;
  current_user: any;
  moment = moment;
  submitStatus: boolean = false;
  newPassword: string = "";
  apppop: boolean = true;
  loading: boolean = false;
  addedRemainingLetter = false;
  constructor(
    private storageManager: LocalStoreManager,
    private service: SharedService,
    private toastr: ToastrService,
    private loader: LoaderService,
    private translate: TranslateService,
    protected utilities: Utilities,
    private navbarService: NavbarService
  ) {

  }

  ngOnInit() {
    this.navbarService.generatePassword$.subscribe(newValue => {
      this.setPasswordGenerate();
    });
    this.setPasswordGenerate();
  }

  generateSubmit() {
    if (!this.modal.lowerCase && !this.modal.upperCase && !this.modal.Numeric && !this.modal.spclChar) {
      this.submitStatus = true;
      return;
    }
    this.generatePassword(this.modal);
  }

  generatePassword(modal) {
    var isValid = true;
    if (!modal.lowerCase &&
      !modal.upperCase &&
      !modal.Numeric &&
      !modal.spclChar) {
      this.submitStatus = true;
      isValid = false;
    }

    if (isValid) {
      const upperrCase = [];
      const lowerCase = [];
      const number = [];
      const specialChar = [];
      if (modal.upperCase) {
        upperrCase.push('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
      }
      if (modal.lowerCase) {
        lowerCase.push('abcdefghijklmnopqrstuvwxyz');
      }
      if (modal.Numeric) {
        number.push('1234567890');
      }
      if (modal.spclChar) {
        specialChar.push('@%+-\/!#$^?:.(){}~_-.');
      }

      var length = Number(modal.length)
      let totalCheckBoxChecked = 0;
      let pass = '';
      let lengthOfEach;
      if (this.modal.lowerCase)
        totalCheckBoxChecked += 1;
      if (this.modal.upperCase)
        totalCheckBoxChecked += 1;
      if (this.modal.Numeric)
        totalCheckBoxChecked += 1;
      if (this.modal.spclChar)
        totalCheckBoxChecked += 1;

      lengthOfEach = Math.floor(length / totalCheckBoxChecked)
      if (this.modal.lowerCase) {
        var loopLength = lengthOfEach;
        loopLength = this.checkLength(lengthOfEach, length, totalCheckBoxChecked);
        for (let i = 0; i < loopLength; i++) {
          pass += this.getRandomChar(lowerCase.join(''))
        }
      }
      if (this.modal.upperCase) {
        loopLength = this.checkLength(lengthOfEach, length, totalCheckBoxChecked);
        for (let i = 0; i < loopLength; i++) {
          pass += this.getRandomChar(upperrCase.join(''))
        }
      }
      if (this.modal.Numeric) {
        loopLength = this.checkLength(lengthOfEach, length, totalCheckBoxChecked);
        for (let i = 0; i < loopLength; i++) {
          pass += this.getRandomChar(number.join(''))
        }
      };
      if (this.modal.spclChar) {
        loopLength = this.checkLength(lengthOfEach, length, totalCheckBoxChecked);
        for (let i = 0; i < loopLength; i++) {
          pass += this.getRandomChar(specialChar.join(''))
        }
      }

      this.newPassword = this.shufflePassword(pass);

      if (this.copyPassword)
        this.copyGeneratedPasswordToClipboard(this.newPassword);
      else {
        this.toastr.success(this.translate.instant('langPasswordGeneratedSuccess'))
        this._emitter.emit(this.newPassword);
      }
    }
    this._close.emit();
  }

 getRandomChar(str) {
  return str.charAt(Math.floor(Math.random() * str.length));
}


  public async generatePassphrase() {
    try {
      
      var isValid = true;
      //if (!this.modal.lowerCase &&
      //  !this.modal.upperCase &&
      //  !this.modal.Numeric &&
      //  !this.modal.spclChar) {
      //  this.submitStatus = true;
      //  isValid = false;
      //}
       if (this.modal.numofwords == "" || this.modal.numofwords == 0) {
        this.toastr.error(this.translate.instant('langNoNotBlankZero'));
        isValid = false;
      }
      else if (this.modal.minwordlength == "" || this.modal.minwordlength == 0) {
        isValid = false;
        this.toastr.error(this.translate.instant('langMinLengthCantBlankZero'));
      }
      else if (this.modal.maxwordlength == "" || this.modal.maxwordlength == 0) {
        isValid = false;
        this.toastr.error(this.translate.instant('langMinWordLengthCantBlankZero'));
      }
      else if (this.modal.upperCase && this.modal.randomcapitalization == "") {
        isValid = false;
        this.toastr.error(this.translate.instant('langSelectRandomCapati'));
      }
      else if (this.modal.length_between_words < 0) {
        isValid = false;
        this.toastr.error(this.translate.instant('langLengthOfNoBtnWordCantBeBlank'));
      }
      else if (this.modal.num_spclChar < 0) {
        isValid = false;
        this.toastr.error(this.translate.instant('langNoSpecialCharCantBeBlank'))
      }
      //else if (this.modal.spclChar && this.modal.num_spclChar == 0) {
      //  isValid = false;
      //  this.toastr.error(this.translate.instant('langNoSpecialCharCantBeZero'))
      //}

      if (isValid) {
        this.loader.show();
        var language = "en";
        if (this.current_user.Language) {
          language = this.current_user.Language.toUpperCase();
        }

        var data = {
          Data: {
            PWUC: this.modal.upperCase,
            PWSC: this.modal.spclChar,
            PWN: this.modal.Numeric,
            PWL: this.modal.length,
            Language: language,
            WordCount: this.modal.numofwords,
            WordLengthMin: this.modal.minwordlength,
            WordLengthMax: this.modal.maxwordlength,
            WordRndCapType: this.modal.randomcapitalization == 'NC' ? '' : this.modal.randomcapitalization,
            WordNumLenBtw: this.modal.length_between_words,
            WordSpChrLen: this.modal.num_spclChar,
            Order: this.modal.order
          }
        }

        const response = await this.service.generatePassphrase(data).toPromise();

        if (response) {
          this.loader.hide();
          if (response.Success === true) {
            if (response.Passphrases.length > 0) {
              this.newPassword = response.Passphrases[0].Passphrase;

              if (this.copyPassword)
                this.copyGeneratedPasswordToClipboard(this.newPassword);
              else {
                this.toastr.success(this.translate.instant('langPassPhraseGenerateSuccess'))
                this._emitter.emit(this.newPassword);
              }
              this._close.emit();
            }
            else
              this.toastr.error(this.translate.instant('langPassPhraseGenerateFailed'));
          } else if (response.Success === false) {
            this.toastr.error(response.Message, '', {
              timeOut: 5000
            });
          } else {
            this.toastr.error(this.translate.instant('langPassPhraseGenerateFailed'));
            console.log('response: ', response);
          }
        }

      }
      
    } catch (error) {
      this.loader.hide();
      this.toastr.error(this.translate.instant('langPassPhraseGenerateFailed'));
      throw error;
    } finally {

    }

  }

  numberOnly(event): boolean {
    const charCode = (event.which) ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      return false;
    }
    return true;
  }

  close() {
    this._close.emit();
  }

  checkLength(lengthOfEach, length, totalCheckBoxChecked) {
    var diff = length - (totalCheckBoxChecked * lengthOfEach);
    if (diff && !this.addedRemainingLetter) {
      if (this.modal.lowerCase)
        lengthOfEach=lengthOfEach + diff;
      else if (this.modal.upperCase)
        lengthOfEach = lengthOfEach + diff;
      else if (this.modal.Numeric)
        lengthOfEach = lengthOfEach + diff;
      else if (this.modal.spclChar)
        lengthOfEach = lengthOfEach + diff;

      this.addedRemainingLetter=true;
      return lengthOfEach;
    }
    else
      return lengthOfEach;
  }

  copyGeneratedPasswordToClipboard(value: string) {
    if (this.utilities.copyToClipboard(value))
      this.toastr.success(this.translate.instant('langCopyToClipBoard'));
    else
      this.toastr.error(this.translate.instant('langErrorWhileCopied'));
  }

  setPasswordGenerate() {
    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (this.current_user)
      this.modal = {
        length: this.current_user.PGLength,
        lowerCase: this.current_user.PGLC == 'on' ? true : false,
        upperCase: this.current_user.PGUC == 'on' ? true : false,
        Numeric: this.current_user.PGN == 'on' ? true : false,
        spclChar: this.current_user.PGSC == 'on' ? true : false,
        numofwords: this.current_user.PPGNOWRD,
        minwordlength: this.current_user.PPGWLMIN,
        maxwordlength: this.current_user.PPGWLMAX,
        randomcapitalization: this.current_user.PPGRNDCAP,
        length_between_words: this.current_user.PPGNOINT,
        num_spclChar: this.current_user.PPGNOSPCHR,
        order: this.current_user.PPGORD,
      };

    this.apppop = this.current_user.APPPOP == 'on' ? true : false;

    if (this.modal.upperCase == true && this.modal.randomcapitalization == null)
      this.modal.randomcapitalization = "FL";

    if (this.modal.spclChar == true && !this.modal.num_spclChar)
      this.modal.num_spclChar = 1;

    if (this.modal.Numeric == true && !this.modal.length_between_words)
      this.modal.length_between_words = 1;

    if (!this.modal.order && this.modal.order == null) {
      this.modal.order = "0";
    }

    if (this.modal.randomcapitalization == '')
      this.modal.randomcapitalization = "NV";
  }

  shufflePassword(input: any) {
    const charArray = input.split('');

    for (let i = charArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [charArray[i], charArray[j]] = [charArray[j], charArray[i]];
    }

    return charArray.join('');
  }
}
