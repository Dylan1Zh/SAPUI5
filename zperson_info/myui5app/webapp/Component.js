sap.ui.define([
    "sap/ui/core/UIComponent",
    "myui5app/model/models"
], function (UIComponent, models) {
    "use strict";

    return UIComponent.extend("myui5app.Component", {
        metadata: {
            manifest: "json"
        },

        init: function () {
            UIComponent.prototype.init.apply(this, arguments);
            this.setModel(models.createEmployeeModel());
            this.setModel(models.createDeviceModel(), "device");
            this.getRouter().initialize();
        }
    });
});