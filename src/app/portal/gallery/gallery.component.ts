import { Component, OnInit, Input, Renderer2 } from '@angular/core';
import { AppConfig } from './../../app.config';
import { Lightbox, LightboxEvent, LIGHTBOX_EVENT } from 'ngx-lightbox';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-gallery',
  templateUrl: './gallery.component.html',
  styleUrls: ['./gallery.component.scss']
})
export class GalleryComponent implements OnInit {
  @Input() gallery;
  private readonly baseURL = this._config.config.rootURL;
  private _subscription: Subscription;
  public album = [];

  constructor(private _config: AppConfig, private _lightbox: Lightbox, private _lightboxEvent: LightboxEvent, private renderer: Renderer2) { }

  ngOnInit() {
    let images = [];
    this.gallery.map(item => {
      const img = {
          src: item.image+'&Display=1',
          caption: '',
          thumb: item.thumbNail + '&Display=1'
      };

      images.push(img);
    });
    this.album = images;
  }

  openLightbox(album, index: number): void {
    // open lightbox
    this._lightbox.open(album, index);
    this._subscription = this._lightboxEvent.lightboxEvent$
      .subscribe(event => this._onReceivedEvent(event));

    setTimeout(() => {
      const closeContainerEl = document.getElementsByClassName('lb-closeContainer')[0];
      if(closeContainerEl) {
        const rotateRightEl = this.newButton(['lightbox-rotate-button', 'rotate-right', 'fa', 'fa-undo'], this.rotateRight);
        const rotateLeftEl = this.newButton(['lightbox-rotate-button', 'rotate-left', 'fa', 'fa-undo'], this.rotateLeft);
        const rotateDefault = this.newButton(['lightbox-rotate-button', 'rotate-default', 'fa', 'fa-image'], this.rotateDefault);
        this.renderer.setAttribute(rotateDefault, 'hidden', '');
  
        this.renderer.appendChild(closeContainerEl, rotateRightEl);
        this.renderer.appendChild(closeContainerEl, rotateDefault);
        this.renderer.appendChild(closeContainerEl, rotateLeftEl);
      }
    }, 100)
    
  }
 
  closeLightbox(): void {
    // close lightbox programmatically
    this._lightbox.close();
  }

  private newButton(classes: string[], eventListener){
    const button = this.renderer.createElement('a');

    classes.map((res) => {
      this.renderer.addClass(button, res);
    })

    button.addEventListener('click', eventListener.bind(this));
    return button;
  }

  private rotateLeft() {
    this.rotate('left');
  }

  private rotateRight() {
    this.rotate('right');
  }

  private rotateDefault() {
    this.rotate('default');
  }

  private rotate(position: 'left'|'right'|'default') {
    const imageEl = document.getElementsByClassName('lb-image')[0];
    if(imageEl) {
      let src = imageEl.getAttribute('src');
      src = src.replace('&Rotate=left', '');
      src = src.replace('&Rotate=right', '');

      if(position === 'left') {
        src += '&Rotate=left';
      } else if (position === 'right') {
        src += '&Rotate=right';
      }

      this.renderer.setAttribute(imageEl, 'src', src);
      const button: HTMLElement = event.target as HTMLElement;
      this.revealSiblingButtons(button);
      this.disableButton(button);
    }
  }

  private disableButton(button: HTMLElement) {
    this.renderer.setAttribute(button, 'hidden', '');
  }

  private revealSiblingButtons(button: HTMLElement) {
    const buttons = button.parentElement.children;
    for(let item of Array.from(buttons)) {
      this.renderer.removeAttribute(item, 'hidden');
    }
  }

  private resetButtons() {
    const buttons = document.getElementsByClassName('lightbox-rotate-button');
    for(let item of Array.from(buttons)) {
      item.removeAttribute('hidden');
    }

    const defaultRotate = document.getElementsByClassName('rotate-default')[0];
    this.renderer.setAttribute(defaultRotate, 'hidden',  '');
  }

  private _onReceivedEvent(event: any): void {
    if (event.id === LIGHTBOX_EVENT.CLOSE) {
      this._subscription.unsubscribe();
    }

    if (event.id === LIGHTBOX_EVENT.CHANGE_PAGE) {
      this.resetButtons();
    }
  }
}
