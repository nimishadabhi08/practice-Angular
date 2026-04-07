import { Component, OnInit, Renderer2, Inject, OnDestroy } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { LoaderService } from '../components/loader/loader.service';
import { SharedService } from '../shared/shared.service';
import { SupportService } from './support.service';

import { SafeHtml } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { Subscription, timer} from 'rxjs';
import { isEmpty } from 'lodash';


@Component({
  selector: 'app-support',
  templateUrl: './support.component.html',
  styleUrls: ['./support.component.scss']
})
export class SupportComponent implements OnInit, OnDestroy {
  hideHelp: boolean = true;
  supportPageData: any;
  searchKey: any = '';
  KBSearchResult = [];
  contactCardShow: boolean = false;
  supportTicketNote: SafeHtml;
  helpCenterNote: SafeHtml;
  url = 'assets/script/salesiq.js';
  debounce: any = null;
  chatScriptNode: any;
  actionsByElement = new Map<HTMLElement, Subscription>();
  noRecordsFound: boolean = false;
  constructor(private toastr: ToastrService, private loader: LoaderService,
    public sharedService: SharedService,
    private translate: TranslateService,
    public supportService: SupportService) {
  }

  ngOnDestroy(): void {
    this.removeScript();
  }

  ngOnInit() {
    this.supportPageSettings();
  }
  
  hideUnhide(e) {
    this.loader.show();
    if (this.hideHelp) {
      this.sharedService.unHideHelp()
        .subscribe(response => {
          if (response) {
            if (response.HideHelp) {
              this.toastr.success(this.translate.instant('langHelpIconNoVisible'))
              localStorage.setItem('hideHelp', 'true');
            } else {
              this.toastr.success(this.translate.instant('langHelpIconVisible'))
              localStorage.removeItem('hideHelp');
            }
            this.loader.hide();
          }
        });
    }
    else {
      this.sharedService.hideHelp()
        .subscribe(response => {
          if (response) {
            if (response.HideHelp) {
              this.toastr.success(this.translate.instant('langHelpIconNoVisible'))
              localStorage.setItem('hideHelp', 'true');
            } else {
              this.toastr.success(this.translate.instant('langHelpIconVisible'))
              localStorage.removeItem('hideHelp');
            }
            this.loader.hide();
          }
        });
    }
  }

  supportPageSettings() {
    this.loader.show();
    this.supportService.getSupportPageSettings().subscribe((res) => {
      if (res) {
        //res = {
        //  "Title": "How can we Help?",
        //  "Message": "Body",
        //  "MessageOfTheDay":
        //  {
        //    "Icon": "",
        //    "Subject": "Chat is closed for the near future",
        //    "Body": "Body BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody BodyBody Body"
        //  },
        //  "SupportTicket":
        //  {
        //    "Type": "input",
        //    "Title": "Let us know a bit more about your question and we will get you to the right place.",
        //    "Name": "SupportTicket",
        //    "Placeholder": "",
        //    "Display": true,
        //    "Text": "",
        //    "Note": "Want create a new Inquiry or check on a existing one. <a href='https://help.siportal.com' target='_blank'>Check your status.</a>"
        //  },
        //  "KBSearch":
        //  {
        //    "Type": "input",
        //    "Title": "Search for Help and Shortcuts",
        //    "Name": "KBSearch",
        //    "Placeholder": "",
        //    "Display": true,
        //    "Text": "",
        //    "Note": "What are you looking for?"
        //  },
        //  "HelpCenter":
        //  {
        //    "Type": "input",
        //    "Title": "Resources from our Help Center",
        //    "Name": "HelpCenter",
        //    "Placeholder": "",
        //    "Display": true,
        //    "Text": "",
        //    "Note": "Not seeing what you are looking for. <a href='https://help.siportal.com' target='_blank'>Visit our Help Center.</a>"
        //  },
        //  "ContactUs":
        //  {
        //    "Title": "Contact Us",
        //    "Message": "See options to get in touch.",
        //    "Chat":
        //    {
        //      "Icon": "",
        //      "Title": "Chat with us", "Meessage": "",
        //      "From": "04:00",
        //      "To": "17:00",
        //      "URL": "https://itportal.com"
        //    },
        //    "Email":
        //    {
        //      "Icon": "",
        //      "Title": "Email Us",
        //      "Meessage": "We respond in a few business days.",
        //      "From": "00:00",
        //      "To": "00:00",
        //      "URL": "support@itportal.com"
        //    }
        //  }, "InteractiveHelp":
        //  {
        //    "Type": "checkbox",
        //    "Title": "Interactive Help",
        //    "Name": "InteractiveHelp",
        //    "Value": "true",
        //    "Text": "Enable/Disable Help icons throughout the portal",
        //    "Note": "",
        //    "Display": true
        //  }
        //};

        this.supportPageData = res;

        this.loadScript();

        if (this.supportPageData.SupportTicket.Note) {
          if (this.supportPageData.SupportTicket.Note.includes('<a')) 
            this.supportTicketNote = this.supportPageData.SupportTicket.Note.replace("<a", "<a style='color: #009DA0 !important;text-decoration: underline !important;font-size: 12px !important; font-weight: 700 !important;'")
        }
        
        if (this.supportPageData.HelpCenter.Note) {
          if (this.supportPageData.HelpCenter.Note.includes('<a')) 
            this.helpCenterNote = this.supportPageData.HelpCenter.Note.replace("<a", "<a style='color: #009DA0 !important;text-decoration: underline !important;font-size: 12px !important; font-weight: 700 !important;'")
        }


        if (this.supportPageData.MessageOfTheDay.Body) {
          if (this.supportPageData.MessageOfTheDay.Body.includes('<a')) 
            this.supportPageData.MessageOfTheDay.Body = this.supportPageData.MessageOfTheDay.Body.replace("<a", "<a target='_blank' style='color: #009DA0 !important;text-transform: uppercase !important; ' ")
        }

        this.loader.hide();
      }

      this.hideHelp = (res.InteractiveHelp.Value == "false" || res.InteractiveHelp.Value == false) ? true : false;
    });
  }

  loadScript() {
    console.log('preparing to load...')
    this.chatScriptNode = document.createElement('script');
    this.chatScriptNode.src = this.url;
    this.chatScriptNode.type = 'text/javascript';
    this.chatScriptNode.async = true;
    this.chatScriptNode.charset = 'utf-8';
    document.getElementsByTagName('head')[0].appendChild(this.chatScriptNode);
  }

  removeScript() {
  }


  delayAction(element: HTMLElement, cb: Function, args: any) {
    let action = this.actionsByElement.get(element);
    if (action) {
      action.unsubscribe();
    }

    action = timer(500).subscribe(() => cb.apply(this, args));
    this.actionsByElement.set(element, action);
  }

  searchKB() {
    if (this.searchKey) {
      this.loader.show();
      this.KBSearchResult = [];
      this.supportService.kbSearch(this.searchKey).subscribe((res) => {
        if (res && !isEmpty(res)) {
          this.KBSearchResult = res;
          this.loader.hide();
          this.noRecordsFound = false;
        }
        else {
          this.loader.hide();
          this.noRecordsFound = true;
        }
      }, (error) => {
          this.loader.hide();
          this.noRecordsFound = true;
          this.toastr.error(this.translate.instant('langErrorKBSearch'));
      });
    }
    else
      this.KBSearchResult = [];
  }

  getKBURL(item) {
    return "https://kb.itportal.com/v4/app/kbs/" + item.clientId + "/" + item.id;
  }
}
