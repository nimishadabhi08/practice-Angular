
import { Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Helpers } from '../../../core/helpers/customHelpers';
import { GlobalConstants } from '../../../core/helpers/global-constants';

@Pipe({
  name: '_translate',
})
export class TranslationPipe implements PipeTransform {
  options = [];
  newTranslateString: string = '';
  constructor(private translate: TranslateService) {
    if (localStorage.getItem('ObjectTypeConfiguration'))
      this.options = JSON.parse(localStorage.getItem('ObjectTypeConfiguration'));
  }

  transform(value: string, ...args) {
    var translateValue = this.translate.instant(value)
    this.newTranslateString = translateValue;
    return Helpers.renameObject(this.newTranslateString, this.options);
  }
}
