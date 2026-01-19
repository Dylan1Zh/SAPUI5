sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageBox",
    "sap/m/MessageToast"
], function (Controller, MessageBox, MessageToast) {
    "use strict";

    return Controller.extend("com.sap.employee.management.controller.EmployeeCreate", {
        onInit: function () {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.getRoute("employeeCreate").attachPatternMatched(this._onObjectMatched, this);
        },

        _onObjectMatched: function () {
            this._initNewEmployee();
        },

        _initNewEmployee: function () {
            var oModel = this.getView().getModel();
            var oNewEmployee = {
                id: "",
                name: "",
                age: "",
                gender: "",
                department: "",
                position: "",
                phone: "",
                email: "",
                address: ""
            };
            oModel.setProperty("/newEmployee", oNewEmployee);
        },

        onSave: function () {
            if (!this._validateInput()) {
                return;
            }
            
            var oModel = this.getView().getModel();
            var oNewEmployee = oModel.getProperty("/newEmployee");
            var aEmployees = oModel.getProperty("/employees") || [];
            
            // 检查员工工号是否已存在
            var bExists = aEmployees.some(function (emp) {
                return emp.id === oNewEmployee.id;
            });
            
            if (bExists) {
                MessageBox.error("员工工号已存在，请使用其他工号");
                return;
            }
            
            // 添加新员工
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
            var oNewEmployee = oModel.getProperty("/newEmployee");
            
            // 检查是否有输入内容
            var bHasContent = Object.keys(oNewEmployee).some(function (key) {
                return oNewEmployee[key] && oNewEmployee[key].toString().trim() !== "";
            });
            
            if (bHasContent) {
                MessageBox.confirm("有未保存的内容，是否确认取消？", {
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