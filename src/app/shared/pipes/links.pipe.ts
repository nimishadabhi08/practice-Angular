import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'links'
})
/**
 * Transforms links to open in new tab
 */
export class LinksPipe implements PipeTransform {

  transform(value: string, ...args: string[]): string {
    if (value && args && args.length > 0 && args.find(a => a === 'newTab')) {
      value = value.replace("%3A//", "://");
       //value.replace(/<a target="_blank"/g, '<a target="_blank" rel="noopener noreferrer"');

      return  value.replace(/<a([^>]*)>/g, (match, p1) => {
        if (!p1.includes('target="_self"') && !p1.includes('target="_blank"')) {
          return `<a${p1} target="_self" rel="noopener noreferrer">`;
        }
        else if (p1.includes('target="_self"')) {
          return `<a${p1} target="_self" rel="noopener noreferrer">`;
        }
        else if (p1.includes('target="_blank"')) {
          return `<a${p1} target="_blank" rel="noopener noreferrer">`;
        }
      });
    }
    else {
      return value;
    }
  }
}
