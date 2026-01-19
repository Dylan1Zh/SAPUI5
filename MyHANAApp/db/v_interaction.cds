using app.interactions from './interactions';

context app.interactions.views {
    
    entity V_INTERACTION {
        key ID           : UUID;
        PARTNER          : String(10);
        COUNTRY_CODE     : String(3);
        ITEM_ID          : UUID;
        TEXT             : String(1024);
        PRICE            : Decimal(10, 2);
        CURRENCY_CODE    : String(3);
    }
}