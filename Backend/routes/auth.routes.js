const express = require("express");
const router = express.Router();

const { login, getAllUsers } = require("../controllers/auth.controller");

router.post("/login", login);
router.get("/users", getAllUsers);
module.exports = router;
