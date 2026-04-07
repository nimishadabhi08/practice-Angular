import { animate, style, transition, trigger } from '@angular/animations';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { OverlayRef } from './overlay-ref';

@Component({
  selector: 'app-image-fullscreen-viewer',
  templateUrl: './image-fullscreen-viewer.component.html',
  styleUrls: ['./image-fullscreen-viewer.component.scss'],
  animations: [
    trigger('openClose', [
      transition ('void => *', [
        animate ('1s',
          style ({ opacity: '1' }),
        ),
      ]),
      transition ('* => void', [
        animate ('1s',
          style ({ opacity: '1' }),
        ),
      ]),
    ]),
  ],
})
export class ImageFullscreenViewerComponent implements OnInit {
  @ViewChild('img', { static: true }) img: ElementRef;
  @ViewChild('currentImage', { static: true }) currentImage: ElementRef;

  currentTop = 0;
  currentLeft = 0;

  images: string[];

  constructor(
    private ref: OverlayRef,
  ) { }

  ngOnInit(): void {
    this.images = this.ref.data;
  }

  onClose(event) {
    if (event.target.className.includes('click-container')) {
      this.ref.close();
    }
  }

  onForceClose() {
    this.ref.close();
  }

  onPan(e) {
    this.img.nativeElement.scrollTo(this.currentLeft + (-1 * e.deltaX), this.currentTop + (-1 * e.deltaY));
  }

  onPanEnd(e) {
    this.currentLeft = this.img.nativeElement.scrollLeft;
    this.currentTop = this.img.nativeElement.scrollTop;
  }

  isImgBiggerThanViewport() {
    if (this.currentImage.nativeElement.width > window.innerWidth
      || this.currentImage.nativeElement.height > window.innerHeight) {
      return true;
    }
    else {
      return false;
    }
  }
}
