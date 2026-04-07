import { Component, OnInit, ViewEncapsulation, Input, Output, EventEmitter, ViewChild, HostBinding, AfterViewChecked } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SharedService } from '../shared.service';
import { GlobalConstants } from '../../core/helpers/global-constants';
import { ToastrService } from 'ngx-toastr';
import { jsPlumb, jsPlumbUtil } from 'jsplumb';
import { fromEvent, Observable, Subscription } from 'rxjs';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { Utilities } from '../../services/utilities';


declare var $: any;
declare var dagre: any;

@Component({
  selector: 'relationship-diagram',
  templateUrl: './relationship-diagram.component.html',
  styleUrls: ['../../portal/portal.style.scss'],
  encapsulation: ViewEncapsulation.None
})

export class RelationshipDiagramComponent implements OnInit {

  private paramsSub: Subscription;

  instance: any;

  itemType: string;
  itemId: string;
  title: "";

  loading: boolean = false;
  relationDiagram: any;
  zoomLevel: any = 0;
  connections: [];

  @HostBinding('style.z-index') zIndex = 3;

  @ViewChild('diagramModal', { static: true }) public diagramModal: ModalDirective;

  resizeObservable$: Observable<Event>
  resizeSubscription$: Subscription
  zoom: number = 100;

  deepLevel: number = 4;
  deepLevelOptions: any;

  isExpand: boolean = true;

  drag: boolean = false;

  connectorTypes = {
    input: "Input",
    output: "OutPut"
  }

  scrollLeftPos: any = null;

  constructor(public router: Router,
    private utilities: Utilities,
    private route: ActivatedRoute,
    private toastr: ToastrService,
    private sharedService: SharedService) {

    this.deepLevelOptions = [];
    for (var i = 1; i <= 17; i++) {
      this.deepLevelOptions.push(i);
    }
  }

  ngOnInit() {

  }

  //ngAfterViewChecked(): void {
  //  document.body.style.overflow = 'hidden';
  //}

  show(itemId, itemType, title) {
    this.title = title;
    this.itemId = itemId;
    this.itemType = itemType;
    this.resize();
    this.isExpand = true;
    this.relationDiagram = [];
    this.diagramModal.show();
    this.initInstance();
    this.getRelationshipsDiagram();
  }

  resize() {
    this.zoom = $("body").css("zoom") * 100;
    $(".diagramContainer").height(((window.innerHeight * 100) / this.zoom) - 100);
  }

  initInstance() {
    var self = this;

    jsPlumb.getInstance().ready(function () {

      var hoverEdgeColor = "red";

      self.instance = jsPlumb.getInstance({
        Connector: ["Straight", { stub: 10, gap: 10 }],
        // default drag options
        DragOptions: { cursor: 'pointer', zIndex: 2000 },
        // the overlays to decorate each connection with.  note that the label overlay uses a function to generate the label text; in this
        // case it returns the 'labelText' member that we set on each connection in the 'init' method below.
        ConnectionOverlays: [
          ["Arrow", { location: 1 }]
        ],
        Container: $("#diagram"),
        HoverPaintStyle: { stroke: hoverEdgeColor }
      });

      var selectConnectorType = {
        connector: "StateMachine",
        paintStyle: { strokeStyle: "red", lineWidth: 2 }
      };

      self.instance.registerConnectionType("basic", selectConnectorType);
    });
  }

  renderDiagram() {
    var self = this;
    self.renderBoxes(self.relationDiagram);

    self.autoLayout();
    self.instance.draggable(
      jsPlumb.getInstance().getSelector(".window"),
      {
        grid: [10, 10],
        drag: function (e: any, ui: any) {
          self.drag = true;
          self.handle_on_drag(ui, $(this));
        },
        stop: function (event: any, ui: any) {
          setTimeout(function () {
            self.drag = false;
          }, 500)
          self.instance.repaintEverything();
        }
      });

    $('[data-toggle="tooltip"]').tooltip({
      html: true
    });

    self.enableDisableZoomButtons();
  }

