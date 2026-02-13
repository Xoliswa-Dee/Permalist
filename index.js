import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

const db = new pg.Client({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

db.connect();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");


//Home
app.get("/", async(req, res) => {
    try{
        const categories = await db.query("SELECT * FROM categories ORDER BY name");

        const items =await db.query(`
      SELECT items.id, items.title, categories.name
      FROM items
      JOIN categories ON items.category_id = categories.id
      ORDER BY categories.name, items.id
    `);

        res.render("index.ejs", {
            categories: categories.rows,
            items: items.rows,
        });
    }catch (err) {
        console.log(err);
    }
});

//add an item
app.post("/add", async(req,res) => {
    const {newItem, categoryId} = req.body;

    try{
        await db.query("INSERT INTO items (title, category_id) VALUES ($1, $2)", [newItem, categoryId]);
        res.redirect("/");
    }catch (err) {
        console.log(err);
    }
});

//delete an item
app.post("/check", async(req,res) => {
    const itemId = req.body.checkbox;

    try{
        await db.query("DELETE FROM items WHERE id=$1", [itemId]);
        res.redirect("/");
    }catch (err) {
        console.log(err);
    }
});

app.listen (port, () =>{
    console.log(`Server running on port ${port}`);
});


