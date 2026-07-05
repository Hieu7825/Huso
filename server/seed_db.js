import mongoose from "mongoose";
import dns from "dns";
import https from "https";
import http from "http";
import axios from "axios";
import "dotenv/config";
import Movie from "./models/Movie.js";
import Show from "./models/Show.js";
import Booking from "./models/Booking.js";
import User from "./models/User.js";

// Custom DNS Resolver for api.themoviedb.org to bypass local DNS redirect to localhost
const resolver = new dns.Resolver();
resolver.setServers(["8.8.8.8"]);

const customLookup = (hostname, options, callback) => {
  if (hostname.includes("tmdb") || hostname.includes("themoviedb")) {
    resolver.resolve4(hostname, (err, addresses) => {
      if (err || addresses.length === 0) {
        dns.lookup(hostname, options, callback);
      } else {
        if (options.all) {
          const results = addresses.map(addr => ({ address: addr, family: 4 }));
          callback(null, results);
        } else {
          callback(null, addresses[0], 4);
        }
      }
    });
  } else {
    dns.lookup(hostname, options, callback);
  }
};

const httpsAgent = new https.Agent({ lookup: customLookup });
const httpAgent = new http.Agent({ lookup: customLookup });

axios.defaults.httpsAgent = httpsAgent;
axios.defaults.httpAgent = httpAgent;

const DB_URI = `${process.env.MONGODB_URI}/Huso`;

// Fallback blockbusters list with manually corrected/verified working poster/backdrop paths
const FALLBACK_MOVIES = [
  {
    _id: "27205", // Inception
    title: "Inception",
    overview: "Cobb, a skilled thief who is the absolute best in the dangerous art of extraction, steals valuable secrets from deep within the subconscious during the dream state.",
    poster_path: "/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
    backdrop_path: "/s3TBrRGB1asd8gG2b4m6wF5p861.jpg",
    release_date: "2010-07-15",
    origin_language: "en",
    tagline: "Your mind is the scene of the crime.",
    genres: [{ id: 28, name: "Action" }, { id: 878, name: "Science Fiction" }, { id: 12, name: "Adventure" }],
    casts: [
      { name: "Leonardo DiCaprio", character: "Cobb" },
      { name: "Joseph Gordon-Levitt", character: "Arthur" },
      { name: "Elliot Page", character: "Ariadne" }
    ],
    vote_average: 8.4,
    vote_count: 35700,
    runtime: 148,
    trailer: "YoHD9XEInc0"
  },
  {
    _id: "157336", // Interstellar
    title: "Interstellar",
    overview: "The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.",
    poster_path: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    backdrop_path: "/p15978xys2NuFhl8fevXt41wX7v.jpg",
    release_date: "2014-11-05",
    origin_language: "en",
    tagline: "Mankind was born on Earth. It was never meant to die here.",
    genres: [{ id: 12, name: "Adventure" }, { id: 18, name: "Drama" }, { id: 878, name: "Science Fiction" }],
    casts: [
      { name: "Matthew McConaughey", character: "Cooper" },
      { name: "Anne Hathaway", character: "Brand" },
      { name: "Jessica Chastain", character: "Murph" }
    ],
    vote_average: 8.4,
    vote_count: 34100,
    runtime: 169,
    trailer: "zSWdZVtXT7E"
  },
  {
    _id: "502356", // The Super Mario Bros. Movie
    title: "The Super Mario Bros. Movie",
    overview: "While working underground to fix a water main, Brooklyn plumbers Mario and Luigi are transported down a mysterious pipe and wander into a new world.",
    poster_path: "/qNBAXBIQlnWCMvOa1s32a2T3G4E.jpg",
    backdrop_path: "/9n2tJBPLnsiiJ3tLgEvSmqd8ccY.jpg",
    release_date: "2023-04-05",
    origin_language: "en",
    tagline: "Let's-a go!",
    genres: [{ id: 16, name: "Animation" }, { id: 10751, name: "Family" }, { id: 12, name: "Adventure" }],
    casts: [
      { name: "Chris Pratt", character: "Mario (voice)" },
      { name: "Anya Taylor-Joy", character: "Princess Peach (voice)" },
      { name: "Charlie Day", character: "Luigi (voice)" }
    ],
    vote_average: 7.8,
    vote_count: 8520,
    runtime: 92,
    trailer: "RjNcTBXTk4I"
  },
  {
    _id: "299536", // Avengers: Infinity War
    title: "Avengers: Infinity War",
    overview: "As the Avengers and their allies have continued to protect the world from threats too large for any one hero to handle, a new danger has emerged from the cosmic shadows: Thanos.",
    poster_path: "/7WsyChQLEftFiDOVTGkv3hFpyyt.jpg",
    backdrop_path: "/mDfJG3LC3Dqb67AZ52x3Z0jU0uB.jpg",
    release_date: "2018-04-25",
    origin_language: "en",
    tagline: "An entire universe. Once and for all.",
    genres: [{ id: 28, name: "Action" }, { id: 12, name: "Adventure" }, { id: 878, name: "Science Fiction" }],
    casts: [
      { name: "Robert Downey Jr.", character: "Tony Stark / Iron Man" },
      { name: "Chris Hemsworth", character: "Thor" },
      { name: "Mark Ruffalo", character: "Bruce Banner / Hulk" }
    ],
    vote_average: 8.3,
    vote_count: 28540,
    runtime: 149,
    trailer: "QwievZ1Tx-8"
  },
  {
    _id: "872585", // Oppenheimer
    title: "Oppenheimer",
    overview: "The story of J. Robert Oppenheimer's role in the development of the atomic bomb during World War II.",
    poster_path: "/ptpr0kGAckfQkJeJIt8st5dglvd.jpg",
    backdrop_path: "/fm6ZDHxNh4jOHzPCiiURTYl3Jmu.jpg",
    release_date: "2023-07-19",
    origin_language: "en",
    tagline: "The world forever changes.",
    genres: [{ id: 18, name: "Drama" }, { id: 36, name: "History" }],
    casts: [
      { name: "Cillian Murphy", character: "J. Robert Oppenheimer" },
      { name: "Emily Blunt", character: "Kitty Oppenheimer" },
      { name: "Matt Damon", character: "Leslie Groves" }
    ],
    vote_average: 8.1,
    vote_count: 8900,
    runtime: 180,
    trailer: "uYPbbEGQy0g"
  }
];

