// src/app.js
const express = require("express");
require("dotenv").config();
const loginRoute = require('./routes/login.route');
const adminRoute = require("./routes/admin.route")
const s3Routes = require("./routes/s3.route")
// require("dotenv").config();
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/', loginRoute);
app.use('/admin', adminRoute)
app.use("/api", s3Routes);
app.listen(3000, () => { console.log("Server is running on port 3000"); });



