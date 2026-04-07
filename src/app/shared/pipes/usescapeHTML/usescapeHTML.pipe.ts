
import { Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Helpers } from '../../../core/helpers/customHelpers';

@Pipe({
  name: 'usescapeHTML',
})
export class usescapeHTMLPipe implements PipeTransform {
  options = [];
  newTranslateString: string = '';
  constructor(private translate: TranslateService) {
  }

  transform(value: string, ...args) {
    try {
      var translateValue = this.translate.instant(value)
      this.newTranslateString = translateValue;
      return Helpers.usescapeHTML(this.newTranslateString);
    }
    catch {
    }
    return value;
  }
}
