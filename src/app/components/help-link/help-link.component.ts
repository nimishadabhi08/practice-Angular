import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-help-link',
  templateUrl: './help-link.component.html',
  styleUrls: ['./help-link.component.scss'],
})
export class HelpLinkComponent implements OnInit {
  @Input() href: string = '';
  @Input() target: string = '_blank';
  @Input() classes: string = '';
  @Input() tooltipContent: string = '';
  @Input() icon: string = 'fa-question';
  @Input() id: string = '';
  @Input() tooltipContentPosition: 'right' | 'top' | 'left' | 'bottom' | 'auto' = 'auto';
  @Input() container: string = 'main';

  hide: boolean = false;
  subscription: Subscription;

  constructor(private cdref: ChangeDetectorRef) {
  }

  ngOnInit() {
  }

  // Hackish way to show/hide help by checking on this Angular life hook.
  // This is not desired, but subscriptions didn't propagated to all component instances.
  ngAfterViewChecked() {
    this.hide = localStorage.getItem('hideHelp') ? true : false;
    this.cdref.detectChanges();
  }
}
