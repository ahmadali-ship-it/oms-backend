const express = require("express");
const getPresignedUrl = require("../controllers/url.controller");

const router = express.Router();
router.get("/presigned-url", getPresignedUrl);

module.exports = router;
