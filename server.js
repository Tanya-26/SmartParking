
const express = require("express");
const nodemailer = require("nodemailer");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());
app.use(cors());

// ----------------------
// MONGO CONNECTION
// ----------------------
mongoose.connect("mongodb://127.0.0.1:27017/smartParking")
    .then(() => console.log("✅ MongoDB Connected"))
    .catch(err => console.log("❌ MongoDB Error:", err));


// ----------------------
// SLOT MODEL
// ----------------------
const slotSchema = new mongoose.Schema({
    slotNo: Number,
    status: { type: String, default: "free" },
    bookedBy: { type: String, default: "" }
});
const Slot = mongoose.model("Slot", slotSchema);


// ----------------------
// TEMPORARY OTP STORE
// ----------------------
let otpStore = {};


// ----------------------
// SEND OTP
// ----------------------
app.post("/send-otp", async (req, res) => {
    const { email } = req.body;
    if (!email) return res.json({ success: false, message: "Email required" });

    const otp = Math.floor(100000 + Math.random() * 900000);
    otpStore[email] = otp;

    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: "maheshwaritanya559@gmail.com",
            pass: "cbbe dpgs xtza qcsh"
        }
    });

    try {
        await transporter.sendMail({
            from: "maheshwaritanya559@gmail.com",
            to: email,
            subject: "Smart Parking System OTP",
            text: `Your OTP is ${otp}`
        });
        res.json({ success: true, message: "OTP sent successfully" });
    } catch (err) {
        res.json({ success: false, message: "Failed to send OTP" });
    }
});


// ----------------------
// VERIFY OTP
// ----------------------
app.post("/verify-otp", (req, res) => {
    const { email, otp } = req.body;

    if (otpStore[email] && otpStore[email].toString() === otp.toString()) {
        delete otpStore[email];
        return res.json({ success: true, message: "OTP verified!" });
    }

    res.json({ success: false, message: "Invalid OTP" });
});


// ----------------------
// GET ALL SLOTS
// ----------------------
app.get("/slots", async (req, res) => {
    const slots = await Slot.find();
    res.json(slots);
});


// ----------------------
// BOOK SLOT
// ----------------------
app.post("/book-slot", async (req, res) => {
    const { email, slotNo } = req.body;

    if (!email) return res.json({ success: false, message: "Login required" });

    const slot = await Slot.findOne({ slotNo });

    if (!slot) return res.json({ success: false, message: "Invalid slot" });
    if (slot.status === "booked")
        return res.json({ success: false, message: "Slot already booked" });

    slot.status = "booked";
    slot.bookedBy = email;
    await slot.save();

    res.json({ success: true, message: `Slot ${slotNo} booked successfully` });
});


// ----------------------
// RESET ALL SLOTS
// ----------------------
app.get("/reset-slots", async (req, res) => {
    await Slot.updateMany({}, { status: "free", bookedBy: "" });
    res.json({ success: true, message: "All slots reset" });
});


// ----------------------
// ESP8266 ACCESS API
// ----------------------
app.get("/access", async (req, res) => {
    const { email } = req.query;

    const slot = await Slot.findOne({ bookedBy: email });
    if (!slot) return res.json({ access: false });

    res.json({ access: true, slotNo: slot.slotNo });
});


// ----------------------
// CREATE 8 SLOTS (RUN ONCE)
// ----------------------
app.get("/create-slots", async (req, res) => {
    for (let i = 1; i <= 8; i++) {
        await Slot.create({ slotNo: i });
    }
    res.send("Slots created");
});


// ----------------------
// START SERVER
// ----------------------
app.listen(3000, () => console.log("🚀 Server running on port 3000"));
