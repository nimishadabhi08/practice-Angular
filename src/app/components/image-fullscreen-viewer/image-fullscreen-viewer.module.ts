import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ImageFullscreenViewerService } from './image-fullscreen-viewer.service';
import { ImageFullscreenViewerComponent } from './image-fullscreen-viewer.component';
import { OverlayModule } from '@angular/cdk/overlay';

@NgModule({
    declarations: [
        ImageFullscreenViewerComponent,
    ],
    imports: [
        CommonModule,
        OverlayModule,
    ],
    providers: [
        ImageFullscreenViewerService,
    ]
})
export class ImageFullscreenViewerModule {
  static forRoot(): ModuleWithProviders<ImageFullscreenViewerModule> {
    return {
      ngModule: ImageFullscreenViewerModule,
      providers: [ImageFullscreenViewerService]
    };
  }

  static forChild(): ModuleWithProviders<ImageFullscreenViewerModule> {
    return {
      ngModule: ImageFullscreenViewerModule,
    }
  }
}
