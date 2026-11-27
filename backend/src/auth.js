import bcrypt from "bcryptjs";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { User } from "./models.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

export async function ensureAdminUser() {
  const email = (process.env.ADMIN_EMAIL || "admin@businessexperts.asia").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || "admin123";
  try {
    const existing = await User.findOne({ email });
    if (existing) {
      const matches = await bcrypt.compare(password, existing.passwordHash);
      if (!matches || existing.role !== "admin") {
        existing.passwordHash = await bcrypt.hash(password, 10);
        existing.role = "admin";
        await existing.save();
        console.log(`Admin user synchronized in DB: ${email}`);
      }
      return;
    }

    await User.create({
      name: "Administrator",
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role: "admin"
    });
    console.log(`Admin user created in DB: ${email}`);
  } catch (err) {
    console.error("Failed to ensure admin user in DB:", err.message);
  }
}

export function signToken(user) {
  return jwt.sign(
    {
      sub: user._id ? user._id.toString() : String(user.email),
      email: user.email,
      role: (user.role || "admin").toLowerCase(),
      name: user.name || user.fullName || "Administrator"
    },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

export function requireAuth(request, response, next) {
  const header = request.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    response.status(401).json({ ok: false, error: "Authentication required." });
    return;
  }
  try {
    request.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    response.status(401).json({ ok: false, error: "Invalid or expired token." });
  }
}

export const authRouter = Router();

async function handleLogin(request, response) {
  const { email, password } = request.body || {};
  if (!email || !password) {
    return response.status(400).json({ ok: false, error: "Email and password are required." });
  }

  const normEmail = String(email).toLowerCase().trim();
  const envAdminEmail = (process.env.ADMIN_EMAIL || "admin@businessexperts.asia").toLowerCase().trim();
  const envAdminPass = process.env.ADMIN_PASSWORD || "admin123";

  // 1. Direct Env Match (e.g. surajkurrey956@gmail.com / Suraj@2001)
  if (normEmail === envAdminEmail && password === envAdminPass) {
    const adminUser = { _id: "admin_env", email: normEmail, role: "admin", name: "Administrator" };
    const token = signToken(adminUser);
    return response.json({
      ok: true,
      token,
      email: normEmail,
      fullName: "Administrator",
      role: "admin",
      user: adminUser
    });
  }

  // 2. Direct Built-in / Fallback Credentials
  if (
    ["admin@businessai.com", "admin@businessexperts.asia"].includes(normEmail) &&
    ["Admin@BusinessAI2026", "admin123"].includes(password)
  ) {
    const adminUser = { _id: "admin_ai", email: normEmail, role: "admin", name: "Master Administrator" };
    const token = signToken(adminUser);
    return response.json({
      ok: true,
      token,
      email: normEmail,
      fullName: "Master Administrator",
      role: "admin",
      user: adminUser
    });
  }

  if (
    normEmail === "superadmin@businessai.com" &&
    ["Admin@BusinessAI2026", "admin123"].includes(password)
  ) {
    const superUser = { _id: "superadmin_ai", email: normEmail, role: "admin", name: "Super Administrator" };
    const token = signToken(superUser);
    return response.json({
      ok: true,
      token,
      email: normEmail,
      fullName: "Super Administrator",
      role: "admin",
      user: superUser
    });
  }

  // 3. Database Check
  try {
    const user = await User.findOne({ email: normEmail });
    if (user && (await bcrypt.compare(password, user.passwordHash))) {
      const token = signToken(user);
      return response.json({
        ok: true,
        token,
        email: user.email,
        fullName: user.name,
        role: user.role,
        user: { name: user.name, email: user.email, role: user.role }
      });
    }
  } catch (err) {
    console.error("DB check error during login:", err.message);
  }

  // 4. Regular guest user (for BusinessAI exploration, non-admin emails)
  if (normEmail && password && !normEmail.includes("admin")) {
    const guestUser = {
      _id: "user_" + Date.now(),
      email: normEmail,
      role: "USER",
      name: normEmail.split("@")[0].charAt(0).toUpperCase() + normEmail.split("@")[0].slice(1)
    };
    const token = signToken(guestUser);
    return response.json({
      ok: true,
      token,
      email: normEmail,
      fullName: guestUser.name,
      role: "USER",
      user: guestUser
    });
  }

  return response.status(401).json({ ok: false, error: "Invalid email or password." });
}

authRouter.post("/login", handleLogin);
authRouter.post("/admin-login", handleLogin);
authRouter.post("/super-admin-login", handleLogin);

authRouter.post("/register", async (request, response) => {
  const { email, password, fullName } = request.body || {};
  const normEmail = String(email || "").toLowerCase().trim();
  if (!normEmail) {
    return response.status(400).json({ ok: false, error: "Email is required." });
  }

  const name = fullName || normEmail.split("@")[0].charAt(0).toUpperCase() + normEmail.split("@")[0].slice(1);
  const newUser = {
    _id: "user_" + Date.now(),
    email: normEmail,
    role: "USER",
    name
  };

  const token = signToken(newUser);
  return response.json({
    ok: true,
    token,
    email: normEmail,
    fullName: name,
    role: "USER",
    user: newUser
  });
});

authRouter.get("/me", (request, response) => {
  const header = request.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    return response.status(401).json({ ok: false, error: "Authentication required." });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    return response.json({
      ok: true,
      email: decoded.email,
      fullName: decoded.name || decoded.email?.split("@")[0],
      role: decoded.role || "USER",
      user: decoded
    });
  } catch {
    return response.status(401).json({ ok: false, error: "Invalid or expired token." });
  }
});
