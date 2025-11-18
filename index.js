const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

const app = express();
const port = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.buy0wjg.mongodb.net/?appName=Cluster0`;

// Create a MongoClient
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

// Define collections globally so routes can access them
const coffeesCollection = client.db('coffeeDB').collection('coffees');
const userCollection = client.db('coffeeDB').collection('users');

// Connect to DB immediately (Vercel handles the async nature better this way)
async function connectDB() {
    try {
        await client.connect();
        console.log("Connected to MongoDB!");
    } catch (error) {
        console.error("MongoDB connection error:", error);
    }
}
connectDB();

// --- ROUTES (Moved OUTSIDE the run function) ---

app.get('/coffees', async (req, res) => {
    const result = await coffeesCollection.find().toArray();
    res.send(result);
});

app.get('/coffees/:id', async (req, res) => {
    const id = req.params.id;
    const query = { _id: new ObjectId(id) }
    const result = await coffeesCollection.findOne(query);
    res.send(result);
});

app.post('/coffees', async (req, res) => {
    const newCoffee = req.body;
    console.log(newCoffee);
    const result = await coffeesCollection.insertOne(newCoffee);
    res.send(result);
});

app.put('/coffees/:id', async (req, res) => {
    const id = req.params.id;
    const filter = { _id: new ObjectId(id) }
    const options = { upsert: true };
    const updatedCoffee = req.body;
    const updatedDoc = {
        $set: updatedCoffee
    }
    const result = await coffeesCollection.updateOne(filter, updatedDoc, options);
    res.send(result);
});

app.delete('/coffees/:id', async (req, res) => {
    const id = req.params.id;
    const query = { _id: new ObjectId(id) }
    const result = await coffeesCollection.deleteOne(query);
    res.send(result);
});

// Users related api
app.get('/users', async (req, res) => {
    const cursor = userCollection.find();
    const result = await cursor.toArray();
    res.send(result);
});

app.post('/users', async (req, res) => {
    const newUser = req.body;
    console.log('creating new user', newUser);
    const result = await userCollection.insertOne(newUser);
    res.send(result);
});

app.delete('/users/:id', async (req, res) => {
    const id = req.params.id;
    const query = { _id: new ObjectId(id) };
    const result = await userCollection.deleteOne(query);
    res.send(result);
});

app.patch('/users', async (req, res) => {
    const email = req.body.email;
    const filter = { email }
    const updatedDoc = {
        $set: {
            lastSignInTime: req.body?.lastSignInTime
        }
    }
    const result = await userCollection.updateOne(filter, updatedDoc);
    res.send(result);
});

app.get('/', (req, res) => {
    res.send('Coffee server is getting hotter.')
});

app.listen(port, () => {
    console.log(`Coffee server is running on port ${port}`)
});

// FINAL CRUCIAL FIX: Plural "exports"
module.exports = app;