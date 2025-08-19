sap.ui.define(
  [
    "sap/ui/core/UIComponent",
    "sap/ui/model/odata/v2/ODataModel",
    "sap/ui/model/json/JSONModel",
    "leaveux/localService/mockserver",
  ],
  function (UIComponent, ODataModel, JSONModel, mockserver) {
    "use strict";

    return UIComponent.extend("leaveux.Component", {
      metadata: { manifest: "json" },

      init: function () {
        // Start MockServer first
        mockserver.init();

        UIComponent.prototype.init.apply(this, arguments);

        // Session model
        var oSession = new JSONModel({
          isAuthenticated: false,
          currentUser: null,
        });
        this.setModel(oSession, "session");

        this.getRouter().initialize();
      },
    });
  }
);
