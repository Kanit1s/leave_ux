sap.ui.define(
  ["sap/ui/core/mvc/Controller", "sap/ui/model/json/JSONModel"],
  function (Controller, JSONModel) {
    "use strict";

    return Controller.extend("leaveux.controller.RequestDetail", {
      onInit: function () {
        this.getOwnerComponent()
          .getRouter()
          .getRoute("requestDetail")
          .attachPatternMatched(this._onMatched, this);
      },

      // simple formatters used from XML
      fmtDate: function (v) {
        return v ? new Date(v).toLocaleDateString() : "";
      },
      fmtDateTime: function (v) {
        return v ? new Date(v).toLocaleString() : "";
      },

      _onMatched: function (oEvent) {
        var sId = oEvent.getParameter("arguments").RequestId;
        var oModel = this.getOwnerComponent().getModel();
        var that = this;

        // Load request
        oModel.read("/LeaveRequests('" + sId + "')", {
          success: function (oReq) {
            // Enrich with user name
            oModel.read("/Users('" + oReq.UserId + "')", {
              success: function (oUser) {
                oReq.UserFullName = oUser.FullName || oReq.UserId;
                that.getView().setModel(new JSONModel(oReq), "detail");
              },
              error: function () {
                that.getView().setModel(new JSONModel(oReq), "detail");
              },
            });
          },
        });
      },
    });
  }
);
