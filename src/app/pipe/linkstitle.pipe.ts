import { HttpClient } from '@angular/common/http';
import { OnDestroy, Pipe, PipeTransform } from '@angular/core';
import { Helpers } from '../core/helpers/customHelpers';


@Pipe({
  name: 'linksTitle'
})
export class LinksTitlePipe implements PipeTransform, OnDestroy {
  

  

  constructor(
    protected helpers: Helpers
  ) {
    
  }

  ngOnDestroy(): void {
    
  }

  transform(value: unknown, ...args: unknown[]): unknown {
    var self = this;
    setTimeout(() => {
      //self.helpers.transformLink($(".fr-view"));
      $(".fr-view").find('.itportal-fav-icon').parent().parent().remove();
    }, 0);

    return value;
  }

}
