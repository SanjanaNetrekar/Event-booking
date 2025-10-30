const express = require("express");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
app.use(express.json());


const uri = "mongodb+srv://sanjananetrekar28:sanjana%402804@cluster0.utrfm.mongodb.net/SynergiaDB?retryWrites=true&w=majority";


let db;
MongoClient.connect(uri)
  .then(client => {
    console.log("✅ MongoDB connected successfully");
    db = client.db("SynergiaDB"); 
  })
  .catch(err => console.error("MongoDB connection failed:", err));



// Get all bookings
app.get("/api/bookings", async (req, res) => {
  try {
    const bookings = await db.collection("book").find().toArray();
    res.status(200).json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Error fetching bookings", error: err });
  }
});

//  Create a new booking
app.post("/api/bookings", async (req, res) => {
  const { name, email, event, ticketType } = req.body;
  if (!name || !email || !event) {
    return res.status(400).json({ message: "Name, email, and event are required" });
  }

  const newBooking = {
    name,
    email,
    event,
    ticketType,
    createdAt: new Date()
  };

  try {
    const result = await db.collection("book").insertOne(newBooking);
    res.status(201).json({ message: "Booking created successfully", id: result.insertedId });
  } catch (err) {
    res.status(500).json({ message: "Error creating booking", error: err });
  }
});

// Get booking by ID
app.get("/api/bookings/:id", async (req, res) => {
  try {
    const booking = await db.collection("book").findOne({ _id: new ObjectId(req.params.id) });
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    res.status(200).json(booking);
  } catch (err) {
    res.status(500).json({ message: "Error fetching booking", error: err });
  }
});

//  Update booking by ID
app.put("/api/bookings/:id", async (req, res) => {
  try {
    const updatedData = req.body;
    const result = await db.collection("book").updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: updatedData }
    );
    if (result.matchedCount === 0) return res.status(404).json({ message: "Booking not found" });
    res.status(200).json({ message: "Booking updated successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error updating booking", error: err });
  }
});

// Delete booking
app.delete("/api/bookings/:id", async (req, res) => {
  try {
    const result = await db.collection("book").deleteOne({ _id: new ObjectId(req.params.id) });
    if (result.deletedCount === 0) return res.status(404).json({ message: "Booking not found" });
    res.status(200).json({ message: "Booking deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting booking", error: err });
  }
});

//  Search booking by email
app.get("/api/bookings/search", async (req, res) => {
  try {
    const { email } = req.query;

    if (!email) {
      return res.status(400).json({ message: "Please provide an email to search." });
    }

    const results = await db.collection("book").find({ email: email }).toArray();

    if (results.length === 0) {
      return res.status(404).json({ message: "No bookings found for this email." });
    }

    res.status(200).json(results);
  } catch (err) {
    res.status(500).json({ message: "Error searching bookings", error: err.message });
  }
});


// Filter bookings by event
app.get("/api/bookings/filter", async (req, res) => {
  try {
    const { event } = req.query;

    if (!event) {
      return res.status(400).json({ message: "Please provide an event name to filter." });
    }

    const results = await db.collection("book").find({ event: event }).toArray();

    if (results.length === 0) {
      return res.status(404).json({ message: "No bookings found for this event." });
    }

    res.status(200).json(results);
  } catch (err) {
    res.status(500).json({ message: "Error filtering bookings", error: err.message });
  }
});



app.listen(3000, () => {
  console.log(" Server is running on http://localhost:3000");
});