const MOCK_USERS = [
  { _id: "user_2tN5cDFg9Hdf8f8sd9fs8d9f", name: "Nguyễn Văn Hùng", email: "hungnv@gmail.com", image: "https://avatar.iran.liara.run/public/boy?username=hung" },
  { _id: "user_2tN6aBEf0Jdf9f9sd0fs9d9f", name: "Trần Thị Lan", email: "lantt@gmail.com", image: "https://avatar.iran.liara.run/public/girl?username=lan" },
  { _id: "user_2tN7bCDg1Kdf0f0sd1fs0d9f", name: "Phạm Minh Hoàng", email: "hoangpm@gmail.com", image: "https://avatar.iran.liara.run/public/boy?username=hoang" },
  { _id: "user_2tN8cEFh2Ldf1f1sd2fs1d9f", name: "Lê Minh Thư", email: "thulm@gmail.com", image: "https://avatar.iran.liara.run/public/girl?username=thu" },
  { _id: "user_2tN9dFGi3Mdf2f2sd3fs2d9f", name: "Đỗ Gia Bảo", email: "baodg@gmail.com", image: "https://avatar.iran.liara.run/public/boy?username=bao" }
];

const SEAT_ROWS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
const SEAT_COLS = [1, 2, 3, 4, 5, 6, 7, 8];

