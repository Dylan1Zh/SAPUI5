sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (Controller, MessageBox, MessageToast) {
    "use strict";

    return Controller.extend("myui5app.controller.Employees", {
        onInit: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteEmployees").attachPatternMatched(this._onObjectMatched, this);
            
            // 初始化过滤列表
            var oModel = this.getView().getModel();
            var aEmployees = oModel.getProperty("/employees") || [];
            oModel.setProperty("/filteredEmployees", aEmployees.slice());
        },

        _onObjectMatched: function () {
            this._updateFilteredEmployees();
        },

        _updateFilteredEmployees: function () {
            var oModel = this.getView().getModel();
            var aEmployees = oModel.getProperty("/employees") || [];
            var oSearchCriteria = oModel.getProperty("/searchCriteria") || {};
            
            var aFiltered = aEmployees.filter(function (oEmployee) {
                var bIdMatch = !oSearchCriteria.id || oEmployee.id.indexOf(oSearchCriteria.id) !== -1;
                var bNameMatch = !oSearchCriteria.name || oEmployee.name.indexOf(oSearchCriteria.name) !== -1;
                return bIdMatch && bNameMatch;
            });
            
            oModel.setProperty("/filteredEmployees", aFiltered);
        },

        onSearch: function () {
            this._updateFilteredEmployees();
            MessageToast.show("查询完成");
        },

        onReset: function () {
            var oModel = this.getView().getModel();
            oModel.setProperty("/searchCriteria", { id: "", name: "" });
            this._updateFilteredEmployees();
            MessageToast.show("查询条件已重置");
        },

        onEmployeePress: function (oEvent) {
            var oBindingContext = oEvent.getSource().getBindingContext();
            var sEmployeeId = oBindingContext.getProperty("id");
            
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteEmployeeDetail", { employeeId: sEmployeeId });
        },

        onAdd: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteEmployeeCreate");
        },

        onDelete: function () {
            var oTable = this.byId("employeeTable");
            var aSelectedItems = oTable.getSelectedItems();
            
            if (aSelectedItems.length === 0) {
                MessageBox.warning("请选择员工明细行");
                return;
            }
            
            var that = this;
            MessageBox.confirm("是否确认删除", {
                onClose: function (oAction) {
                    if (oAction === MessageBox.Action.OK) {
                        that._deleteSelectedEmployees(aSelectedItems);
                    }
                }
            });
        },

        _deleteSelectedEmployees: function (aSelectedItems) {
            var oModel = this.getView().getModel();
            var aEmployees = oModel.getProperty("/employees");
            
            var aDeleteIds = aSelectedItems.map(function (oItem) {
                return oItem.getBindingContext().getProperty("id");
            });
            
            var aRemainingEmployees = aEmployees.filter(function (oEmployee) {
                return aDeleteIds.indexOf(oEmployee.id) === -1;
            });
            
            oModel.setProperty("/employees", aRemainingEmployees);
            this._updateFilteredEmployees();
            
            var oTable = this.byId("employeeTable");
            oTable.removeSelections();
            
            MessageToast.show("删除成功");
        },

        onPrint: function () {
            var oTable = this.byId("employeeTable");
            var aSelectedItems = oTable.getSelectedItems();
            
            if (aSelectedItems.length === 0) {
                MessageBox.warning("请选择员工明细行");
                return;
            }
            
            var that = this;
            MessageBox.confirm("是否确认打印", {
                onClose: function (oAction) {
                    if (oAction === MessageBox.Action.OK) {
                        that._printSelectedEmployees(aSelectedItems);
                    }
                }
            });
        },

        onApprovalTasks: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteApprovalTasks");
        },

        _printSelectedEmployees: function (aSelectedItems) {
            var sPrintContent = this._generatePrintContent(aSelectedItems);
            
            var oPrintWindow = window.open("", "_blank");
            oPrintWindow.document.write(sPrintContent);
            oPrintWindow.document.close();
            oPrintWindow.print();
            
            MessageToast.show("打印任务已发送");
        },

        _generatePrintContent: function (aSelectedItems) {
            var sContent = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="utf-8">
                    <title>员工信息打印</title>
                    <style>
                        body { font-family: Arial, sans-serif; margin: 20px; }
                        .header { text-align: center; margin-bottom: 30px; }
                        .employee-info { margin-bottom: 40px; border: 1px solid #ccc; padding: 20px; }
                        .info-row { margin-bottom: 10px; }
                        .label { font-weight: bold; display: inline-block; width: 100px; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1>员工信息详单</h1>
                        <p>打印时间: ${new Date().toLocaleString()}</p>
                    </div>
            `;
            
            aSelectedItems.forEach(function (oItem) {
                var oEmployee = oItem.getBindingContext().getObject();
                sContent += `
                    <div class="employee-info">
                        <h3>员工工号: ${oEmployee.id}</h3>
                        <div class="info-row"><span class="label">姓名:</span> ${oEmployee.name}</div>
                        <div class="info-row"><span class="label">年龄:</span> ${oEmployee.age}</div>
                        <div class="info-row"><span class="label">性别:</span> ${oEmployee.gender}</div>
                        <div class="info-row"><span class="label">部门:</span> ${oEmployee.department}</div>
                        <div class="info-row"><span class="label">职位:</span> ${oEmployee.position}</div>
                        <div class="info-row"><span class="label">电话:</span> ${oEmployee.phone}</div>
                        <div class="info-row"><span class="label">邮箱:</span> ${oEmployee.email}</div>
                        <div class="info-row"><span class="label">地址:</span> ${oEmployee.address}</div>
                    </div>
                `;
            });
            
            sContent += `</body></html>`;
            return sContent;
        }
    });
});