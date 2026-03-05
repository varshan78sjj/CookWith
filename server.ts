import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

const app = express();
const PORT = 3000;
const DB_PATH = "recipes.db";


const db = new Database(DB_PATH);


db.exec(`
  CREATE TABLE IF NOT EXISTS recipes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    continent TEXT,
    country_state TEXT,
    cuisine TEXT,
    title TEXT,
    url TEXT,
    rating REAL,
    prep_time INTEGER,
    cook_time INTEGER,
    total_time INTEGER,
    description TEXT,
    ingredients TEXT,
    instructions TEXT,
    nutrients TEXT,
    serves TEXT
  )
`);


function seedDatabase() {
  const count = db.prepare("SELECT COUNT(*) as count FROM recipes").get() as { count: number };
  if (count.count > 0) return;

  try {
    const rawData = fs.readFileSync("recipes.json", "utf-8");
    const recipes = JSON.parse(rawData);

    const insert = db.prepare(`
      INSERT INTO recipes (continent, country_state, cuisine, title, url, rating, prep_time, cook_time, total_time, description, ingredients, instructions, nutrients, serves)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const transaction = db.transaction((recipes) => {
      for (const recipe of recipes) {
        const parseNum = (val: any) => {
          if (val === "NaN" || val === null || val === undefined || isNaN(Number(val))) return null;
          return Number(val);
        };

        insert.run(
          recipe.Contient || null,
          recipe.Country_State || null,
          recipe.cuisine || null,
          recipe.title || null,
          recipe.URL || null,
          parseNum(recipe.rating),
          parseNum(recipe.prep_time),
          parseNum(recipe.cook_time),
          parseNum(recipe.total_time),
          recipe.description || null,
          JSON.stringify(recipe.ingredients || []),
          JSON.stringify(recipe.instructions || []),
          JSON.stringify(recipe.nutrients || {}),
          recipe.serves || null
        );
      }
    });

    transaction(recipes);
    console.log("Database seeded successfully.");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}

seedDatabase();

app.use(express.json());

// Get Recipies 
app.get("/api/recipes", (req, res) => {
  console.log("GET /api/recipes", req.query);
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const offset = (page - 1) * limit;

  const total = (db.prepare("SELECT COUNT(*) as count FROM recipes").get() as { count: number }).count;
  const recipes = db.prepare(`
    SELECT * FROM recipes 
    ORDER BY rating DESC 
    LIMIT ? OFFSET ?
  `).all(limit, offset);

  res.json({
    page,
    limit,
    total,
    data: recipes.map((r: any) => ({
      ...r,
      ingredients: typeof r.ingredients === 'string' ? JSON.parse(r.ingredients) : r.ingredients,
      instructions: typeof r.instructions === 'string' ? JSON.parse(r.instructions) : r.instructions,
      nutrients: typeof r.nutrients === 'string' ? JSON.parse(r.nutrients) : r.nutrients
    }))
  });
});

// Search Recipies
app.get("/api/recipes/search", (req, res) => {
  console.log("GET /api/recipes/search", req.query);
  const { calories, title, cuisine, total_time, rating } = req.query;
  
  let query = "SELECT * FROM recipes WHERE 1=1";
  const params: any[] = [];

  if (title) {
    query += " AND title LIKE ?";
    params.push(`%${title}%`);
  }

  if (cuisine) {
    query += " AND cuisine = ?";
    params.push(cuisine);
  }

  // Filters
  const addNumericFilter = (field: string, value: string) => {
    const match = value.match(/^([<>]=?|=)(.+)$/);
    if (match) {
      const op = match[1];
      const num = parseFloat(match[2]);
      if (!isNaN(num)) {
        query += ` AND ${field} ${op} ?`;
        params.push(num);
      }
    } else {
      const num = parseFloat(value);
      if (!isNaN(num)) {
        query += ` AND ${field} = ?`;
        params.push(num);
      }
    }
  };

  if (total_time) addNumericFilter("total_time", total_time as string);
  if (rating) addNumericFilter("rating", rating as string);


  
  let recipes = db.prepare(query).all(...params) as any[];

  if (calories) {
    const match = (calories as string).match(/^([<>]=?|=)(.+)$/);
    if (match) {
      const op = match[1];
      const val = parseFloat(match[2]);
      
      recipes = recipes.filter(r => {
        const nutrients = JSON.parse(r.nutrients);
        const calStr = nutrients.calories || "";
        const calNum = parseFloat(calStr.replace(/[^\d.]/g, ''));
        if (isNaN(calNum)) return false;
        
        switch(op) {
          case ">": return calNum > val;
          case ">=": return calNum >= val;
          case "<": return calNum < val;
          case "<=": return calNum <= val;
          case "=": return calNum === val;
          default: return false;
        }
      });
    }
  }

  res.json({
    data: recipes.map((r: any) => ({
      ...r,
      ingredients: typeof r.ingredients === 'string' ? JSON.parse(r.ingredients) : r.ingredients,
      instructions: typeof r.instructions === 'string' ? JSON.parse(r.instructions) : r.instructions,
      nutrients: typeof r.nutrients === 'string' ? JSON.parse(r.nutrients) : r.nutrients
    }))
  });
});

async function startServer() {
  console.log("Starting server in mode:", process.env.NODE_ENV || "development");
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
