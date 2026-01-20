const express = require("express");
const { getPresignedUrl, updateEmployeeProfile, testImageAccess } = require("../controllers/s3/url.controller");
const authMiddleware = require("../middlewares/auth.middleware");
const router = express.Router();
router.get("/presigned-url", getPresignedUrl);
router.put("/update-profile", authMiddleware, updateEmployeeProfile);
router.get("/test-image-access", testImageAccess);
module.exports = router;
