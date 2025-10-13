import { createConnection } from "../../lib/db";

export default async function handler(req, res) {
  let db;
  
  try {
    db = await createConnection();

    if (req.method === "POST") {
      try {
        const { playerName, score, userId, game, difficulty, timeCompleted } = req.body;

        if (!playerName || score === undefined || !game) {
          return res.status(400).json({ error: "Missing required fields: playerName, score, and game" });
        }

        // If userId is provided, use it; otherwise, try to find or create user
        let finalUserId = userId;
        if (!finalUserId && playerName) {
          const [existingUsers] = await db.query(
            "SELECT id FROM users WHERE username = ?",
            [playerName]
          );
          
          if (existingUsers.length > 0) {
            finalUserId = existingUsers[0].id;
          } else {
            // Create new user if doesn't exist
            const [userResult] = await db.query(
              "INSERT INTO users (username, created_at) VALUES (?, NOW())",
              [playerName]
            );
            finalUserId = userResult.insertId;
          }
        }

        // Check if user has a previous score for this game
        const [existingScore] = await db.query(
          "SELECT id, score FROM scores WHERE user_id = ? AND game = ? AND difficulty = ?",
          [finalUserId, game, difficulty || 'normal']
        );

        if (existingScore.length > 0) {
          // User has played this game before
          const currentBest = existingScore[0].score;
          
          if (score > currentBest) {
            // New best score - update existing record
            await db.query(
              "UPDATE scores SET score = ?, time_completed = ?, updated_at = NOW() WHERE id = ?",
              [score, timeCompleted || null, existingScore[0].id]
            );
            
            return res.status(200).json({ 
              message: "New best score saved!", 
              isNewBest: true, 
              previousBest: currentBest,
              newBest: score
            });
          } else {
            // Not a new best score, but still record the attempt
            await db.query(
              "INSERT INTO scores (player_name, score, user_id, game, difficulty, time_completed, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())",
              [playerName, score, finalUserId, game, difficulty || 'normal', timeCompleted || null]
            );
            
            return res.status(200).json({ 
              message: "Score recorded!", 
              isNewBest: false, 
              currentBest: currentBest,
              thisScore: score
            });
          }
        } else {
          // First time playing this game
          await db.query(
            "INSERT INTO scores (player_name, score, user_id, game, difficulty, time_completed, created_at) VALUES (?, ?, ?, ?, ?, ?, NOW())",
            [playerName, score, finalUserId, game, difficulty || 'normal', timeCompleted || null]
          );

          return res.status(200).json({ 
            message: "First score saved!", 
            isNewBest: true, 
            newBest: score
          });
        }
      } catch (error) {
        console.error("Error saving score:", error);
        return res.status(500).json({ error: "Database error", details: error.message });
      }
    }

  if (req.method === "GET") {
    try {
      const { game, difficulty, limit } = req.query;
      
      let query = `
        SELECT 
          u.username,
          s.player_name,
          s.game,
          s.difficulty,
          MAX(s.score) as best_score,
          MAX(s.time_completed) as time_completed,
          MAX(s.updated_at) as updated_at,
          u.id as user_id
        FROM scores s
        LEFT JOIN users u ON s.user_id = u.id
      `;
      
      let params = [];
      let whereConditions = [];
      
      if (game) {
        whereConditions.push('s.game = ?');
        params.push(game);
      }
      
      if (difficulty) {
        whereConditions.push('s.difficulty = ?');
        params.push(difficulty);
      }
      
      if (whereConditions.length > 0) {
        query += ' WHERE ' + whereConditions.join(' AND ');
      }
      
      query += `
        GROUP BY u.id, s.game, s.difficulty
        ORDER BY best_score DESC
        LIMIT ?
      `;
      
      params.push(parseInt(limit) || 10);
      
      const [rows] = await db.query(query, params);

      return res.status(200).json(rows);
    } catch (error) {
      console.error("Error fetching leaderboard:", error);
      return res.status(500).json({ error: "Database error", details: error.message });
    } finally {
      // Don't close connection here, let it be handled at the end
    }
  }

  res.setHeader("Allow", ["POST", "GET"]);
  res.status(405).end(`Method ${req.method} Not Allowed`);
  
  } catch (error) {
    console.error("Database connection error:", error);
    return res.status(500).json({ error: "Database connection failed", details: error.message });
  } finally {
    if (db) {
      try {
        await db.end();
      } catch (err) {
        console.error("Error closing database connection:", err);
      }
    }
  }
}
