import { Injectable } from '@angular/core';
import { Subject, Observable, BehaviorSubject } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class LockAdminMessageService {
  private lockAdminMessage: BehaviorSubject<string>;
  private lockAdminMessage$: Observable<string>;

  constructor(
    private authService: AuthService
  ) { 
    this.lockAdminMessage = new BehaviorSubject<string>('');
    this.lockAdminMessage$ = this.lockAdminMessage.asObservable();
  }

  public async setUpLockAdminMessage() {
    const user = await this.authService.checkPreviousLogin().toPromise();

    this.refresh(user);
  }

  public async refresh(user: any) {
    if (user.LockAdminMessage) {
      var lockAdminMessage = user.LockAdminMessage.replace('SITE IS IN MAINTENANCE MODE, ONLY ADMINS CAN LOGIN.', 'SITE IS IN MAINTENANCE MODE');
      this.lockAdminMessage.next(lockAdminMessage);
    } else {
      this.lockAdminMessage.next('');
    }
  }

  public getLockAdminMessage() {
    return this.lockAdminMessage$;
  }
}
