sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (Controller, MessageBox, MessageToast) {
    "use strict";

    return Controller.extend("com.sap.employee.management.controller.Main", {
        onInit: function () {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.getRoute("main").attachPatternMatched(this._onObjectMatched, this);
            
            // 获取模型
            var oModel = this.getView().getModel();
            if (!oModel) {
                oModel = this.getOwnerComponent().getModel();
                this.getView().setModel(oModel);
            }
            
            // 初始化搜索条件
            if (!oModel.getProperty("/searchCriteria")) {
                oModel.setProperty("/searchCriteria", {
                    id: "",
                    name: ""
                });
            }
            
            // 初始化过滤后的员工列表
            this._updateFilteredEmployees();
        },

        _onObjectMatched: function () {
            // 刷新数据
            this._updateFilteredEmployees();
        },

        _updateFilteredEmployees: function () {
            var oModel = this.getView().getModel();
            if (!oModel) return;
            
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
            oModel.setProperty("/searchCriteria", {
                id: "",
                name: ""
            });
            this._updateFilteredEmployees();
            MessageToast.show("查询条件已重置");
        },

        onEmployeePress: function (oEvent) {
            var oBindingContext = oEvent.getSource().getBindingContext();
            var sEmployeeId = oBindingContext.getProperty("id");
            
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("employeeDetail", {
                employeeId: sEmployeeId
            });
        },

        onAdd: function () {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("employeeCreate");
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
            
            // 获取要删除的员工ID
            var aDeleteIds = aSelectedItems.map(function (oItem) {
                return oItem.getBindingContext().getProperty("id");
            });
            
            // 从数组中删除员工
            var aRemainingEmployees = aEmployees.filter(function (oEmployee) {
                return aDeleteIds.indexOf(oEmployee.id) === -1;
            });
            
            oModel.setProperty("/employees", aRemainingEmployees);
            this._updateFilteredEmployees();
            
            // 清除选择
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

        _printSelectedEmployees: function (aSelectedItems) {
            var sPrintContent = this._generatePrintContent(aSelectedItems);
            
            // 创建打印窗口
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
                        @media print { .no-print { display: none; } }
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
            
            sContent += `
                </body>
                </html>
            `;
            
            return sContent;
        }
    });
});