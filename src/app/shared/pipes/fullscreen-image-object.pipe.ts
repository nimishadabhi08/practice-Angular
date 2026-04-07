import { OnDestroy, Pipe, PipeTransform } from '@angular/core';
import { ImageFullscreenViewerService } from '../../components/image-fullscreen-viewer/image-fullscreen-viewer.service';

@Pipe({
  name: 'fullscreenObjectImages'
})
export class FullscreenObjectImagesPipe implements PipeTransform, OnDestroy {
  clickEventListener: EventListenerOrEventListenerObject;

  constructor(
    private imageViewerService: ImageFullscreenViewerService,
  ) {
    this.clickEventListener = (e: any) => {
      if (e.target && e.target.src) {
        this.imageViewerService.show([e.target.src]);
      }
    };
  }

  ngOnDestroy(): void {
    const elements = document.querySelectorAll('.object-image');
    elements.forEach(element => {
      element.removeEventListener('click', this.clickEventListener);
    });
  }

  transform(value: unknown, ...args: unknown[]): unknown {
    setTimeout(() => {
      const elements = document.querySelectorAll('.object-image');
      elements.forEach(element => {
        element.className += ' cursor-pointer';
        element.addEventListener('click', this.clickEventListener);
      });
    }, 0);

    return value;
  }

}
