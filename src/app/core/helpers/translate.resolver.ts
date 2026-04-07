import { TranslateService } from '@ngx-translate/core';
import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Observable } from 'rxjs';
import { LocalStoreManager } from '../../services/local-store-manager.service';
import { KEYS } from '../../services/keys';

@Injectable({
  providedIn: 'root'
})

export class TranslationLoaderResolver {

  constructor(private translate: TranslateService,
    private storageManager: LocalStoreManager) {
    var user = this.storageManager.getDataObject<any>(KEYS.CURRENT_USER);
    var language = "en";
    if (user && user.Language) {
      language = user.Language.toLowerCase();
    }
    translate.use(language)
  }

  resolve(route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<any> {
    return this.translate.get("langKey"); //
  }

}
