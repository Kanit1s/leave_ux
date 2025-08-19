sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "sap/ui/model/json/JSONModel",
  ],
  function (
    Controller,
    Filter,
    FilterOperator,
    MessageBox,
    MessageToast,
    JSONModel
  ) {
    "use strict";

    return Controller.extend("leaveux.controller.Manager", {
      // -------- lifecycle --------
      onInit: function () {
        this._allReqs = []; // cached, enriched list for local search
        this._ensureAuthAndBind();
      },
      onBeforeRendering: function () {
        this._ensureAuthAndBind();
      },

      // -------- formatters (used in XML) --------
      fmtDate: function (v) {
        return v ? new Date(v).toLocaleDateString() : "";
      },
      fmtDateTime: function (v) {
        return v ? new Date(v).toLocaleString() : "";
      },

      // -------- auth + data loading --------
      _ensureAuthAndBind: function () {
        var oSession = this.getOwnerComponent().getModel("session");
        if (!oSession.getProperty("/isAuthenticated")) {
          this.getOwnerComponent().getRouter().navTo("login");
          return;
        }
        var oUser = oSession.getProperty("/currentUser");
        if (!oUser || oUser.Role !== "MANAGER") {
          this.getOwnerComponent().getRouter().navTo("employee");
          return;
        }
        // default view = Submitted
        var sKey = this.byId("segFilter")
          ? this.byId("segFilter").getSelectedKey()
          : "SUBMITTED";
        this._loadRequests(sKey);
      },

      _loadRequests: function (sStatusFilter, sSearch) {
        var oModel = this.getOwnerComponent().getModel();
        var that = this;

        var aFilters = [];
        if (sStatusFilter && sStatusFilter !== "ALL") {
          aFilters.push(new Filter("Status", FilterOperator.EQ, sStatusFilter));
        }

        // 1) get requests (optionally filtered by status)
        oModel.read("/LeaveRequests", {
          filters: aFilters,
          success: function (oData) {
            var aReqs = oData.results || [];

            // 2) get users and enrich with full name
            oModel.read("/Users", {
              success: function (oUsers) {
                var mUsers = {};
                (oUsers.results || []).forEach(function (u) {
                  mUsers[u.UserId] = u;
                });
                aReqs.forEach(function (r) {
                  r.UserFullName =
                    (mUsers[r.UserId] && mUsers[r.UserId].FullName) || r.UserId;
                });

                // cache full list for local search
                that._allReqs = aReqs.slice();

                // apply search if provided
                if (sSearch) {
                  aReqs = that._applyLocalSearchToData(aReqs, sSearch);
                }

                that.getView().setModel(new JSONModel(aReqs), "req");
              },
              error: function () {
                // even if users fail, show requests
                that._allReqs = aReqs.slice();
                that.getView().setModel(new JSONModel(aReqs), "req");
              },
            });
          },
        });
      },

      // -------- filtering/search --------
      onFilterChange: function (oEvent) {
        var key = oEvent.getParameter("item").getKey();
        var oSearch = this.byId("search");
        if (oSearch) {
          oSearch.setValue("");
        } // clear search on filter change
        this._loadRequests(key);
      },

      onSearch: function (oEvent) {
        var sVal = oEvent.getSource().getValue() || "";
        this._applyLocalSearch(sVal);
      },

      onSearchSubmit: function (oEvent) {
        var sVal = oEvent.getParameter("query") || "";
        this._applyLocalSearch(sVal);
      },

      _applyLocalSearch: function (sVal) {
        var aData = this._applyLocalSearchToData(this._allReqs, sVal);
        var m = this.getView().getModel("req");
        if (m) {
          m.setData(aData);
        }
      },

      _applyLocalSearchToData: function (aData, sVal) {
        var s = (sVal || "").toLowerCase();
        if (!s) {
          return aData.slice();
        }
        return (aData || []).filter(function (r) {
          return (
            (r.UserFullName || "").toLowerCase().includes(s) ||
            (r.Type || "").toLowerCase().includes(s) ||
            (r.Status || "").toLowerCase().includes(s) ||
            (r.Reason || "").toLowerCase().includes(s)
          );
        });
      },

      // -------- actions --------
      onView: function (oEvent) {
        var oCtx = oEvent
          .getSource()
          .getParent()
          .getParent()
          .getBindingContext("req");
        if (!oCtx) {
          return;
        }
        var sReqId = oCtx.getProperty("RequestId");
        this.getOwnerComponent()
          .getRouter()
          .navTo("requestDetail", { RequestId: sReqId });
      },

      onApprove: function (oEvent) {
        var oCtx = oEvent
          .getSource()
          .getParent()
          .getParent()
          .getBindingContext("req");
        if (!oCtx) {
          return;
        }
        this._updateStatus(oCtx.getProperty("RequestId"), "APPROVED");
      },

      onReject: function (oEvent) {
        var oCtx = oEvent
          .getSource()
          .getParent()
          .getParent()
          .getBindingContext("req");
        if (!oCtx) {
          return;
        }
        var sId = oCtx.getProperty("RequestId");
        var that = this;
        MessageBox.prompt(
          this.getOwnerComponent()
            .getModel("i18n")
            .getResourceBundle()
            .getText("rejectReason"),
          {
            title: "Reject",
            actions: [MessageBox.Action.OK, MessageBox.Action.CANCEL],
            onClose: function (sAction, sValue) {
              if (sAction === MessageBox.Action.OK && sValue) {
                that._updateStatus(sId, "REJECTED", sValue);
              }
            },
          }
        );
      },

      _updateStatus: function (sId, sNewStatus, sComment) {
        var oModel = this.getOwnerComponent().getModel();
        var that = this;

        oModel.read("/LeaveRequests('" + sId + "')", {
          success: function (oData) {
            var oPayload = Object.assign({}, oData, { Status: sNewStatus });
            if (sComment) {
              oPayload.ManagerComment = sComment;
            }

            oModel.update("/LeaveRequests('" + sId + "')", oPayload, {
              success: function () {
                MessageToast.show("Updated: " + sNewStatus);
                if (sNewStatus === "APPROVED") {
                  that._adjustBalance(oData);
                }
                // reload with current filter selection
                var key = that.byId("segFilter").getSelectedKey();
                that._loadRequests(key);
              },
              error: function () {
                MessageBox.error("Update failed");
              },
            });
          },
        });
      },

      _adjustBalance: function (oReq) {
        var dayMs = 24 * 60 * 60 * 1000;
        var nDays =
          Math.round(
            (new Date(oReq.EndDate) - new Date(oReq.StartDate)) / dayMs
          ) + 1;

        var oModel = this.getOwnerComponent().getModel();
        var aFilters = [new Filter("UserId", FilterOperator.EQ, oReq.UserId)];

        oModel.read("/LeaveBalances", {
          filters: aFilters,
          success: function (oData) {
            if (oData.results && oData.results.length) {
              var b = oData.results[0];
              if (oReq.Type === "SICK") {
                b.SickAvailable = Math.max(0, (b.SickAvailable || 0) - nDays);
              }
              if (oReq.Type === "VACATION") {
                b.VacationAvailable = Math.max(
                  0,
                  (b.VacationAvailable || 0) - nDays
                );
              }
              b.TotalLeaves = Math.max(0, (b.TotalLeaves || 0) - nDays);
              oModel.update("/LeaveBalances('" + b.UserId + "')", b);
            }
          },
        });
      },

      // -------- session --------
      onSignOut: function () {
        var oSession = this.getOwnerComponent().getModel("session");
        oSession.setData({ isAuthenticated: false, currentUser: null });
        this.getOwnerComponent().getRouter().navTo("login");
      },
    });
  }
);
