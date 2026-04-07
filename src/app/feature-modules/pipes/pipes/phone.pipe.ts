import { Pipe, PipeTransform } from '@angular/core';
import { UserInfoStateService } from '../../../core/servies/state/user-info-state.service';
import parsePhoneNumber, { CountryCode } from 'libphonenumber-js/min';
import { KEYS } from '../../../services/keys';

@Pipe({
  name: 'phone'
})
export class PhonePipe implements PipeTransform {

  constructor(
    private _userInfoStateService: UserInfoStateService
  ) { }

  transform(phoneNumber: number | string) {
    if (!phoneNumber) {
      return phoneNumber;
    }

    const currentUserStr = localStorage.getItem(KEYS.CURRENT_USER); 
    const userData = JSON.parse(currentUserStr);
    //const userData = this._userInfoStateService.userData$.value;
    let formattedPhoneNumber: string | number;

    // FNF determines if need to format the phonenumber or not (Site Options)
    if (!userData.FNF) {
      return phoneNumber;
    }

    const countryCode = userData.PhoneCountryID ? userData.PhoneCountryID as CountryCode : 'US';
    const parsedPhoneNumber = parsePhoneNumber(phoneNumber.toString(), countryCode);
    formattedPhoneNumber = parsedPhoneNumber && parsedPhoneNumber.isValid() ? parsedPhoneNumber.number : phoneNumber;

    return formattedPhoneNumber;
  }

}
