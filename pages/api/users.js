import { createConnection } from "../../lib/db";

export default async function handler(req, res) {
  console.log("API users called with method:", req.method);
  
  let db;
  
  try {
    db = await createConnection();
    console.log("Database connected successfully");
  } catch (error) {
    console.error("Database connection failed:", error);
    return res.status(500).json({ 
      error: "Database connection failed",
      details: error.message 
    });
  }

  if (req.method === "POST") {
    try {
      const { username } = req.body;
      console.log("Received username:", username);

      if (!username || !username.trim()) {
        return res.status(400).json({ error: "Username is required" });
      }

      const trimmedUsername = username.trim();

      // Validate username format
      if (trimmedUsername.length < 2) {
        return res.status(400).json({ error: "Username must be at least 2 characters long" });
      }

      if (trimmedUsername.length > 50) {
        return res.status(400).json({ error: "Username must be 50 characters or less" });
      }

      // Check for valid characters
      const validUsernameRegex = /^[a-zA-Z0-9\s\-_]+$/;
      if (!validUsernameRegex.test(trimmedUsername)) {
        return res.status(400).json({ error: "Username can only contain letters, numbers, spaces, hyphens, and underscores" });
      }

      // Check if username already exists
      const [existingUsers] = await db.query(
        "SELECT id FROM users WHERE username = ?",
        [trimmedUsername]
      );

      console.log("Existing users found:", existingUsers.length);

      if (existingUsers.length > 0) {
        console.log("Username already exists, returning existing user ID:", existingUsers[0].id);
        return res.status(409).json({ 
          error: "Username already exists",
          message: "User already exists", 
          userId: existingUsers[0].id 
        });
      }

      // Insert new user
      const [result] = await db.query(
        "INSERT INTO users (username) VALUES (?)",
        [trimmedUsername]
      );

      console.log("Created new user with ID:", result.insertId);
      return res.status(201).json({ 
        message: "User created successfully", 
        userId: result.insertId 
      });
    } catch (error) {
      console.error("Database query error:", error);
      return res.status(500).json({ 
        error: "Database error",
        details: error.message 
      });
    } finally {
      // Close the connection
      if (db) {
        await db.end();
      }
    }
  }

  if (req.method === "GET") {
    try {
      const { username } = req.query;

      if (username) {
        // Get specific user by username
        const [rows] = await db.query(
          "SELECT id, username, created_at, updated_at, last_active FROM users WHERE username = ?",
          [username]
        );
        
        if (rows.length === 0) {
          return res.status(404).json({ error: "User not found" });
        }

        return res.status(200).json(rows[0]);
      } else {
        // Get all users ordered by last active, then by creation date
        const [rows] = await db.query(
          "SELECT id, username, created_at, updated_at, last_active FROM users ORDER BY last_active DESC, created_at DESC"
        );
        return res.status(200).json(rows);
      }
    } catch (error) {
      console.error("Database query error:", error);
      return res.status(500).json({ 
        error: "Database error",
        details: error.message 
      });
    } finally {
      // Close the connection
      if (db) {
        await db.end();
      }
    }
  }

  if (req.method === "PATCH") {
    try {
      const { userId, username, newUsername, lastActive } = req.body;

      if (!userId && !username) {
        return res.status(400).json({ error: "userId or username is required" });
      }

      // Handle username update
      if (newUsername) {
        // Validate new username format
        const trimmedUsername = newUsername.trim();
        
        if (trimmedUsername.length < 2) {
          return res.status(400).json({ error: "Username must be at least 2 characters long" });
        }

        if (trimmedUsername.length > 50) {
          return res.status(400).json({ error: "Username must be 50 characters or less" });
        }

        const validUsernameRegex = /^[a-zA-Z0-9\s\-_]+$/;
        if (!validUsernameRegex.test(trimmedUsername)) {
          return res.status(400).json({ error: "Username can only contain letters, numbers, spaces, hyphens, and underscores" });
        }

        // Check if new username already exists
        const [existingUsers] = await db.query(
          "SELECT id FROM users WHERE username = ? AND id != ?",
          [trimmedUsername, userId]
        );

        if (existingUsers.length > 0) {
          return res.status(409).json({ error: "Username already exists" });
        }

        // Update username
        let updateQuery, updateParams;
        if (userId) {
          updateQuery = "UPDATE users SET username = ?, updated_at = NOW() WHERE id = ?";
          updateParams = [trimmedUsername, userId];
        } else {
          updateQuery = "UPDATE users SET username = ?, updated_at = NOW() WHERE username = ?";
          updateParams = [trimmedUsername, username];
        }

        const [result] = await db.query(updateQuery, updateParams);

        if (result.affectedRows === 0) {
          return res.status(404).json({ error: "User not found" });
        }

        // Also update scores table to maintain consistency
        const scoresUpdateQuery = userId 
          ? "UPDATE scores SET player_name = ? WHERE user_id = ?"
          : "UPDATE scores SET player_name = ? WHERE player_name = ?";
        const scoresUpdateParams = userId 
          ? [trimmedUsername, userId]
          : [trimmedUsername, username];

        await db.query(scoresUpdateQuery, scoresUpdateParams);

        return res.status(200).json({ 
          message: "Username updated successfully",
          username: trimmedUsername
        });
      }

      // Handle last active update
      if (lastActive !== undefined) {
        let updateQuery, updateParams;
        if (userId) {
          updateQuery = "UPDATE users SET last_active = NOW() WHERE id = ?";
          updateParams = [userId];
        } else {
          updateQuery = "UPDATE users SET last_active = NOW() WHERE username = ?";
          updateParams = [username];
        }

        const [result] = await db.query(updateQuery, updateParams);

        if (result.affectedRows === 0) {
          return res.status(404).json({ error: "User not found" });
        }

        return res.status(200).json({ 
          message: "Last active updated successfully"
        });
      }

      return res.status(400).json({ error: "No valid update operation specified" });

    } catch (error) {
      console.error("Database query error:", error);
      return res.status(500).json({ 
        error: "Database error",
        details: error.message 
      });
    } finally {
      if (db) {
        await db.end();
      }
    }
  }

  if (req.method === "DELETE") {
    try {
      const { username, userId } = req.body;

      if (!username && !userId) {
        return res.status(400).json({ error: "Username or userId is required" });
      }

      // Build the query based on what's provided
      let deleteQuery;
      let deleteParams;
      
      if (userId) {
        deleteQuery = "DELETE FROM users WHERE id = ?";
        deleteParams = [userId];
      } else {
        deleteQuery = "DELETE FROM users WHERE username = ?";
        deleteParams = [username];
      }

      // First, delete associated scores
      let scoresDeleteQuery;
      let scoresDeleteParams;
      
      if (userId) {
        scoresDeleteQuery = "DELETE FROM scores WHERE user_id = ?";
        scoresDeleteParams = [userId];
      } else {
        scoresDeleteQuery = "DELETE FROM scores WHERE player_name = ?";
        scoresDeleteParams = [username];
      }

      // Delete scores first (foreign key constraint)
      const [scoresResult] = await db.query(scoresDeleteQuery, scoresDeleteParams);
      console.log(`Deleted ${scoresResult.affectedRows} scores for user`);

      // Then delete the user
      const [result] = await db.query(deleteQuery, deleteParams);

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: "User not found" });
      }

      return res.status(200).json({ 
        message: "User and associated data deleted successfully",
        deletedRows: result.affectedRows,
        deletedScores: scoresResult.affectedRows
      });
    } catch (error) {
      console.error("Database query error:", error);
      return res.status(500).json({ 
        error: "Database error",
        details: error.message 
      });
    } finally {
      // Close the connection
      if (db) {
        await db.end();
      }
    }
  }

  res.setHeader("Allow", ["POST", "GET", "PATCH", "DELETE"]);
  res.status(405).end(`Method ${req.method} Not Allowed`);
}