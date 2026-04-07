import {
    AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, EventEmitter, Input, OnChanges, OnDestroy,
    Output, SimpleChanges, ViewChild, ViewEncapsulation, Renderer2, OnInit
} from '@angular/core';
import { SelectOptionData, SelectOptions } from './ng-select.models';

@Component({
    selector: 'ng-select',
    template: `
        <select #selector>
            <ng-content select="option, optgroup">
            </ng-content>
        </select>`,
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SelectComponent implements AfterViewInit, OnChanges, OnDestroy, OnInit {
    @ViewChild('selector', { static: true }) selector: ElementRef;

    // data for select2 drop down
    @Input() data: Array<SelectOptionData>;

    // value for select2
    @Input() value: string | string[];

    // enable / disable default style for select2
    @Input() cssImport: boolean = false;

    // width of select2 input
    @Input() width: string;

    // enable / disable select2
    @Input() disabled: boolean = false;

    // all additional options
    @Input() options: SelectOptions;

    // emitter when value is changed
    @Output() valueChanged = new EventEmitter<any>();

    private element: any = undefined;
    private check: boolean = false;

    constructor(private renderer: Renderer2) { }

    ngOnInit() {
        if(this.cssImport) {
            const head = document.getElementsByTagName('head')[0];
            const link: any = head.children[head.children.length-1];

            if(!link.version) {
                const newLink = this.renderer.createElement(head.innerHTML, 'style');
                this.renderer.setProperty(newLink, 'type', 'text/css');
                this.renderer.setProperty(newLink, 'version', 'select2');
                this.renderer.setProperty(newLink, 'innerHTML', this.style);
            }

        }
    }

    async ngOnChanges(changes: SimpleChanges) {
        if(!this.element) {
            return;
        }

        if(changes['data'] && JSON.stringify(changes['data'].previousValue) !== JSON.stringify(changes['data'].currentValue)) {
            await this.initPlugin();

            const newValue: string = this.element.val() as string;
            this.valueChanged.emit({
                value: newValue,
                data: this.element.select2('data')
            });
        }

        if(changes['value'] && changes['value'].previousValue !== changes['value'].currentValue) {
            const newValue: string = changes['value'].currentValue;

            this.setElementValue(newValue);

            this.valueChanged.emit({
                value: newValue,
                data: this.element.select2('data')
            });
        }

        if(changes['disabled'] && changes['disabled'].previousValue !== changes['disabled'].currentValue) {
            this.renderer.setProperty(this.selector.nativeElement, 'disabled', this.disabled);
        }
    }

    async ngAfterViewInit() {
        this.element = jQuery(this.selector.nativeElement);
        await this.initPlugin();

        if (typeof this.value !== 'undefined') {
            this.setElementValue(this.value);
        }

        this.element.on('select2:select select2:unselect', () => {
            this.valueChanged.emit({
                value: this.element.val(),
                data: this.element.select2('data')
            });
        });
    }

    ngOnDestroy() {
        if (this.element && this.element.off) {
            this.element.off("select2:select");
        }
    }

    private async initPlugin() {
        if(!this.element.select2) {
            if(!this.check) {
                this.check = true;
                console.log("Please add Select2 library (js file) to the project. You can download it from https://github.com/select2/select2/tree/master/dist/js.");
            }

            return;
        }

        // If select2 already initialized remove him and remove all tags inside
        if (this.element.hasClass('select2-hidden-accessible') == true) {
            this.element.select2('destroy');
            this.renderer.setProperty(this.selector.nativeElement, 'innerHTML', '');
        }

        let options: SelectOptions = {
            data: this.data,
            width: (this.width) ? this.width : 'resolve'
        };

        Object.assign(options, this.options);

        if(options.matcher) {
            let oldMatcher: any = await this.requireOldMatcher();
            options.matcher = oldMatcher(options.matcher);
            this.element.select2(options);

            if (typeof this.value !== 'undefined') {
                this.setElementValue(this.value);
            }
        } else {
            this.element.select2(options);
        }

        if(this.disabled) {
            this.renderer.setProperty(this.selector.nativeElement, 'disabled', this.disabled);
        }
    }

    private async requireOldMatcher() : Promise<any> {
        // return new Promise<any[]>(resolve => {
        //     jQuery.fn.select2.amd.require(['select2/compat/matcher'], (oldMatcher: any) => {
        //         resolve(oldMatcher);
        //     });
        // });
    }

    private setElementValue (newValue: string | string[]) {
        if(Array.isArray(newValue)) {
            for (let option of this.selector.nativeElement.options) {
                if (newValue.indexOf(option.value) > -1) {
                    this.renderer.setProperty(option, 'selected', 'true');
                }
           }
        } else {
            this.renderer.setProperty(this.selector.nativeElement, 'value', newValue);
        }

        this.element.trigger('change.select2');
    }

    private style: string = `CSS`;
}