  getRelationshipsDiagram(isExpand: boolean = false, extendItem: any = null) {
    this.loading = true;
    var self = this;
    this.sharedService.getObjectRelationShipDiagram(this.itemId,
      this.itemType, GlobalConstants.clientId, this.deepLevel).subscribe(response => {
        if (response) {
          this.loading = false;
          if (response.Error) {
            this.toastr.error(response.Error);
          }
          else {
            if (response && response[0].Relations.length > 0) {
                response[0].Relations.forEach((item) => {
                  if (item.icon && item.icon?.includes('.png')) {
                    item.icon = this.getIconIfPng(item.ItemType);
                  }
                });
            }

            if (isExpand) {
              this.scrollLeftPos = $("#diagram").scrollLeft();
              extendItem.Relations = response[0].Relations;
            }
            else {
              this.relationDiagram = response;
            }

            this.destroy();

            this.renderDiagram();

            if (this.isExpand)
              $("#diagram").scrollLeft(this.scrollLeftPos);
            else
              this.scrollLeftPos = 0;

            if (response[0].Relations.length == 0) {
              this.toastr.error("No relationships found.");
            }
          
          }
        }
      }, error => {
        console.log('error: ', error);
        this.loading = false;
      });
  }

  renderBoxes(relationJson: any, source: any = null) {
    let self = this;
    relationJson.forEach(function (item: any) {
      var boxId = item.ItemID + "_" + item.ItemType + "_" + Math.floor(Math.random() * (100 - 1) + 1);

      if ($("#" + boxId).length == 0) {

        var toolTipHTML = "";

        var siteName = item.SiteName;
        var type = item.Type;
        if (item.SubType)
          type = type + " - " + item.SubType;

        var detailHTML = "";

        if (item.Type != "Company")
          detailHTML = "<div class='col-12'><b>Company : </b>" + item.ClientName + "</div>";
        if (siteName)
          detailHTML += "<div class='pt-1 col-12'><b>Site : </b>" + siteName + "</div>";
        if (type)
          detailHTML += "<div class='pt-1 col-12'><b>Type : </b>" + type + "</div>";

        toolTipHTML = "<div class='col-12 p-0'>" + detailHTML + "<div class='pt-1 col-12'><b>Notes : </b>" + item.Notes + "</div></div>";

        // Read Configuration and render HTML
        $("#diagram").append("<div id='" + boxId + "' class='window'></div>");
        //$("#" + boxId).append("<div id='" + boxId + "_tooltip'></div>");

        var boxpanelcss_class = "";

        var icon = "";

        if (item.icon) {
          if (item.icon.indexOf("png") >= 0) {
            icon = '<img style="margin-top:-2px" src="' + item.icon + '">';
          }
          else
            icon = '<i style="margin-top:-2px" class="' + item.icon + ' object_type"></i>';
        }

        var boxTitle = "";
        boxTitle = self.getType(item);

        if (item.Name)
          boxTitle = boxTitle + " - " + item.Name;
        else
          boxTitle = boxTitle + " - " + self.title;

        var header = "";
        header = '<span class="d-inline-block">' + icon + '</span><span class="d-inline-block ml-1">' + boxTitle + '</span>'
        var boxHTML = '<div class="card ' + boxpanelcss_class + '">' +
          '<div class="card-header p-2 text-white text-bold ' + self.getObjectClass(item) + '">' + header + '</div>' +
          '</div>';

        //var header = "";
        //header = '<span class="d-inline-block">' + icon + '</span><span class="d-inline-block ml-1">' + boxTitle + '</span>'
        //var boxHTML = '<div class="card ' + boxpanelcss_class + '">' +
        //  '<div class="card-header p-2 text-white text-bold ' + self.getObjectClass(item) + '">' + header + '</div>' +
        //  '<div class="card-body p-2" style="padding-top:5px">' +
        //  '<div class="card-text text-left">' + detailHTML + '</div></div>';

        $("#" + boxId).append(boxHTML);

        $("#" + boxId).mouseover(function () {
          $("#" + boxId).tooltip(
            {
              html: true,
              title: toolTipHTML
            });

          $("#" + boxId).tooltip('show');
        });

        $("#" + boxId).mouseout(function () {
          $("#" + boxId).tooltip('dispose');
        });

        $(document).on("contextmenu", "#" + boxId, function (e) {
          var endpoint = self.getObjectLink(item);
          window.open(endpoint, '_blank');
          return false;
        });
        
        $("#" + boxId).unbind("click");
        $("#" + boxId).click(function () {
          if (self.drag == false) {
            self.itemId = item.ItemID;
            self.itemType = item.ItemType;

            //if (!self.isExpand)
            //  self.title = item.Name;

            self.getRelationshipsDiagram(self.isExpand, item);
          }
        })
      }

      if (source) {

        var endPointSource = self.addEndPoints(source, self.connectorTypes.output)
        var endPointTarget = self.addEndPoints(boxId, self.connectorTypes.input)

        //endPointTarget.setEnabled(false);
        //endPointSource.setEnabled(false);
        var conn = self.instance.connect({ source: endPointSource, target: endPointTarget });
      }

      if (item.Relations && item.Relations.length > 0) {
        self.renderBoxes(item.Relations, boxId);
      }
    });
  }

