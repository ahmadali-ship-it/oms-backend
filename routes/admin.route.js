const express = require("express");
const { getAll, getById, delById, updateById } = require("../controllers/admin/adminDash.controller");

const router = express.Router();

router.get("/dash", getAll);
router.get("/employee/:id", getById);
router.delete('/employee/:id', delById);
router.put("/employee/:id", updateById);


module.exports = router;
