import { Overlay, OverlayConfig } from '@angular/cdk/overlay';
import { ComponentPortal, PortalInjector } from '@angular/cdk/portal';
import { Injectable, Injector } from '@angular/core';
import { ImageFullscreenViewerComponent } from './image-fullscreen-viewer.component';
import { OverlayRef } from './overlay-ref';

@Injectable({
  providedIn: 'root'
})
export class ImageFullscreenViewerService {

  constructor(private overlay: Overlay, private injector: Injector) { }

  show<R = any, T = any>(images: string[]) {
    const configs = new OverlayConfig({
      hasBackdrop: true,
      panelClass: ['overlay-pane'],
      backdropClass: 'modal-background'
    });

    const overlayRef = this.overlay.create(configs);

    const myOverlayRef = new OverlayRef<R, T>(overlayRef, ImageFullscreenViewerComponent, images as any);

    const injector = this.createInjector(myOverlayRef, this.injector);
    overlayRef.attach(new ComponentPortal(ImageFullscreenViewerComponent, null, injector));

    return myOverlayRef;
  }

  createInjector(ref: OverlayRef, inj: Injector) {
    const injectorTokens = new WeakMap([[OverlayRef, ref]]);
    return new PortalInjector(inj, injectorTokens);
  }
}
