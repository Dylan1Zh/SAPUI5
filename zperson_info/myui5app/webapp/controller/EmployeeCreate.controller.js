sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (Controller, MessageBox, MessageToast) {
    "use strict";

    return Controller.extend("myui5app.controller.EmployeeCreate", {
        onInit: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteEmployeeCreate").attachPatternMatched(this._onObjectMatched, this);
        },

        _onObjectMatched: function () {
            this._initNewEmployee();
        },

        _initNewEmployee: function () {
            var oModel = this.getView().getModel();
            oModel.setProperty("/newEmployee", {
                id: "", name: "", age: "", gender: "", department: "", position: "", phone: "", email: "", address: ""
            });
        },

        onSave: function () {
            if (!this._validateInput()) {
                return;
            }
            
            var oModel = this.getView().getModel();
            var oNewEmployee = oModel.getProperty("/newEmployee");
            var aEmployees = oModel.getProperty("/employees") || [];
            
            var bExists = aEmployees.some(function (emp) {
                return emp.id === oNewEmployee.id;
            });
            
            if (bExists) {
                MessageBox.error("员工工号已存在，请使用其他工号");
                return;
            }
            
            aEmployees.push(jQuery.extend(true, {}, oNewEmployee));
            oModel.setProperty("/employees", aEmployees);
            
            MessageToast.show("员工信息保存成功");
            this.onNavBack();
        },

        _validateInput: function () {
            var oModel = this.getView().getModel();
            var oEmployee = oModel.getProperty("/newEmployee");
            
            if (!oEmployee.id || oEmployee.id.trim() === "") {
                MessageBox.error("请输入员工工号");
                return false;
            }
            
            if (!oEmployee.name || oEmployee.name.trim() === "") {
                MessageBox.error("请输入员工姓名");
                return false;
            }
            
            if (!oEmployee.age || oEmployee.age < 18 || oEmployee.age > 65) {
                MessageBox.error("请输入有效的年龄（18-65岁）");
                return false;
            }
            
            if (!oEmployee.gender || oEmployee.gender === "") {
                MessageBox.error("请选择性别");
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