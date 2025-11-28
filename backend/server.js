import Fastify from "fastify";
import fastifyJwt from "@fastify/jwt";
import fastifyCors from "@fastify/cors";
import fastifyCookie from "@fastify/cookie";
import { join } from "path";
import fastifyStatic from "@fastify/static";
import bcrypt from "bcrypt";
import fs from "fs";

// ----------------------
// FASTIFY SETUP
// ----------------------
const fastify = Fastify({
  logger: false,
});

// ----------------------
// REGISTER PLUGINS
// ----------------------
fastify.register(fastifyCors, {
  origin: "*",
});

fastify.register(fastifyCookie);

fastify.register(fastifyJwt, {
  secret: "supersecret",
});

// ----------------------
// SERVE FRONTEND FILES
// ----------------------
fastify.register(fastifyStatic, {
  root: join(process.cwd(), "../frontend"),
  prefix: "/",
});

// ----------------------
// AUTH MIDDLEWARE
// ----------------------
async function auth(req, reply) {
  try {
    await req.jwtVerify();
  } catch (err) {
    return reply.code(401).send({ error: "Unauthorized" });
  }
}

// ----------------------
// READ DB
// ----------------------
function readDB() {
  return JSON.parse(fs.readFileSync("./db.json", "utf8"));
}

function writeDB(data) {
  fs.writeFileSync("./db.json", JSON.stringify(data, null, 2));
}

// ----------------------
// LOGIN API
// ----------------------
fastify.post("/api/login", async (req, reply) => {
  const { email, password } = req.body;

  const data = readDB();
  const user = data.users.find((u) => u.email === email);

  if (!user) {
    return reply.code(404).send({ error: "User not found" });
  }

  const match = await bcrypt.compare(password, user.password);

  if (!match) {
    return reply.code(401).send({ error: "Invalid password" });
  }

  const token = fastify.jwt.sign({ id: user.id, email: user.email });

  return reply.send({
    message: "Login successful",
    token,
    isAdmin: user.isAdmin,
  });
});

// ----------------------
// PUBLIC RESUME
// ----------------------
fastify.get("/api/resume/public", async (req, reply) => {
  const data = readDB();
  return reply.send({
    name: data.resume.name,
    title: data.resume.title,
    skills: data.resume.skills,
    projects: data.resume.projects.slice(0, 2), // only 2 public projects
  });
});

// ----------------------
// PROTECTED FULL RESUME
// ----------------------
fastify.get("/api/resume/full", { preHandler: auth }, async (req, reply) => {
  const data = readDB();
  return reply.send(data.resume);
});

// ----------------------
// SERVER START
// ----------------------
const start = async () => {
  try {
    await fastify.listen({ port: 4000, host: "0.0.0.0" });
    console.log("Backend running at: http://localhost:4000");
  } catch (err) {
    console.error("Startup error:", err);
    process.exit(1);
  }
};

start();
