sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (Controller, MessageBox, MessageToast) {
    "use strict";

    return Controller.extend("com.sap.employee.management.controller.EmployeeDetail", {
        onInit: function () {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.getRoute("employeeDetail").attachPatternMatched(this._onObjectMatched, this);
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
                // 创建员工数据的副本用于编辑
                var oCurrentEmployee = jQuery.extend(true, {}, oEmployee);
                oModel.setProperty("/currentEmployee", oCurrentEmployee);
                oModel.setProperty("/originalEmployee", jQuery.extend(true, {}, oEmployee));
            } else {
                MessageBox.error("未找到员工信息");
                this.onNavBack();
            }
        },

        onSave: function () {
            if (!this._validateInput()) {
                return;
            }
            
            var oModel = this.getView().getModel();
            var oCurrentEmployee = oModel.getProperty("/currentEmployee");
            var aEmployees = oModel.getProperty("/employees");
            
            // 找到并更新员工信息
            var iIndex = aEmployees.findIndex(function (emp) {
                return emp.id === oCurrentEmployee.id;
            });
            
            if (iIndex !== -1) {
                aEmployees[iIndex] = jQuery.extend(true, {}, oCurrentEmployee);
                oModel.setProperty("/employees", aEmployees);
                
                MessageToast.show("保存成功");
                this.onNavBack();
            } else {
                MessageBox.error("保存失败：未找到员工信息");
            }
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
            
            if (oEmployee.phone && !/^1[3-9]\d{9}$/.test(oEmployee.phone)) {
                MessageBox.error("请输入有效的手机号码");
                return false;
            }
            
            if (oEmployee.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(oEmployee.email)) {
                MessageBox.error("请输入有效的邮箱地址");
                return false;
            }
            
            return true;
        },

        onCancel: function () {
            var that = this;
            var oModel = this.getView().getModel();
            var oCurrentEmployee = oModel.getProperty("/currentEmployee");
            var oOriginalEmployee = oModel.getProperty("/originalEmployee");
            
            // 检查是否有未保存的更改
            if (JSON.stringify(oCurrentEmployee) !== JSON.stringify(oOriginalEmployee)) {
                MessageBox.confirm("有未保存的更改，是否确认取消？", {
                    onClose: function (oAction) {
                        if (oAction === MessageBox.Action.OK) {
                            that.onNavBack();
                        }
                    }
                });
            } else {
                this.onNavBack();
            }
        },

        onNavBack: function () {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("main");
        }
    });
});