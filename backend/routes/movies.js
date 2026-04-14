// routes/movies.js
const router = require("express").Router();

const movies = [
  {
    id: 1,
    name: "Oppenheimer",
    showtimes: ["10:30 AM", "1:45 PM", "4:15 PM"]
  }
];

// Browse Movies
router.get("/", (req, res) => {
  res.json(movies);
});

// View Showtimes
router.get("/:id", (req, res) => {
  const movie = movies.find(m => m.id == req.params.id);
  res.json(movie);
});

module.exports = router;