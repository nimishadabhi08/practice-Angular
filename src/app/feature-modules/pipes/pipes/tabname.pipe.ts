import { Pipe, PipeTransform } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

import { Helpers } from '../../../core/helpers/customHelpers';

@Pipe({
    name: 'tabName'
})

export class TabNamePipe implements PipeTransform {

  constructor(
    private translate: TranslateService) {
    
  }

  transform(name: string): string {
    if (name === 'Logs')
      return 'In/Out';

    if (name === 'Interaction')
      return 'Review';

    if (name === 'Credentials')
      return Helpers.renameObject(this.translate.instant('langCredentials'));

    return name;
  }
}
