import { OnDestroy, Pipe, PipeTransform } from '@angular/core';
import { ImageFullscreenViewerService } from '../../components/image-fullscreen-viewer/image-fullscreen-viewer.service';

@Pipe({
  name: 'fullscreenImages'
})
export class FullscreenImagesPipe implements PipeTransform, OnDestroy {
  clickEventListener: EventListenerOrEventListenerObject;

  constructor(
    private imageViewerService: ImageFullscreenViewerService,
  ) {
    this.clickEventListener = (e: any) => {
      if (e.target && e.target.src) {

        if (e.target.className.includes('sidebarBgImage'))
          return;

        if (!e.target.className.includes('fr-draggable'))
           this.imageViewerService.show([e.target.src]);
      }
    };
  }

  ngOnDestroy(): void {
    const elements = document.querySelectorAll('img');
    elements.forEach(element => {
      if (!element.classList.contains("object-image"))
        element.removeEventListener('click', this.clickEventListener);
    });
  }

  transform(value: unknown, ...args: unknown[]): unknown {
    setTimeout(() => {
      const elements = document.querySelectorAll('img');
      elements.forEach(element => {
        if (!element.classList.contains("object-image")) {
          element.className += ' cursor-pointer';
          element.addEventListener('click', this.clickEventListener);
        }
      });
    }, 0);

    return value;
  }

}
