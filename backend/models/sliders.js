'use strict';

var mongoose = require('mongoose');
var Schema = mongoose.Schema;

var SliderSchema = Schema({
    url: String,
    creationDate: Date,
    title: String,
    bg: String,
    userId:String,
    paragraph:String
});

module.exports = mongoose.model('Slider', SliderSchema);