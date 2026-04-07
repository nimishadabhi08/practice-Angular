import { Component, ViewChild, OnInit, EventEmitter, Output } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { ToastrService } from 'ngx-toastr';
import { of, throwError } from 'rxjs';
import { concatMap, finalize } from 'rxjs/operators';
import { LoaderService } from '../../components/loader/loader.service';
import { Lookup } from '../models/enums/google-company-lookup.enum';
import { Address } from '../models/google-company-lookup.model';
import { SharedService } from '../shared.service';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from './../../services/keys';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'add-address',
  styleUrls: ['../../portal/portal.style.scss'],
  templateUrl: './add-address.template.html',
})

export class AddAddressComponent implements OnInit {

  @ViewChild('addEditAddressModal', { static: true }) public addEditAddressModal: ModalDirective;
  @Output() updateAddress: EventEmitter<any> = new EventEmitter<any>();

  edit: boolean = true;
  addressInfo: any = {
    Address1: '',
    Address2: '',
    City: '',
    State: '',
    Zip: '',
    CountryID: undefined,
    telephone: '',
    fax: ''
  };
  clientId: any;
  countryList: any[] = [];
  country: any[] = [];
  loading: boolean = false;
  addressId: number;

  public lookupResult: any[] = [];
  public paginatedLookupResult: any[] = [];
  public page: number = 1;
  public numPages: number = 1;
  public perPageList: number[] = [10, 25, 50, 100];
  public itemsPerPage: number = 10;
  private _companyName: string;
  public typePlaceHasBeenCalled = false;
  public typeSearchHasBeenCalled: boolean = false;
  public lookup = Lookup;

  isConfirmation: boolean = false;
  confirmationMessage: string = '';
  confirmationMessageHeader: string = '';
  confirmationId: string = '';
  confirmationType: string = '';
  current_user: any;
  language: string = 'en';
  isAllowToAddUser: boolean = false;
  paginatedCompanyList: any;
  recordForAddressUpdates: any;
  isZipError: boolean = false;
  isTechTelError: boolean = false;
  constructor(
    private _toastr: ToastrService,
    private _sharedService: SharedService,
    private loader: LoaderService,
    private storageManager: LocalStoreManager,
    private translate: TranslateService
  ) {
    this.country.push({ label: 'Select Country', value: ' ' });

    this.current_user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    if (this.current_user && this.current_user.Language) {
      this.language = this.current_user.Language.toLowerCase();
    }
  }

  ngOnInit(): void { }

  show(val, addressId, clientId, companyName?: string) {
    this.typePlaceHasBeenCalled = false;
    this.typeSearchHasBeenCalled = false;
    this._companyName = companyName;
    this.lookupResult = [];
    this.paginatedLookupResult = [];
    this.setAddressInfoModal();
    this.addressId = addressId;
    this.getCountryList();
    this.clientId = clientId;
    this.edit = val;
    if (addressId) {
      this.getAddress();
    }
    this.addEditAddressModal.show();
  }

  onSubmit() {
    if (!this.addressId)
      this.addressId = null;

    if (this.isZipError || this.isTechTelError) {
      this._toastr.error(this.translate.instant('langPhoneNumberValidation'));
      return;
    }

    const saveAddress = {
      ClientID: this.clientId,
      AddressID: this.addressId,
      Address1: this.addressInfo.Address1,
      Address2: this.addressInfo.Address2,
      City: this.addressInfo.City,
      State: this.addressInfo.State,
      Zip: this.addressInfo.Zip,
      CountryID: this.addressInfo.CountryID,
      Telephone: this.addressInfo.telephone,
      Fax: this.addressInfo.fax,
    };

    this._sharedService.addAddress(saveAddress).subscribe(response => {
      if (response && response.Status === 'Error') {
        this._toastr.error(response.Error);
      }

      if (response && response.Save == 'Success') {
        if (!this.addressId) {
          this.addressId = response.NewID ? response.NewID : '';
        }
        
        const newAddress = this.addressConcat(saveAddress);
        this.updateAddress.emit(newAddress);
        this.close();
      }      
    }, error => {
      this._toastr.error('Error while saving Address');
      throw error;
    });
  }

