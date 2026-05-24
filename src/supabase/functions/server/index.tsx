import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { createClient } from 'jsr:@supabase/supabase-js@2';

const app = new Hono();

// Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// Verification codes store (in production, use a proper cache with TTL)
const verificationCodes = new Map<string, string>();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-c320f424/health", (c) => {
  return c.json({ status: "ok" });
});

// Auth: Send verification code
app.post("/make-server-c320f424/auth/send-verification", async (c) => {
  try {
    const { email } = await c.req.json();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return c.json({ error: 'Invalid email address' }, 400);
    }

    // Generate 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store code temporarily (in production, use Redis with TTL)
    verificationCodes.set(email, code);
    
    // In production, send email here via SendGrid, AWS SES, etc.
    console.log(`Verification code for ${email}: ${code}`);

    return c.json({ 
      success: true, 
      code, // Remove in production
      message: 'Verification code sent' 
    });
  } catch (error) {
    console.error('Send verification error:', error);
    return c.json({ error: 'Failed to send verification code' }, 500);
  }
});

// Auth: Sign up with verification
app.post("/make-server-c320f424/auth/signup", async (c) => {
  try {
    const { email, password, verificationCode } = await c.req.json();

    // Verify code
    const storedCode = verificationCodes.get(email);
    if (!storedCode || storedCode !== verificationCode) {
      return c.json({ error: 'Invalid verification code' }, 400);
    }

    // Clear used code
    verificationCodes.delete(email);

    // Generate random username
    const adjectives = ['Quick', 'Bright', 'Swift', 'Smart', 'Clever', 'Bold', 'Wise', 'Sharp'];
    const nouns = ['Photon', 'Neutron', 'Electron', 'Proton', 'Atom', 'Quark', 'Neutrino', 'Boson'];
    const username = `${adjectives[Math.floor(Math.random() * adjectives.length)]}${nouns[Math.floor(Math.random() * nouns.length)]}${Math.floor(Math.random() * 1000)}`;

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm since we verified via code
    });

    if (authError) {
      console.error('Supabase auth error:', authError);
      return c.json({ error: authError.message }, 400);
    }

    // Store user profile in KV
    const userProfile = {
      id: authData.user.id,
      username,
      email,
      emailVerified: true,
      bio: '',
      interests: [],
      joinedDate: new Date().toISOString(),
    };

    await kv.set(`user:${authData.user.id}`, userProfile);
    await kv.set(`email:${email}`, authData.user.id);

    return c.json({ 
      success: true, 
      user: userProfile 
    });
  } catch (error) {
    console.error('Signup error:', error);
    return c.json({ error: 'Sign up failed' }, 500);
  }
});

// Auth: Login
app.post("/make-server-c320f424/auth/login", async (c) => {
  try {
    const { email, password } = await c.req.json();

    // Authenticate with Supabase
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError) {
      console.error('Login error:', authError);
      return c.json({ error: 'Invalid credentials' }, 401);
    }

    // Get user profile from KV
    const userProfile = await kv.get(`user:${authData.user.id}`);

    if (!userProfile) {
      return c.json({ error: 'User profile not found' }, 404);
    }

    return c.json({ 
      success: true, 
      user: userProfile,
      session: authData.session,
    });
  } catch (error) {
    console.error('Login error:', error);
    return c.json({ error: 'Login failed' }, 500);
  }
});

Deno.serve(app.fetch);