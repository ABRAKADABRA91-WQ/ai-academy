
const express = require("express");
const Stripe = require("stripe");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

const courses = [
  {
    id: "ai-beginner",
    name: "AI Beginner Course",
    price: 2900,
    currency: "eur"
  },
  {
    id: "ai-pro",
    name: "AI Professional Course",
    price: 5900,
    currency: "eur"
  },
  {
    id: "ai-master",
    name: "AI Master Course",
    price: 9900,
    currency: "eur"
  }
];

app.get("/", (req, res) => {
  res.send("AI Courses Store is ONLINE!");
});

app.get("/courses", (req, res) => {
  res.json(courses);
});

app.post("/create-checkout-session", async (req, res) => {
  try {
    const course = courses.find(c => c.id === req.body.courseId);

    if (!course) {
      return res.status(404).json({
        error: "Course not found"
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "payment",
      line_items: [{
        price_data: {
          currency: course.currency,
          product_data: {
            name: course.name
          },
          unit_amount: course.price
        },
        quantity: 1
      }],
      success_url: process.env.SUCCESS_URL,
      cancel_url: process.env.CANCEL_URL
    });

    res.json({ url: session.url });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Payment could not be started"
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

