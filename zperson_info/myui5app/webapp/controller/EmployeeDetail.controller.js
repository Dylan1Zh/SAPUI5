sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (Controller, MessageBox, MessageToast) {
    "use strict";

    return Controller.extend("myui5app.controller.EmployeeDetail", {
        onInit: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteEmployeeDetail").attachPatternMatched(this._onObjectMatched, this);
        },

        _onObjectMatched: function (oEvent) {
            var sEmployeeId = oEvent.getParameter("arguments").employeeId;
            this._loadEmployeeData(sEmployeeId);
        },

        _loadEmployeeData: function (sEmployeeId) {
            var oModel = this.getView().getModel();
            var aEmployees = oModel.getProperty("/employees");
            
            var oEmployee = aEmployees.find(function (emp) {
                return emp.id === sEmployeeId;
            });
            
            if (oEmployee) {
                oModel.setProperty("/currentEmployee", jQuery.extend(true, {}, oEmployee));
            } else {
                MessageBox.error("未找到员工信息");
                this.onNavBack();
            }
        },

        onSave: function () {
            if (!this._validateInput()) {
                return;
            }
            this._submitForApproval();
        },

        _submitForApproval: function () {
            var oModel = this.getView().getModel();
            var oCurrentEmployee = oModel.getProperty("/currentEmployee");
            
            var oApprovalData = {
                employeeId: oCurrentEmployee.id,
                employeeName: oCurrentEmployee.name,
                requestType: "UPDATE",
                requestData: oCurrentEmployee,
                requestedBy: "current_user",
                requestDate: new Date().toISOString(),
                status: "PENDING"
            };
            
            this._callWorkflowAPI(oApprovalData);
        },

        _callWorkflowAPI: function (oApprovalData) {
            var sWorkflowEndpoint = "/workflow/rest/v1/workflow-instances";
            var oWorkflowPayload = {
                definitionId: "employee_approval_workflow",
                context: oApprovalData
            };
            
            jQuery.ajax({
                url: sWorkflowEndpoint,
                type: "POST",
                contentType: "application/json",
                data: JSON.stringify(oWorkflowPayload),
                success: function (data) {
                    MessageToast.show("已提交审批，审批编号: " + data.id);
                    this.onNavBack();
                }.bind(this),
                error: function () {
                    MessageBox.error("提交审批失败，请重试");
                }
            });
        },

        _validateInput: function () {
            var oModel = this.getView().getModel();
            var oEmployee = oModel.getProperty("/currentEmployee");
            
            if (!oEmployee.name || oEmployee.name.trim() === "") {
                MessageBox.error("请输入员工姓名");
                return false;
            }
            
            if (!oEmployee.age || oEmployee.age < 18 || oEmployee.age > 65) {
                MessageBox.error("请输入有效的年龄（18-65岁）");
                return false;
            }
            
            return true;
        },

        onCancel: function () {
            this.onNavBack();
        },

        onNavBack: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteEmployees");
        }
    });
});