import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'extension'
})

export class ExtensionPipe implements PipeTransform {
  transform(input: string): string {
    return `x${input}`;
  }
}