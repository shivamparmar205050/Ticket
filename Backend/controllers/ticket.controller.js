const connection = require("../connection");

// CREATE TICKET
exports.createTicket = (req, res) => {
  const {
    title,
    description,
    user_id,
    priority = "LOW",
    status = "OPEN",
    ticket_time = null,
  } = req.body;

  if (!title || !description || !user_id) {
    return res
      .status(400)
      .json({ message: "Title, description, and user are required" });
  }

  const query = `
    INSERT INTO tickets 
    (title, description, user_id, priority, status, ticket_time)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  connection.query(
    query,
    [title, description, user_id, priority, status, ticket_time],
    (err, result) => {
      if (err) {
        console.error("Create ticket error:", err);
        return res.status(500).json({ message: "Server error" });
      }

      connection.query(
        "SELECT * FROM tickets WHERE id = ?",
        [result.insertId],
        (err, rows) => {
          if (err) return res.status(500).json({ message: "Server error" });

          res.status(201).json({
            message: "Ticket created successfully",
            ticket: rows[0],
          });
        }
      );
    }
  );
};

// GET TICKETS
exports.getTickets = (req, res) => {
  const userId = parseInt(req.params.userId);
  const userQuery = "SELECT id, isAdmin FROM users WHERE id = ?";

  connection.query(userQuery, [userId], (err, userResults) => {
    if (err) return res.status(500).json({ message: "Server error" });
    if (!userResults.length)
      return res.status(404).json({ message: "User not found" });

    const isAdmin = userResults[0].isAdmin;
    const ticketQuery = isAdmin
      ? "SELECT * FROM tickets ORDER BY created_at DESC"
      : "SELECT * FROM tickets WHERE user_id = ? ORDER BY created_at DESC";

    const params = isAdmin ? [] : [userId];

    connection.query(ticketQuery, params, (err, tickets) => {
      if (err) return res.status(500).json({ message: "Server error" });
      res.status(200).json(tickets);
    });
  });
};

// UPDATE TICKET
exports.updateTicket = (req, res) => {
  const ticketId = parseInt(req.params.id);
  const { title, description, status, priority, user_id, ticket_time } =
    req.body;

  const fields = [];
  const values = [];

  if (title) {
    fields.push("title = ?");
    values.push(title);
  }
  if (description) {
    fields.push("description = ?");
    values.push(description);
  }
  if (status) {
    fields.push("`status` = ?");
    values.push(status);
  }
  if (priority) {
    fields.push("priority = ?");
    values.push(priority);
  }
  if (user_id) {
    fields.push("user_id = ?");
    values.push(user_id);
  }
  if (ticket_time !== undefined) {
    fields.push("ticket_time = ?");
    values.push(ticket_time);
  }

  if (!fields.length) {
    return res
      .status(400)
      .json({ message: "At least one field required to update" });
  }

  values.push(ticketId);

  const query = `UPDATE tickets SET ${fields.join(", ")} WHERE id = ?`;

  connection.query(query, values, (err, result) => {
    if (err) return res.status(500).json({ message: "Server error" });
    if (!result.affectedRows)
      return res.status(404).json({ message: "Ticket not found" });

    connection.query(
      "SELECT * FROM tickets WHERE id = ?",
      [ticketId],
      (err, rows) => {
        if (err) return res.status(500).json({ message: "Server error" });

        res.status(200).json({
          message: "Ticket updated successfully",
          ticket: rows[0],
        });
      }
    );
  });
};
