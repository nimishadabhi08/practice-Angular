import { AnimationStyleMetadata } from '@angular/animations';
import { OnDestroy, Pipe, PipeTransform, Renderer2 } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Utilities } from '../services/utilities';

declare let hljs: any;

/**
 * This pipe is intended to be used with documents or any inserted HTML code to display
 * a Copy 
 */
@Pipe({
  name: 'codeCopy'
})
export class CodeCopyPipe implements PipeTransform, OnDestroy {
  // Event listeners
  private mouseEnterListener: EventListenerOrEventListenerObject;
  private mouseLeaveListener: EventListenerOrEventListenerObject;
  private copyButtonClickListener: Function;

  private currentTarget: any;
  private copyElement: any;

  constructor(
    private renderer: Renderer2,
    private translate: TranslateService,
    private utilities: Utilities,
    private toastr: ToastrService,
  ) {
    // Callback for the copy button click.
    // This will try to find any code tags and copy the text inside.
    this.copyButtonClickListener = (e) => {
      try {
        const parent = this.renderer.parentNode(e.target);
        const children = [].slice.call(parent.children);
        if (children.length<2) {
          const code = parent.childNodes[0].data;
          this.utilities.copyToClipboard(code);

        } else {
          const code = children.find(c => c.localName === 'code');
          this.utilities.copyToClipboard(code.innerText);
        }

        this.toastr.success(this.translate.instant('langCopyCode'));
      }
      catch (err) {
        console.error(err);
      }
    }

    // Build span element for code copy functionality.
    // See portal.style.scss for styling.
    const span = this.renderer.createElement('span');
    span.classList = 'copy-code-button';
    span.onclick = this.copyButtonClickListener;
    const text = this.renderer.createText(this.translate.instant('langCopy'));
    this.renderer.appendChild(span, text);
    this.copyElement = span;

    this.mouseEnterListener = (e) => {
      this.currentTarget = e.target;
      this.renderer.appendChild(this.currentTarget, this.copyElement);
    };

    this.mouseLeaveListener = (e) => {
      this.renderer.removeChild(this.currentTarget, this.copyElement);
      this.currentTarget = null;
    };
  }

  /**
   * Clear all event listener to avoid memory leaks.
   */
  ngOnDestroy(): void {
    const preElements = document.querySelectorAll('pre');
    preElements.forEach(element => {
      element.removeEventListener('mouseenter', this.mouseEnterListener);
      element.removeEventListener('mouseleave', this.mouseLeaveListener);
    });
  }

  /**
   * This transform method will attach to mouseenter and mouseleave events for every pre tag
   * for code copy functionality.
   * 
   * @param value is the value to transform
   * @param args is the arguments (in this case is not used)
   * @returns the same element, but with events attached to the pre nodes.
   */
  transform(value: any, ...args: unknown[]): any {
    setTimeout(() => {
      const preElements = document.querySelectorAll('pre');
      preElements.forEach(element => {
        element.addEventListener('mouseenter', this.mouseEnterListener);
        element.addEventListener('mouseleave', this.mouseLeaveListener);
      });
    }, 0);

    setTimeout(() => {
      hljs.highlightAll();
    }, 100);

    return value;
  }

}
