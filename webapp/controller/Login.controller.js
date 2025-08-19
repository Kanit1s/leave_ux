sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast",
  ],
  function (Controller, Filter, FilterOperator, MessageToast) {
    "use strict";

    return Controller.extend("leaveux.controller.Login", {
      onAfterRendering: function () {
        var oUser = this.byId("inpUser");
        if (oUser) {
          setTimeout(function () {
            oUser.focus();
          }, 0);
        }
      },

      onSignIn: function () {
        var oUser = this.byId("inpUser").getValue().trim();
        var oPass = this.byId("inpPass").getValue();
        var oMsg = this.byId("msgLogin");
        oMsg.setVisible(false);

        if (!oUser || !oPass) {
          oMsg.setText("Please enter username and password");
          oMsg.setVisible(true);
          return;
        }

        var oModel = this.getOwnerComponent().getModel();
        var aFilters = [
          new Filter("Username", FilterOperator.EQ, oUser),
          new Filter("Password", FilterOperator.EQ, oPass),
        ];

        var that = this;
        oModel.read("/Users", {
          filters: aFilters,
          success: function (oData) {
            if (oData.results && oData.results.length === 1) {
              var oUserRec = oData.results[0];
              var oSession = that.getOwnerComponent().getModel("session");
              oSession.setProperty("/isAuthenticated", true);
              oSession.setProperty("/currentUser", oUserRec);
              MessageToast.show(
                "Welcome, " + (oUserRec.FullName || oUserRec.Username)
              );
              if (oUserRec.Role === "MANAGER") {
                that.getOwnerComponent().getRouter().navTo("manager");
              } else {
                that.getOwnerComponent().getRouter().navTo("employee");
              }
            } else {
              oMsg.setText("Invalid credentials");
              oMsg.setVisible(true);
            }
          },
          error: function () {
            oMsg.setText("Login failed (service error)");
            oMsg.setVisible(true);
          },
        });
      },
    });
  }
);
