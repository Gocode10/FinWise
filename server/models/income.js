const mongoose = require('mongoose');

const incomeSchema = new mongoose.Schema({
     userId : {type: mongoose.Schema.Types.ObjectId,required: true, ref: 'User'},

     source: {type: String,required: true, enum: ['job','freelance','business','investment','other']},

     amount: {type: Number, required: true},

     frequency:{type:String, enum: ['monthly', 'quarterly', 'yearly', 'one-time']},

     taxRate: {type: Number, default: 0}, 

     deductions:{type: Number, default: 0},

     netAmount:{type: Number, default: 0},
     calculatedTax: {type: Number, default: 0},

     aiSuggestions: {type:[String]},
    },
    {timestamps: true}
);

const incomeTable = mongoose.model('Income', incomeSchema);

module.exports = incomeTable;
