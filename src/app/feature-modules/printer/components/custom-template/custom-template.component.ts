import { Component, Input, OnInit } from '@angular/core';
import { CustomTemplateSection } from '../../../../shared/models/custom-template.model';
import md from 'markdown-it';

declare let moment: any;

@Component({
  selector: 'printer-custom-template',
  templateUrl: './custom-template.component.html',
  styleUrls: ['./custom-template.component.scss']
})
export class CustomTemplateComponent implements OnInit {
  public moment = moment;
  @Input() dateFormatForMoment: string;
  @Input() sections: CustomTemplateSection[];

  constructor() { }

  ngOnInit() {
    console.log(this.sections);
  }

  getfieldControl(field, type) {
    if (type == 'Text')
    var control: string = '<input type="text" id="' + field.FieldName + '" name="' + field.FieldName + '" value="' + field.FieldValue + '">';
    return control;
  }

  getKeyName(field: any) {
    let name = 'Key';

    try {
      if (field.Option && field.Option != '') {
        const option = JSON.parse(field.Option);
        if (option.Key)
          name = option.Key;
      }
    }
    catch (err) {
    }

    return name;
  }

  getValueName(field: any) {
    let name = 'Value';

    try {
      if (field.Option && field.Option != '') {
        const option = JSON.parse(field.Option);
        if (option.Value)
          name = option.Value;
      }
    }
    catch (err) {

    }

    return name;
  }

  getTimeRange(value) {
    return value.replace('<ac>', ' to ');

  }

  getWeekDayValue(value) {
    var weekDay = '';
    var splitWeekDayArray = value.toString().split(',');
    if (splitWeekDayArray) {
      splitWeekDayArray.forEach((dayId,index) => {
        if (dayId == '0')
          weekDay = weekDay + 'Sunday';
        else if (dayId == '1')
          weekDay = weekDay + 'Monday';
        else if (dayId == '2')
          weekDay = weekDay + 'Tuesday';
        else if (dayId == '3')
          weekDay = weekDay + 'Wednesday';
        else if (dayId == '4')
          weekDay = weekDay + 'Thursday' ;
        else if (dayId == '5')
          weekDay = weekDay + 'Friday';
        else if (dayId == '6')
          weekDay = weekDay + 'Saturday';

        if (splitWeekDayArray.length - 1 != index) {
          weekDay = weekDay + ',';
        }
      }
      );
      return weekDay;
    }
  }
  showHideSectionsForPullDown(sectionData:any) {
    const fields = [];
    const fieldsBool = [];
    let toHide = [];
    let oldSchema = false;

    if (!sectionData) {
      return;
    }
    // Obtain the Fields
    for (const section of sectionData) {
      //if (section.Visible == null)
      //  section.Visible = true;
      for (const field of section.Fields) {
        if (field.FieldType === 'option') {
          if (field.FieldValue == null) {
            field.FieldValue = "";
          }

          fields.push(field);
        }
        if (field.FieldType === 'bool') {
          fieldsBool.push(field);
        }
      }
    }

    // The logic that will use here is to hide only the sections that are present in the contrary section.
    // It means, if true, hide the different sections on the NoSections property and viceversa.
    for (const field of fields) {
      try {
        var workflowSections = null;
        if (field.PullDownSections)
          workflowSections = JSON.parse(field.PullDownSections);
        // Obtain the difference of arrays. Here we will have only the sections to hide.
        if (workflowSections) {
          if (field.FieldValue) {
            if (workflowSections.hasOwnProperty(escape(field.FieldValue))) {
              toHide.push(...workflowSections[escape(field.FieldValue)].filter(x => {
                if (typeof x === 'object') {
                  const { id } = x;
                  return !workflowSections[escape(field.FieldValue)].includes(ns => ns.id === id);
                }
                else {
                  oldSchema = true;
                  return !workflowSections[escape(field.FieldValue)].includes(x);
                }
              }));
            }
          }
        }
      }
      catch (err) {
        console.error(err);
      }
    }

    for (const field of fieldsBool) {
      try {
        var yesNoSections = null;
        if (field.YesNoSections)
          yesNoSections = JSON.parse(field.YesNoSections);

        if (yesNoSections) {
          yesNoSections.YesSections.forEach((yesSection) => {
            var existingNoSection = yesNoSections.NoSections.filter(noSection => noSection.id === yesSection.id);
            if (existingNoSection.length == 0) {
              yesNoSections.NoSections.push({
                id: yesSection.id,
                hide: "1"
              })
            }
          });

          yesNoSections.NoSections.forEach((noSection) => {
            var existingYesSection = yesNoSections.YesSections.filter(yesSection => yesSection.id === noSection.id);
            if (existingYesSection.length == 0) {
              yesNoSections.YesSections.push({
                id: noSection.id,
                hide: "1"
              })
            }
          });
        }

        // Obtain the difference of arrays. Here we will have only the sections to hide.
        if (yesNoSections && yesNoSections.YesSections && yesNoSections.NoSections) {
          if (field.FieldValue === true) {
            toHide.push(...yesNoSections.YesSections.filter(x => {
              if (typeof x === 'object') {
                const { id } = x;
                return !yesNoSections.NoSections.includes(ys => ys.id === id);
              }
              else {
                oldSchema = true;
                return !yesNoSections.NoSections.includes(x);
              }
            }));
          }
          else {

            toHide.push(...yesNoSections.NoSections.filter(x => {
              if (typeof x === 'object') {
                const { id } = x;
                return !yesNoSections.YesSections.includes(ns => ns.id === id);
              }
              else {
                oldSchema = true;
                return !yesNoSections.YesSections.includes(x);
              }
            }));
          }
        }
      }
      catch (err) {
        console.error(err);
      }
    }

    var toHideOldSchema = [];
    var toHideNewSchema = [];

    for (const h of toHide) {
      if (typeof h === 'object' && h !== null) {
        toHideNewSchema.push(h);
      }
      else
        toHideOldSchema.push(h);
    }

    // Apply the Visible property to the templateSections.
    for (const s of sectionData) {
      if (toHideOldSchema.length > 0) {
        if (toHideOldSchema.includes(s.SectionID.toString())) {
          s.Visible = false;
        }
      }
      if (toHideNewSchema.length > 0) {
        for (const h of toHideNewSchema) {
          if (h.hide == "0" && h.id == s.SectionID.toString()) {
            s.Visible = false;
          }
        }
      }
    }

    return sectionData;
  }
}
