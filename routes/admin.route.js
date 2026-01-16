const express = require("express");
const { getAll, getById, delById, updateById, createEmployee, resetPassword } = require("../controllers/admin/adminDash.controller");

const router = express.Router();


router.get("/dash", getAll);
router.get("/employee/:id", getById);
router.delete('/employee/:id', delById);
router.put("/employee/:id/password", resetPassword);
router.put("/employee/:id", updateById);

router.post("/create", createEmployee);



module.exports = router;
