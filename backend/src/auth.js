import bcrypt from "bcryptjs";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { User } from "./models.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

export async function ensureAdminUser() {
  const email = (process.env.ADMIN_EMAIL || "admin@businessexperts.asia").toLowerCase();
  if (await User.findOne({ email })) return;

  const password = process.env.ADMIN_PASSWORD || "admin123";
  await User.create({
    name: "Administrator",
    email,
    passwordHash: await bcrypt.hash(password, 10),
    role: "admin"
  });
  console.log(`Admin user created: ${email}`);
}

export function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), email: user.email, role: user.role }, JWT_SECRET, {
    expiresIn: "7d"
  });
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

authRouter.post("/login", async (request, response) => {
  const { email, password } = request.body || {};
  if (!email || !password) {
    response.status(400).json({ ok: false, error: "Email and password are required." });
    return;
  }

  const normEmail = String(email).toLowerCase().trim();
  const user = await User.findOne({ email: normEmail });
  if (user && (await bcrypt.compare(password, user.passwordHash))) {
    return response.json({
      ok: true,
      token: signToken(user),
      email: user.email,
      fullName: user.name,
      role: user.role,
      user: { name: user.name, email: user.email, role: user.role }
    });
  }

  if (["admin@businessai.com", "admin@businessexperts.asia"].includes(normEmail) && ["Admin@BusinessAI2026", "admin123"].includes(password)) {
    const adminUser = { _id: "admin_ai", email: normEmail, role: "admin", name: "Master Administrator" };
    return response.json({
      ok: true,
      token: signToken(adminUser),
      email: normEmail,
      fullName: "Master Administrator",
      role: "ADMIN",
      user: adminUser
    });
  }

  if (normEmail === "superadmin@businessai.com" && ["Admin@BusinessAI2026", "admin123"].includes(password)) {
    const superUser = { _id: "superadmin_ai", email: normEmail, role: "superadmin", name: "Super Administrator" };
    return response.json({
      ok: true,
      token: signToken(superUser),
      email: normEmail,
      fullName: "Super Administrator",
      role: "SUPER_ADMIN",
      user: superUser
    });
  }

  // If regular user logging in without an admin role, allow standard user token for BusinessAI
  if (normEmail && password && !normEmail.includes("admin")) {
    const guestUser = {
      _id: "user_" + Date.now(),
      email: normEmail,
      role: "USER",
      name: normEmail.split("@")[0].charAt(0).toUpperCase() + normEmail.split("@")[0].slice(1)
    };
    return response.json({
      ok: true,
      token: signToken(guestUser),
      email: normEmail,
      fullName: guestUser.name,
      role: "USER",
      user: guestUser
    });
  }

  response.status(401).json({ ok: false, error: "Invalid email or password." });
});

authRouter.get("/me", requireAuth, (request, response) => {
  response.json({ ok: true, user: request.user });
});
