const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const axios = require("axios");

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

/* ================= HEALTH API ================= */
app.get("/health", (req, res) => {
  return res.status(200).json({
    is_success: true,
    official_email: process.env.EMAIL
  });
});

/* ================= BFHL API ================= */
app.post("/bfhl", async (req, res) => {
  try {
    const body = req.body;

    if (!body || Object.keys(body).length === 0) {
      return res.status(400).json({
        is_success: false,
        official_email: process.env.EMAIL,
        error: "Empty request body"
      });
    }

    const keys = Object.keys(body);

    if (keys.length !== 1) {
      return res.status(400).json({
        is_success: false,
        official_email: process.env.EMAIL,
        error: "Only one key allowed"
      });
    }

    const key = keys[0];
    const value = body[key];

    let result;

    switch (key) {
      case "fibonacci":
        result = fibonacci(value);
        break;

      case "prime":
        result = getPrimes(value);
        break;

      case "lcm":
        result = lcmArray(value);
        break;

      case "hcf":
        result = hcfArray(value);
        break;

      case "AI":
        return await handleAI(value, res);

      default:
        return res.status(400).json({
          is_success: false,
          official_email: process.env.EMAIL,
          error: "Invalid key"
        });
    }

    return res.status(200).json({
      is_success: true,
      official_email: process.env.EMAIL,
      data: result
    });

  } catch (err) {
    console.error(err.message);

    return res.status(500).json({
      is_success: false,
      official_email: process.env.EMAIL,
      error: "Server error"
    });
  }
});

/* ================= FUNCTIONS ================= */

// Fibonacci
function fibonacci(n) {
  if (typeof n !== "number" || n < 0) {
    throw new Error("Invalid fibonacci input");
  }

  if (n === 0) return [];
  if (n === 1) return [0];

  let arr = [0, 1];

  for (let i = 2; i < n; i++) {
    arr.push(arr[i - 1] + arr[i - 2]);
  }

  return arr;
}

// Prime
function isPrime(num) {
  if (num < 2) return false;

  for (let i = 2; i <= Math.sqrt(num); i++) {
    if (num % i === 0) return false;
  }

  return true;
}

function getPrimes(arr) {
  if (!Array.isArray(arr)) {
    throw new Error("Prime input must be array");
  }

  return arr.filter(isPrime);
}

// HCF
function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}

function hcfArray(arr) {
  if (!Array.isArray(arr) || arr.length === 0) {
    throw new Error("HCF input must be non-empty array");
  }

  return arr.reduce((acc, val) => gcd(acc, val));
}

// LCM
function lcm(a, b) {
  return (a * b) / gcd(a, b);
}

function lcmArray(arr) {
  if (!Array.isArray(arr) || arr.length === 0) {
    throw new Error("LCM input must be non-empty array");
  }

  return arr.reduce((acc, val) => lcm(acc, val));
}

/* ================= GEMINI AI ================= */
async function handleAI(question, res) {
  try {
    if (typeof question !== "string" || question.trim() === "") {
      return res.status(400).json({
        is_success: false,
        official_email: process.env.EMAIL,
        error: "Question must be a valid string"
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        is_success: false,
        official_email: process.env.EMAIL,
        error: "Gemini API key missing"
      });
    }

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        contents: [
          {
            parts: [
              {
                text: `Answer this in one word only: ${question}`
              }
            ]
          }
        ]
      },
      {
        headers: {
          "Content-Type": "application/json"
        }
      }
    );

    const answer =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text || "No answer";

    return res.status(200).json({
      is_success: true,
      official_email: process.env.EMAIL,
      data: answer.trim()
    });

  } catch (error) {
    console.error("Gemini Error:", error.response?.data || error.message);

    return res.status(500).json({
      is_success: false,
      official_email: process.env.EMAIL,
      error: "AI service failed"
    });
  }
}

/* ================= SERVER ================= */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});