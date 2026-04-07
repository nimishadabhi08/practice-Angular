import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule, Optional, SkipSelf } from '@angular/core';

import { LoaderComponent } from './loader.component';
import { LoaderService } from './loader.service';

@NgModule({
    imports: [CommonModule],
    exports: [LoaderComponent],
    declarations: [LoaderComponent],
    providers: [LoaderService],
})
export class LoaderModule {
    static forRoot(): ModuleWithProviders<LoaderModule> {
        return {
            ngModule: LoaderModule,
            providers: [LoaderService]
        };
    }

    static forChild(): ModuleWithProviders<LoaderModule> {
        return {
            ngModule: LoaderModule,
        }
    }
}