  autoLayout() {
    // construct dagre graph from JsPlumb graph
    var g = new dagre.graphlib.Graph();
    g.setGraph({});
    g.graph().rankDir = 'LR';
    g.setDefaultEdgeLabel(function () { return {}; });
    var nodes = $(".window");
    $('.window').each(
      function (this: any) {
        var n = $(this);
        if (n.attr('id') != "_root1") {
          g.setNode(n.attr('id'), {
            width: Math.round(Number(n.width())),
            height: Math.round(Number(n.height()))
          });
        }
      }
    );

    var edges = this.instance.getAllConnections();
    for (var i = 0; i < edges.length; i++) {
      var c = edges[i];
      g.setEdge(c.source.id, c.target.id);
    }

    // calculate the layout (i.e. node positions)
    dagre.layout(g);

    // Applying the calculated layout
    g.nodes().forEach(
      function (n: any) {
        var node = g.node(n);
        var top = Math.round(node.y - node.height / 2) + 'px';
        var left = Math.round(node.x - node.width / 2) + 'px';

        $('#' + n).css({ left: left, top: top });
      });

    $('.window').removeData("increase_margin_left_step");

    var increase_margin_left_step = 100;

    this.instance.getAllConnections().forEach(function (item: any) {

      if (item.sourceId && item.targetId) {

        var sourceID = item.sourceId;
        var targetID = item.targetId;

        if ($("#" + targetID).data("increase_margin_left_step") == undefined) {
          if ($("#" + sourceID).data("increase_margin_left_step") != undefined) {
            $("#" + targetID).css({
              left: parseInt($("#" + sourceID).data("increase_margin_left_step"))
                + parseInt($("#" + targetID).css("left").replace("px", "")) + increase_margin_left_step
            });

            $("#" + targetID).data("increase_margin_left_step",
              parseInt($("#" + sourceID).data("increase_margin_left_step")) + increase_margin_left_step);
          }
          else {
            $("#" + targetID).css({
              left: parseInt($("#" + targetID).css("left").replace("px", ""))
                + increase_margin_left_step
            });

            $("#" + targetID).data("increase_margin_left_step", increase_margin_left_step);
          }


        }
      }
    });

    this.instance.repaintEverything();
  }

  handle_on_drag(ui: any, elem: any) {
    if (ui.position.left < 13) {
      ui.position.left = 13;
      this.instance.repaintEverything();
    }

    if (ui.position.top < 0) {
      ui.position.top = 0;
      this.instance.repaintEverything();
    }

    elem.addClass("noclick")
  }

  zoomIn(steps: any = null) {

    var newZoomLevel = this.zoomLevel + (steps || 1);
    if (newZoomLevel <= 0) {
      this.zoomLevel = newZoomLevel;
      this.setZoomScale(this.zoomLevel * 0.10, this.instance);
      this.enableDisableZoomButtons();
    }
  }

  zoomOut(steps: any = null) {
    var newZoomLevel = this.zoomLevel - (steps || 1);
    if (newZoomLevel <= 0 && newZoomLevel >= -9) {

      this.zoomLevel = newZoomLevel;

      this.setZoomScale(this.zoomLevel * 0.10, this.instance);

      this.enableDisableZoomButtons();
    }
  }

  setZoomScale(zoom: any, instance: any, transformOrigin: any = null, el: any = null) {
    zoom = 1 + zoom;

    $("#diagram").css({
      zoom: zoom * 100 + "%"
    });

    this.zoom = zoom * 100;

    this.resize();

    instance.setZoom(zoom, true);
    instance.repaintEverything();

    $('[data-toggle="tooltip"]').tooltip({
      html: true
    });
  }

