import { TemplateRef, Type } from "@angular/core";
import { OverlayRef as _OverlayRef } from '@angular/cdk/overlay';
import { Subject } from "rxjs";

export interface OverlayCloseEvent<R> {
    type: 'backdropClick' | 'close';
    data: R;
}

// R = Response Data Type, T = Data passed to Modal Type
export class OverlayRef<R = any, T = any> {
    afterClosed$ = new Subject<OverlayCloseEvent<R>>();

    constructor(
        public overlay: _OverlayRef,
        public content: string | TemplateRef<any> | Type<any>,
        public data: T // pass data to modal i.e. FormData
    ) {
        overlay.backdropClick().subscribe(() => this._close('backdropClick', null));
    }

    close(data?: R) {
        this._close('close', data);
    }

    private _close(type: 'backdropClick' | 'close', data: R) {
        this.overlay.dispose();
        this.afterClosed$.next({
            type,
            data
        });

        this.afterClosed$.complete();
    }
}