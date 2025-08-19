sap.ui.define(["sap/ui/core/util/MockServer"], function (MockServer) {
  "use strict";
  return {
    init: function () {
      // Map the service root
      var oMockServer = new MockServer({ rootUri: "/leave-service/" });

      // Helpful defaults
      MockServer.config({
        autoRespond: true,
        autoRespondAfter: 300,
      });

      // Resolve localService path (relative to namespace "leaveux")
      var sPath = sap.ui.require.toUrl("leaveux/localService");

      // Wire metadata + mockdata
      oMockServer.simulate(sPath + "/metadata.xml", {
        sMockdataBaseUrl: sPath + "/mockdata",
        bGenerateMissingMockData: true,
      });

      // Go!
      oMockServer.start();
      /* eslint-disable no-console */
      console.log("MockServer running at /leave-service/");
    },
  };
});