  enableDisableZoomButtons() {
    $("#btnZoomOut").removeClass("disabled").removeAttr("disabled");
    $("#btnZoomIn").removeClass("disabled").removeAttr("disabled");

    if (this.zoomLevel >= 0) {
      $("#btnZoomIn").addClass("disabled").attr("disabled", "disabled");
    }

    if (this.zoomLevel <= -9) {
      $("#btnZoomOut").addClass("disabled").attr("disabled", "disabled")
    }
  }

  addEndPoints(id, connectorType) {

    var endPoint = null;

    var self = this;

    try {
      var connectorHoverStyle = {
        lineWidth: 3,
        strokeStyle: "#C1C1C1",
        outlineWidth: 3
      };

      var connectorPaintStyle = {
        lineWidth: 3,
        strokeStyle: "#C1C1C1",
        outlineWidth: 3
      };

      var endpointHoverStyle = {
        fillStyle: "#C1C1C1",
        strokeStyle: "#C1C1C1"
      };

      var sourceEndpointLeft = {
        endpoint: ["Rectangle", { cssClass: "ow_source_connector left" }],
        enabled: false,
        isSource: true,
        connector: ["Flowchart", { stub: [40, 60], gap: 0, cornerRadius: 0, alwaysRespectStubs: true }],
        reattach: true,
        scope: "blue",

        isTarget: true

      };

      var sourceEndpointRight = {
        endpoint: ["Rectangle", { cssClass: "ow_source_connector right" }],
        enabled: false,
        isSource: true,
        connector: ["Flowchart", { stub: [40, 60], gap: 0, cornerRadius: 0, alwaysRespectStubs: true }],
        reattach: true,
        scope: "blue",

        isTarget: true

      };

      var sourceEndpointBottom = {
        endpoint: ["Rectangle", { cssClass: "ow_source_connector bottom" }],
        paintStyle: {
          strokeStyle: "Black",
          radius: 7,
          lineWidth: 3
        },
        isSource: true,
        connector: ["Flowchart", { stub: [40, 60], gap: 0, cornerRadius: 0, alwaysRespectStubs: true }],
        reattach: true,
        scope: "blue",
        connectorStyle: connectorPaintStyle,
        isTarget: true

      };

      var setConnectorIcon = function (parent, connectorType) {
        if (connectorType === self.connectorTypes.input) {
          if (parent.hasClass("right") || parent.hasClass("left")) {
            var style = parent.attr("style");
            var cssClass = parent.attr("class");
            var icon = '<i class="fa fa-arrow-right customEndPoint"></i>';
            parent.empty();
            parent.append(icon);
          }
          else {
            var style = parent.attr("style");
            var cssClass = parent.attr("class");
            var icon = '<i class="fa fa-arrow-up customEndPoint"></i>';
            parent.empty();
            parent.append(icon);

          }
        }
        else {
          if (parent.hasClass("right") || parent.hasClass("left")) {
            var style = parent.attr("style");
            var cssClass = parent.attr("class");
            var icon = '<i class="fa fa-check customEndPoint"></i>';
            parent.empty();
            parent.append(icon);
          }
          else {
            var style = parent.attr("style");
            var cssClass = parent.attr("class");
            var icon = '<i class="fa fa-times customEndPoint"></i>';
            parent.empty();
            parent.append(icon);

          }

        }

        setTimeout(function () {
          $(".jtk-connector").each(function () {
            $(this).find("path").eq(1).remove(); // Remove arrow from the connector line
          });
        }, 500);
      }

      var connectorType_freindly = "";
      var anchor = "";
      var anchor_side = null;

      var sidepos = function (order, total) {
        var header_offset = 0.175;
        switch (total) {
          case 1: return 0.5;
          default:
            return header_offset + (1.0 - header_offset) * (1.0 / (total + 1)) * (order + 1);
        }
      }

      switch (connectorType) {
        case this.connectorTypes.input:
          anchor_side = 'left';
          connectorType = self.connectorTypes.input;
          anchor = "Left";
          break;
        case this.connectorTypes.output:
          anchor_side = 'right';
          connectorType = self.connectorTypes.output;
          anchor = "Right"
          break;

        default:
          console.log('invalid connector type: ' + connectorType);
          break;

      }

      var anchor_string = Array.isArray(anchor) ? ('a' + anchor[0] + anchor[1] + anchor[2] + anchor[3] + '') : anchor;
      var sourceUUID = id + "_" + 1 + anchor_string;

      var uniqueClassID = "";
      endPoint = null;

      if (anchor_side == "left") {
        var addLeftConnector = function () {
          uniqueClassID = ".left." + id;
          sourceEndpointLeft.endpoint = ["Rectangle", { cssClass: "ow_source_connector left " + id }];

          endPoint = self.instance.addEndpoint(id, sourceEndpointLeft, {
            anchor: anchor, uuid: sourceUUID
          });

          endPoint.setEnabled(false);

          if (endPoint != null) {
            setConnectorIcon($(endPoint.canvas), connectorType);
          }
        }

        addLeftConnector();
      }
      else if (anchor_side == "right") {
        var addRightConnector = function () {
          uniqueClassID = ".right." + id;
          sourceEndpointRight.endpoint = ["Rectangle", { cssClass: "ow_source_connector right " + id }];

          endPoint = self.instance.addEndpoint(id, sourceEndpointRight, {
            anchor: anchor, uuid: sourceUUID
          });

          endPoint.setEnabled(false);

          if (endPoint != null) {
            setConnectorIcon($(endPoint.canvas), connectorType);
          }
        }

        addRightConnector();
      }
    }
    catch (e) {
      throw e;
    }

    return endPoint;
  }