  close() {
    this.addEditAddressModal.hide();
  }

  getCountryList() {
    this._sharedService.getCountryList().subscribe(response => {
      if (response) {
        this.countryList = response;
        this.countryList.filter(x => {
          this.country.push({ label: x.CountryName, value: x.CountryID });
        });
      }
    });
  }

  onChange(event) {
    const value = event.value;
    const country = this.countryList.filter(x => x.CountryID == value);
    if (country.length != 0) {
      this.addressInfo.CountryName = country[0].CountryName;
    }
  }

  onPhoneChange() {
    try {
      if (!this.addressInfo.Address1) {
        this.addressInfo.Address1 = " ";
      }
      if (!this.addressInfo.telephone && this.addressInfo.Address1 == " ")
        this.addressInfo.Address1 = "";
    }
    catch {

    }

  }

  setAddressInfoModal() {
    this.addressInfo = {
      Address1: '',
      Address2: '',
      City: '',
      CountryID: '',
      CountryName: '',
      State: '',
      Zip: '',
      fax: '',
      telephone: ''
    };
  }

  getAddress() {
    this._sharedService.getAddress('Edit', this.addressId, this.clientId).subscribe(response => {
      if (response) {
        this.addressInfo = response;        
      }
    }, error => {
      console.log('error', error);
      this.loader.hide();
    });
  }

  addressConcat(saveAddress) {
    let result = saveAddress.Address1;
    if (saveAddress.Address2)
      result += ',' + saveAddress.Address2;
    if (saveAddress.City)
      result += ',' + saveAddress.City;
    if (saveAddress.State)
      result += ',' + saveAddress.State;
    if (saveAddress.Zip)
      result += ',' + saveAddress.Zip;
    if (saveAddress.CountryID)
      result += ',' + saveAddress.CountryID;
    if (saveAddress.Telephone)
      result += ',' + 'Telephone:' + saveAddress.Telephone;
    if (saveAddress.Fax)
      result += ',' + 'Fax:' + saveAddress.Fax;

    const address = {
      label: result,
      value: this.addressId,
    };
    return address;
  }

  public changePage(event) {
    this.page = event.page + 1;
    const end = (event.first + +event.rows);
    this.paginatedLookupResult = this.lookupResult.slice(event.first, end);
  }

  public googleLookup(type: Lookup): void {
    this.loader.show();

    if (type === this.lookup.Place) {
      this._sharedService.getCompaniesByGoogle(this._companyName, type, this.addressInfo.CountryID).pipe(
        finalize(() => this.loader.hide())
      ).subscribe(response => {
        this.typePlaceHasBeenCalled = true;
        if (response.Status === 'ZERO_RESULTS') {
          this._toastr.error('We couldn\'t find any matches');
        } else if (response.Status === 'OK') {
          this.lookupResult = response.Addresses;
          this.paginatedLookupResult = this.handlePaging(this.lookupResult);
        } else {
          this._toastr.error('Error while searching companies');
          console.log(response);
        }
  
      }, error => {
        this._toastr.error('Error while searching companies');
        throw error;
      });      
    }

    if (type === this.lookup.Search) {
      this.lookupResult = [];
      this.paginatedLookupResult = [];

      this._sharedService.getCompaniesByGoogle(this._companyName, type, this.addressInfo.CountryID).pipe(
        concatMap((response1) => {
          if (response1.Status === 'ZERO_RESULTS') {
            this._toastr.error('We couldn\'t find any matches');
            return of(null);
          } else if (response1.Status === 'OK' && !response1.PageToken) {
            this.lookupResult = response1.Addresses;
            return of(null);
          } else if (response1.Status === 'OK' && response1.PageToken) {
            this.lookupResult = response1.Addresses;
            return this._sharedService.getCompaniesByGoogle(this._companyName, type, this.addressInfo.CountryID, response1.PageToken);
          } else {
            throwError(response1);
          }
        }),
        concatMap((response2) => {
          if (!response2) {
            return of(null);
          }

          if (!response2.PageToken) {
            this.lookupResult = this.lookupResult.concat(response2.Addresses);
          } else if (response2.PageToken) {
            this.lookupResult = this.lookupResult.concat(response2.Addresses);
            return this._sharedService.getCompaniesByGoogle(this._companyName, type, this.addressInfo.CountryID, response2.PageToken);
          } else {
            throwError(response2);
          }
        }),
        finalize(() => this.loader.hide())
      ).subscribe(response3 => {
        this.typeSearchHasBeenCalled = true;

        if (response3) {
          this.lookupResult = this.lookupResult.concat(response3.Addresses);            
        }

        if (this.lookupResult.length > 0) {
          this.paginatedLookupResult = this.handlePaging(this.lookupResult);
        }
      }, error => {
        this._toastr.error('Error while searching companies');
        throw error;
      });
    }
  }

