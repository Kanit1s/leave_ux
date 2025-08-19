sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast",
  ],
  function (Controller, Filter, FilterOperator, MessageToast) {
    "use strict";

    return Controller.extend("leaveux.controller.Employee", {
      onInit: function () {
        this._ensureAuthAndBind();
      },

      onBeforeRendering: function () {
        this._ensureAuthAndBind();
      },

      _ensureAuthAndBind: function () {
        var oSession = this.getOwnerComponent().getModel("session");
        var bAuth = oSession.getProperty("/isAuthenticated");
        if (!bAuth) {
          this.getOwnerComponent().getRouter().navTo("login");
          return;
        }
        var oUser = oSession.getProperty("/currentUser");
        if (oUser.Role !== "EMPLOYEE") {
          this.getOwnerComponent().getRouter().navTo("manager");
          return;
        }
        var oModel = this.getOwnerComponent().getModel();
        var oView = this.getView();
        var aFilters = [new Filter("UserId", FilterOperator.EQ, oUser.UserId)];
        oModel.read("/LeaveBalances", {
          filters: aFilters,
          success: function (oData) {
            if (oData.results && oData.results.length) {
              var oCtx = new sap.ui.model.json.JSONModel(oData.results[0]);
              oView.setModel(oCtx, "LeaveBalances");
            }
          },
        });
      },

      onOpenRequest: function () {
        if (!this._oDialog) {
          this._oDialog = sap.ui.xmlfragment(
            "leaveux.view.RequestDialog",
            this
          );
          this.getView().addDependent(this._oDialog);
        }
        this._oDialog.open();
      },

      onSignOut: function () {
        var oSession = this.getOwnerComponent().getModel("session");
        oSession.setData({ isAuthenticated: false, currentUser: null });
        this.getOwnerComponent().getRouter().navTo("login");
      },

      // Dialog handlers
      onSubmitRequest: function () {
        var oModel = this.getOwnerComponent().getModel();
        var oSession = this.getOwnerComponent().getModel("session");
        var oUser = oSession.getProperty("/currentUser");

        var sType = sap.ui.getCore().byId("reqType").getSelectedKey();
        var dStart = sap.ui.getCore().byId("reqStart").getDateValue();
        var dEnd = sap.ui.getCore().byId("reqEnd").getDateValue();
        var sReason = sap.ui.getCore().byId("reqReason").getValue();

        if (!sType || !dStart || !dEnd || !sReason) {
          sap.m.MessageBox.error("Please fill all fields");
          return;
        }
        if (dStart > dEnd) {
          sap.m.MessageBox.error("Start Date must be before End Date");
          return;
        }

        var sId = this._generateId();
        var oPayload = {
          RequestId: sId,
          UserId: oUser.UserId,
          Type: sType,
          StartDate: dStart,
          EndDate: dEnd,
          Reason: sReason,
          Status: "SUBMITTED",
          ManagerComment: "",
          CreatedAt: new Date(),
        };

        var that = this;
        oModel.create("/LeaveRequests", oPayload, {
          success: function () {
            sap.m.MessageToast.show(
              that
                .getOwnerComponent()
                .getModel("i18n")
                .getResourceBundle()
                .getText("successSubmit")
            );
            that._oDialog.close();
          },
          error: function () {
            sap.m.MessageBox.error("Failed to submit request");
          },
        });
      },

      onCancelRequest: function () {
        this._oDialog.close();
      },

      _generateId: function () {
        return (
          "REQ-" + Math.random().toString(36).substring(2, 10).toUpperCase()
        );
      },
    });
  }
);