async function seed() {
  try {
    console.log(`Connecting to database at ${DB_URI}...`);
    await mongoose.connect(DB_URI);
    console.log("Connected.");

    // 1. Clear existing data
    console.log("Clearing existing database collections...");
    await Movie.deleteMany({});
    await Show.deleteMany({});
    await Booking.deleteMany({});
    await User.deleteMany({});
    console.log("Cleared databases successfully!");

    // 2. Fetch movies from TMDB API or fallback
    let moviesToInsert = [];
    if (process.env.TMDB_API_KEY && !process.env.TMDB_API_KEY.includes("your_")) {
      try {
        console.log("Fetching now playing movies from TMDB API...");
        const response = await axios.get("https://api.themoviedb.org/3/movie/now_playing?page=1", {
          headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` }
        });

        const tmdbMovies = response.data.results.slice(0, 8);
        console.log(`Found ${tmdbMovies.length} movies. Fetching details, credits and trailers...`);

        for (const m of tmdbMovies) {
          try {
            const [detailsRes, creditsRes, videosRes] = await Promise.all([
              axios.get(`https://api.themoviedb.org/3/movie/${m.id}`, {
                headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` }
              }),
              axios.get(`https://api.themoviedb.org/3/movie/${m.id}/credits`, {
                headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` }
              }),
              axios.get(`https://api.themoviedb.org/3/movie/${m.id}/videos?language=en-US`, {
                headers: { Authorization: `Bearer ${process.env.TMDB_API_KEY}` }
              })
            ]);

            const videos = videosRes.data.results || [];
            const trailerVideo =
              videos.find(v => v.type === "Trailer" && v.site === "YouTube" && v.official === true) ||
              videos.find(v => v.type === "Trailer" && v.site === "YouTube") ||
              videos.find(v => v.type === "Teaser" && v.site === "YouTube");

            moviesToInsert.push({
              _id: String(m.id),
              title: detailsRes.data.title,
              overview: detailsRes.data.overview,
              poster_path: detailsRes.data.poster_path,
              backdrop_path: detailsRes.data.backdrop_path,
              release_date: detailsRes.data.release_date,
              origin_language: detailsRes.data.original_language,
              original_language: detailsRes.data.original_language,
              tagline: detailsRes.data.tagline || "",
              genres: detailsRes.data.genres || [],
              casts: creditsRes.data.cast.slice(0, 10), // Take top 10 cast members
              vote_average: detailsRes.data.vote_average,
              vote_count: detailsRes.data.vote_count,
              runtime: detailsRes.data.runtime || 120,
              trailer: trailerVideo ? trailerVideo.key : null
            });
            console.log(`- Fetched: ${detailsRes.data.title}`);
          } catch (e) {
            console.warn(`Failed fetching details for movie ID ${m.id}, skipping API and using fallback details...`, e.message);
          }
        }
      } catch (err) {
        console.warn("Failed fetching from TMDB API, falling back to mock movies...", err.message);
      }
    }

    if (moviesToInsert.length === 0) {
      console.log("Using fallback movies list...");
      moviesToInsert = FALLBACK_MOVIES;
    }

    // Insert movies
    const moviesCreated = await Movie.insertMany(moviesToInsert);
    console.log(`Seeded ${moviesCreated.length} movies.`);

    // 3. Seed Users
    const usersCreated = await User.insertMany(MOCK_USERS);
    console.log(`Seeded ${usersCreated.length} users.`);

    // 4. Seed Shows
    console.log("Generating calendar showtimes for 45 days...");
    const showsToCreate = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const TIMESLOTS = ["10:00", "13:30", "16:45", "20:00", "22:30"];

    for (let dayOffset = 0; dayOffset < 45; dayOffset++) {
      const showDate = new Date(today);
      showDate.setDate(today.getDate() + dayOffset);
      const dateString = showDate.toISOString().split("T")[0];

      moviesCreated.forEach((movie, movieIdx) => {
        if ((dayOffset + movieIdx) % 5 !== 0) {
          const showtimeCount = 2 + ((dayOffset + movieIdx) % 2);
          for (let i = 0; i < showtimeCount; i++) {
            const timeStr = TIMESLOTS[(movieIdx + dayOffset + i) % TIMESLOTS.length];
            const showDateTime = new Date(`${dateString}T${timeStr}:00`);

            showsToCreate.push({
              movie: movie._id,
              showDateTime: showDateTime,
              showPrice: 10 + ((movieIdx + dayOffset + i) % 5),
              occupiedSeats: {}
            });
          }
        }
      });
    }

    const showsCreated = await Show.insertMany(showsToCreate);
    console.log(`Seeded ${showsCreated.length} showtimes.`);

    // 5. Seed Bookings
    console.log("Seeding random bookings...");
    let bookingsCreatedCount = 0;
    const showsToBook = showsCreated.filter((_, idx) => idx % 3 === 0);

    for (const show of showsToBook) {
      const numBookings = 1 + (Math.floor(Math.random() * 3));
      
      for (let b = 0; b < numBookings; b++) {
        const user = usersCreated[Math.floor(Math.random() * usersCreated.length)];
        const numSeats = 1 + Math.floor(Math.random() * 4);
        const bookedSeats = [];
        
        let attempts = 0;
        while (bookedSeats.length < numSeats && attempts < 50) {
          attempts++;
          const row = SEAT_ROWS[Math.floor(Math.random() * SEAT_ROWS.length)];
          const col = SEAT_COLS[Math.floor(Math.random() * SEAT_COLS.length)];
          const seatId = `${row}${col}`;
          
          if (!show.occupiedSeats[seatId] && !bookedSeats.includes(seatId)) {
            bookedSeats.push(seatId);
          }
        }
        
        if (bookedSeats.length > 0) {
          bookedSeats.forEach(seat => {
            show.occupiedSeats[seat] = user._id;
          });
          
          show.markModified("occupiedSeats");
          
          const amount = show.showPrice * bookedSeats.length;
          const isPaid = Math.random() > 0.15;
          
          await Booking.create({
            user: user._id,
            userName: user.name,
            userEmail: user.email,
            show: show._id,
            amount: amount,
            bookedSeats: bookedSeats,
            isPaid: isPaid,
            paymentLink: isPaid ? null : "https://checkout.stripe.com/mock-payment-link-12345"
          });
          
          bookingsCreatedCount++;
        }
      }
      await show.save();
    }

    console.log(`Seeded ${bookingsCreatedCount} bookings successfully.`);
    console.log("Database seeding completed successfully!");

  } catch (error) {
    console.error("Seeding failed with error:", error);
  } finally {
    await mongoose.disconnect();
    console.log("Disconnected.");
  }
}

seed();