  public autofill(address: Address): void {
    this.addressInfo.Address1 = address.Address;
    this.addressInfo.Address2 = address.Address2;
    this.addressInfo.City = address.City;
    this.addressInfo.State = address.State;
    this.addressInfo.Zip = address.PostalCode;
    if (this.addressInfo.CountryID === '') {
      this.addressInfo.CountryID = 'US';
    }
    this.addressInfo.telephone = address.Telephone;

    this._toastr.success('Address autofilled successfully');
  }

  private handlePaging(originalArray: any[]): any[] {
    const length = originalArray.length;   
    this.numPages = (length % this.itemsPerPage) == 0
      ? (length / this.itemsPerPage)
      : (Math.floor((length / this.itemsPerPage)) + 1);

    return originalArray.slice(0, this.itemsPerPage);
  }

  public deleteAddress() {
    const addressName = this.addressInfo.Address1;
    this.isConfirmation = true;
    this.confirmationMessage = `Are you sure you want to delete Address: ${addressName}?`;
    this.confirmationMessageHeader = 'Delete Address';
    this.confirmationId = this.addressId.toString();
    this.confirmationType = 'Address';
  }

  confirmationEvent(val) {
    this.confirmDeleteAddress(val);
  }

  closeConfirmation() {
    this.isConfirmation = false;
    this.confirmationMessage = '';
    this.confirmationMessageHeader = '';
    this.confirmationId = '';
    this.confirmationType = '';
  }

  private confirmDeleteAddress(id) {
    if (!this.addressId)
      this.addressId = null;

    const DeleteAddress = {
      ClientID: this.clientId,
      AddressID: this.addressId,
      Address1: this.addressInfo.Address1,
      Address2: this.addressInfo.Address2,
      City: this.addressInfo.City,
      State: this.addressInfo.State,
      Zip: this.addressInfo.Zip,
      CountryID: this.addressInfo.CountryID,
      Telephone: this.addressInfo.telephone,
      Fax: this.addressInfo.fax,
    };

    id = Number(id);
    this.loader.show();
    this._sharedService.deleteAddress(id).pipe(
      finalize(() => this.loader.hide())
    ).subscribe(response => {

      if (!response || response && response.Status !== 'success') this._toastr.error(response.Error, '', { enableHtml: true });
      if (response && response.Status === 'success') {
        this._toastr.success(this.translate.instant('langAddressDeletedSuccess'));
        this.addressId = 0;
        this.addressInfo.Address1 = '';
        this.addressInfo.Address2 = '';
        const DelAddress = this.addressConcat(DeleteAddress);
        this.updateAddress.emit(DelAddress);
        this.closeConfirmation();
        this.close();
      }
    }, error => {
      this._toastr.error(this.translate.instant('langErrorWhileDeletingAddress'));
      throw error;
    });
  }


  checkValidation(value, type) {
    var pattern = new RegExp(/^[0-9()+\- ]+$/);
    var result = pattern.test(value);

    var zipPattern = new RegExp(/^[a-zA-Z0-9\x20]+$/);
    var zipResult = zipPattern.test(value) && /\d/.test(value);
    const isIncludeSpace = /^\s*$/.test(value); 


    if (type == 'Zip') {
      if (!zipResult || isIncludeSpace)
        this.isZipError = true;
      else
        this.isZipError = false;
    }

    if (type == 'telephone') {
      if (!result)
        this.isTechTelError = true;
      else
        this.isTechTelError = false;
    }

  }
}
