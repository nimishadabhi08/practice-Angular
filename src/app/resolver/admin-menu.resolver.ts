import { Injectable } from '@angular/core';
import {
  ActivatedRouteSnapshot,
  RouterStateSnapshot
} from '@angular/router';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { SidebarService } from '../layout/sidebar/sidebar.service';

@Injectable({ providedIn: 'root' })
export class AdminMenuResolver {

  constructor(private sidebar: SidebarService) {}

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> {
    return this.sidebar.getAddObjectExternalLinksAdminMenuList().pipe(
      map((res) => res || []),
      catchError((err) => throwError(err))
    );
  }
}
