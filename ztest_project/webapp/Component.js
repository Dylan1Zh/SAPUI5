sap.ui.define([
    "sap/ui/core/UIComponent",
    "sap/ui/model/json/JSONModel"
], function (UIComponent, JSONModel) {
    "use strict";

    return UIComponent.extend("com.sap.employee.management.Component", {
        metadata: {
            manifest: "json"
        },

        init: function () {
            UIComponent.prototype.init.apply(this, arguments);
            
            // 创建员工数据模型
            var oEmployeeModel = new JSONModel({
                employees: [
                    {
                        id: "001",
                        name: "张三",
                        age: 28,
                        gender: "男",
                        department: "技术部",
                        position: "高级工程师",
                        phone: "13800138001",
                        email: "zhangsan@company.com",
                        address: "北京市朝阳区"
                    },
                    {
                        id: "002", 
                        name: "李四",
                        age: 32,
                        gender: "女",
                        department: "人事部",
                        position: "人事经理",
                        phone: "13800138002",
                        email: "lisi@company.com",
                        address: "北京市海淀区"
                    },
                    {
                        id: "003",
                        name: "王五",
                        age: 25,
                        gender: "男", 
                        department: "财务部",
                        position: "会计师",
                        phone: "13800138003",
                        email: "wangwu@company.com",
                        address: "北京市西城区"
                    }
                ]
            });
            this.setModel(oEmployeeModel);
            
            // 初始化路由
            this.getRouter().initialize();
        },

        createContent: function () {
            return sap.ui.view({
                viewName: "com.sap.employee.management.view.App",
                type: "XML"
            });
        }
    });
});