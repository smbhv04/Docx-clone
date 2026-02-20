const { Schema, model } = require("mongoose");

const DocSchema = new Schema({
  _id: String,
  data: Object,
});

const Docmodel = model("Document", DocSchema);
module.exports = Docmodel;
