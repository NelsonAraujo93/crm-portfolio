'use strict';

var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var FreeQuoteSchema = Schema({
    creationDate: Date,
    name: String,
    mail: String,//selector de ciudades
    phoneNumber: String,
    note: String,
    serviceType: String
});

module.exports = mongoose.model('FreeQuote', FreeQuoteSchema);