  getObjectClass(item) {
    var objectClass = "bg-info";
    switch (item.ItemType) {
      case "Company":
      case "Client":
        objectClass = "bg-primary"
        break;
      case "Account":
        objectClass = "bg-secondary"
        break;
      case "Agreement":
        objectClass = "bg-agreement"
        break;
      case "Contact":
        objectClass = "bg-success"
        break;
      case "Device":
        objectClass = "bg-danger"
        break;
      case "Document":
        objectClass = "bg-warning"
        break;
      case "Configuration":
      case "ConfigObject":
        objectClass = "bg-info"
        break;
      case "KB":
        objectClass = "bg-dark"
        break;
      case "Site":
        objectClass = "bg-site"
        break;
      case "Facility":
        objectClass = "bg-facility"
        break;
      case "Cabinet":
        objectClass = "bg-cabinet"
        break;
      case "IPNetwork":
        objectClass = "bg-ipnetwork"
        break;
      case "Form":
        objectClass = "bg-form"
        break;
    }

    return objectClass;
  }

  close() {
    this.destroy();
    this.diagramModal.hide()
  }

  destroy() {
    $('[data-toggle="tooltip"]').tooltip('dispose');
    $('[data-toggle="tooltip"]').remove();
    $("#diagram").empty();
    this.instance.reset();
  }

  getType(item) {
    if (item.ItemType == "ConfigObject")
      return "Configuration";
    else if (item.ItemType == "Device") {
      return item.Type;
    }

    return item.ItemType;
  }

  changeDeepLevel() {
    this.destroy();
    this.getRelationshipsDiagram();
  }

  getObjectLink(item) {
    if (!item.ClientID) {
      return "/v4" + this.utilities.getURL(item.ItemType) + "/0" + item.ItemID;
    }

    if (item.ItemType != "ItemType")
      if (item.ItemType == "Company" || item.ItemType == "Client")
        return "/v4" + this.utilities.getURL(item.ItemType) + "/" + item.ClientID
      else
        return "/v4" + this.utilities.getURL(item.ItemType) + "/" + item.ClientID + "/" + item.ItemID
    else
      return "/v4" + this.utilities.getURL(item.ItemType) + "/" + item.ItemID;
  }


  getIconIfPng(itemType: any) {
    if (itemType == "Accounts")
      return "fa fa-lock";
    if (itemType == "Contacts")
      return "fa fa-user";
    if (itemType == "Agreements")
      return "fas fa-file-certificate";
    if (itemType == "Devices")
      return "fas fa-server";
    if (itemType == "Configurations" || itemType == "ConfigObject")
      return "fa fa-configobject";
    if (itemType == "Facilities")
      return "fa fa-facility";
    if (itemType == "Cabinets")
      return "fa fa-cabinet";
    if (itemType == "Form_Instances")
      return "fa icon-form";
    if (itemType == "IPNetwork")
      return "fa fa-ipnetwork";
    if (itemType == "Sites")
      return "fa fa-building";
    if (itemType == "KBs")
      return "fa fa-kb";
    if (itemType == "Company")
      return "fa fa-company";
    if (itemType == "Synopsis")
      return "fa-solid fa-warehouse-full";

    return "fa fa-lock";
  }
}
