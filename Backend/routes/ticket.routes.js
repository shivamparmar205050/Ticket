const express = require("express");
const router = express.Router();
const {
  createTicket,
  getTickets,
  updateTicket,
} = require("../controllers/ticket.controller");
router.post("/", createTicket);
router.put("/:id", updateTicket);
router.get("/:userId", getTickets);

module.exports = router;
