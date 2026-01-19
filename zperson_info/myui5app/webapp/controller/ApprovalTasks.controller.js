sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (Controller, MessageBox, MessageToast) {
    "use strict";

    return Controller.extend("myui5app.controller.ApprovalTasks", {
        onInit: function () {
            this._loadApprovalTasks();
        },

        _loadApprovalTasks: function () {
            var oModel = this.getView().getModel();
            var aTasks = [
                {
                    id: "1",
                    employeeName: "张三",
                    requestType: "UPDATE",
                    requestDate: "2024-01-15",
                    status: "PENDING",
                    priority: "Medium"
                },
                {
                    id: "2", 
                    employeeName: "李四",
                    requestType: "CREATE",
                    requestDate: "2024-01-14",
                    status: "PENDING",
                    priority: "High"
                }
            ];
            oModel.setProperty("/approvalTasks", aTasks);
        },

        onApprove: function (oEvent) {
            var oBindingContext = oEvent.getSource().getBindingContext();
            var sTaskId = oBindingContext.getProperty("id");
            this._processApproval(sTaskId, "APPROVED");
        },

        onReject: function (oEvent) {
            var oBindingContext = oEvent.getSource().getBindingContext();
            var sTaskId = oBindingContext.getProperty("id");
            this._processApproval(sTaskId, "REJECTED");
        },

        _processApproval: function (sTaskId, sAction) {
            var sEndpoint = "/workflow/rest/v1/task-instances/" + sTaskId;
            var oPayload = {
                status: sAction,
                decision: sAction,
                comments: "处理完成"
            };

            jQuery.ajax({
                url: sEndpoint,
                type: "PATCH",
                contentType: "application/json",
                data: JSON.stringify(oPayload),
                success: function () {
                    MessageToast.show("审批处理成功");
                    this._loadApprovalTasks();
                }.bind(this),
                error: function () {
                    MessageBox.error("审批处理失败");
                }
            });
        }
    });
});