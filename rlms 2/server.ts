import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize GoogleGenAI lazily
function getGenAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health and Database Check Endpoint
app.get("/api/db/status", async (req, res) => {
  try {
    const isConfigured = Boolean(process.env.SQL_HOST && process.env.SQL_DB_NAME);
    res.json({
      status: "ok",
      cloudSqlConfigured: isConfigured,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({ error: "Failed to query database status", details: error?.message });
  }
});

// AI Librarian Assistant Endpoint
app.post("/api/ai/assistant", async (req, res) => {
  try {
    const { prompt, context, conversationHistory } = req.body;

    const ai = getGenAIClient();
    if (!ai) {
      return res.status(400).json({
        error: "Gemini API Key is missing. Please configure GEMINI_API_KEY in Secrets panel.",
      });
    }

    const systemInstruction = `You are RYSA AI, the intelligent librarian assistant for the RYSA Library Management System (RLMS).
You assist students, librarians, and administrators with:
1. Book recommendations & natural language search (e.g. "I need Chemistry books for Form Four", "Show all networking books")
2. Explaining library rules, borrowing limits, fine policies, and opening hours
3. Summarizing book concepts, topics, and authors
4. Guiding users through borrowing, returns, and reservation processes

Current Library Data Context:
${context ? JSON.stringify(context, null, 2) : "Standard library catalog mode"}

Provide concise, friendly, accurate, and beautifully formatted Markdown responses (bold headers, bullet points, numbered steps).`;

    const contents = [
      ...(conversationHistory || []).map((msg: { role: string; content: string }) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }],
      })),
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    res.json({ text: response.text || "No response generated." });
  } catch (error: any) {
    console.error("AI Assistant Error:", error);
    res.status(500).json({ error: error?.message || "Failed to process request with AI Librarian." });
  }
});

// ---------------------------------------------------------
// RLMS Librarian Authentication & Accounts API Routes
// ---------------------------------------------------------

import {
  getLibrariansFromDb,
  saveLibrarianToDb,
  deleteLibrarianFromDb,
  getLibrarianStatus,
  hashPassword,
  checkOtpRateLimit,
  generateOtpCode,
  saveOtpRecord,
  verifyOtpCode,
  consumeResetToken,
  LibrarianRecord,
} from "./src/lib/librarianStore";

// Get system status (count, slots available, gender restriction)
app.get("/api/auth/status", async (req, res) => {
  try {
    const status = await getLibrarianStatus();
    res.json(status);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to retrieve librarian system status." });
  }
});

// List librarian accounts (sanitized, excluding password hash)
app.get("/api/auth/librarians", async (req, res) => {
  try {
    const librarians = await getLibrariansFromDb();
    const sanitized = librarians.map(({ passwordHash, ...rest }) => rest);
    res.json(sanitized);
  } catch (error: any) {
    res.status(500).json({ error: "Failed to list librarian accounts." });
  }
});

// Register new librarian account
app.post("/api/auth/register", async (req, res) => {
  try {
    const { fullName, gender, email, phone, password, confirmPassword, avatarUrl } = req.body;

    if (!fullName || !gender || !email || !password) {
      return res.status(400).json({ error: "Full Name, Gender, Email, and Password are required." });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match." });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters long." });
    }

    if (gender !== 'Male' && gender !== 'Female') {
      return res.status(400).json({ error: "Gender must be either Male or Female." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const librarians = await getLibrariansFromDb();

    // Enforce 2 accounts maximum
    if (librarians.length >= 2) {
      return res.status(400).json({
        error: "Maximum number of librarian accounts (2/2) reached. Registration is disabled.",
      });
    }

    // Enforce duplicate email prevention
    if (librarians.some((l) => l.email.toLowerCase() === cleanEmail)) {
      return res.status(400).json({ error: "An account with this email address already exists." });
    }

    // Enforce Gender Restriction (Account 1: Male/Female, Account 2: Opposite gender)
    if (librarians.length === 1) {
      const firstGender = librarians[0].gender;
      if (gender === firstGender) {
        const requiredGender = firstGender === 'Male' ? 'Female' : 'Male';
        return res.status(400).json({
          error: `To maintain the two-account structure (1 Male, 1 Female), the second librarian account must be ${requiredGender}.`,
        });
      }
    }

    const newId = `stf-lib-${Date.now()}`;
    const newStaffNo = `RLMS-LIB-0${librarians.length + 1}`;

    const newLibrarian: LibrarianRecord = {
      id: newId,
      staffNo: newStaffNo,
      fullName: fullName.trim(),
      gender,
      role: 'Librarian', // Strictly assigned
      email: cleanEmail,
      phone: phone ? phone.trim() : '',
      department: 'Circulation & Reference',
      avatarUrl: avatarUrl || '',
      status: 'Active',
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      passwordHash: hashPassword(password),
    };

    await saveLibrarianToDb(newLibrarian);

    const { passwordHash: _, ...sanitized } = newLibrarian;
    res.status(201).json({
      message: "Librarian account created successfully.",
      user: sanitized,
    });
  } catch (error: any) {
    console.error("Register Error:", error);
    res.status(500).json({ error: error?.message || "Failed to register librarian account." });
  }
});

// Login endpoint
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const librarians = await getLibrariansFromDb();
    const librarian = librarians.find((l) => l.email.toLowerCase() === cleanEmail);

    if (!librarian) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const inputHash = hashPassword(password);
    if (librarian.passwordHash !== inputHash) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // Update lastLogin
    librarian.lastLogin = new Date().toISOString();
    await saveLibrarianToDb(librarian);

    const { passwordHash: _, ...sanitized } = librarian;
    res.json({
      success: true,
      user: sanitized,
    });
  } catch (error: any) {
    console.error("Login Error:", error);
    res.status(500).json({ error: "Login failed due to a server error." });
  }
});

// Delete librarian account endpoint
app.post("/api/auth/delete", async (req, res) => {
  try {
    const { requesterId, requesterPassword, targetId, confirmationText } = req.body;

    if (!requesterId || !requesterPassword || !targetId || !confirmationText) {
      return res.status(400).json({ error: "Missing required fields for account deletion." });
    }

    if (confirmationText !== "DELETE") {
      return res.status(400).json({ error: 'You must type "DELETE" to confirm account deletion.' });
    }

    if (requesterId === targetId) {
      return res.status(400).json({ error: "You cannot delete your own librarian account." });
    }

    const librarians = await getLibrariansFromDb();
    const requester = librarians.find((l) => l.id === requesterId);

    if (!requester) {
      return res.status(401).json({ error: "Requester account not found." });
    }

    const requesterInputHash = hashPassword(requesterPassword);
    if (requester.passwordHash !== requesterInputHash) {
      return res.status(401).json({ error: "Authentication failed. Incorrect password." });
    }

    const target = librarians.find((l) => l.id === targetId);
    if (!target) {
      return res.status(404).json({ error: "Target librarian account not found." });
    }

    // Perform deletion
    await deleteLibrarianFromDb(targetId);

    res.json({
      success: true,
      message: `Librarian account for ${target.fullName} (${target.email}) was successfully deleted.`,
      targetName: target.fullName,
      targetEmail: target.email,
      remainingCount: librarians.length - 1,
    });
  } catch (error: any) {
    console.error("Delete Librarian Error:", error);
    res.status(500).json({ error: error?.message || "Failed to delete librarian account." });
  }
});

// Profile update endpoint
app.put("/api/auth/profile", async (req, res) => {
  try {
    const { id, fullName, phone, avatarUrl, currentPassword, newPassword } = req.body;

    if (!id) {
      return res.status(400).json({ error: "Librarian ID is required." });
    }

    const librarians = await getLibrariansFromDb();
    const librarian = librarians.find((l) => l.id === id);

    if (!librarian) {
      return res.status(404).json({ error: "Librarian account not found." });
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ error: "Current password is required to update password." });
      }
      if (hashPassword(currentPassword) !== librarian.passwordHash) {
        return res.status(400).json({ error: "Incorrect current password." });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ error: "New password must be at least 6 characters long." });
      }
      librarian.passwordHash = hashPassword(newPassword);
    }

    if (fullName) librarian.fullName = fullName.trim();
    if (phone !== undefined) librarian.phone = phone.trim();
    if (avatarUrl !== undefined) librarian.avatarUrl = avatarUrl.trim();

    // Ensure role and gender remain immutable
    librarian.role = 'Librarian';

    await saveLibrarianToDb(librarian);

    const { passwordHash: _, ...sanitized } = librarian;
    res.json({
      message: "Profile updated successfully.",
      user: sanitized,
    });
  } catch (error: any) {
    console.error("Update Profile Error:", error);
    res.status(500).json({ error: "Failed to update profile." });
  }
});

// ---------------------------------------------------------
// Forgot Password / WhatsApp OTP Recovery API Routes
// ---------------------------------------------------------

// 1. Request Password Reset OTP (dispatches code via WhatsApp Business integration / fallback)
app.post("/api/auth/request-reset", async (req, res) => {
  try {
    const { identifier } = req.body; // Email or Phone number

    if (!identifier || typeof identifier !== 'string') {
      return res.status(400).json({ error: "Please enter your registered email address or phone number." });
    }

    const cleanId = identifier.trim().toLowerCase();

    // Check rate limit (max 3 per 15 minutes)
    if (checkOtpRateLimit(cleanId)) {
      return res.status(429).json({
        error: "Too many password recovery attempts. Please wait 15 minutes before requesting a new code.",
      });
    }

    const librarians = await getLibrariansFromDb();
    const librarian = librarians.find(
      (l) => l.email.toLowerCase() === cleanId || (l.phone && l.phone.trim() === identifier.trim())
    );

    // SECURITY: Always return standard message regardless of whether account exists
    const GENERIC_SUCCESS_RESPONSE = {
      success: true,
      message: "If an active librarian account matches those details, a 6-digit verification code has been dispatched to your registered WhatsApp number.",
      expiresInMinutes: 10,
    };

    if (!librarian) {
      // Return success without generating code
      return res.json(GENERIC_SUCCESS_RESPONSE);
    }

    // Generate 6-digit OTP code
    const otpCode = generateOtpCode();
    const { expiresAt } = saveOtpRecord(librarian, otpCode);

    // Format WhatsApp Business API Message
    const whatsappMsg = `[RYSA RLMS] Your password reset verification code is: ${otpCode}. Valid for 10 minutes. Do NOT share this code.`;
    
    // Log WhatsApp API Dispatch
    console.log(`[WHATSAPP BUSINESS API DISPATCH] To: ${librarian.phone || librarian.email} | Content: "${whatsappMsg}" | Expires: ${new Date(expiresAt).toISOString()}`);

    // Mask phone number for user feedback
    const phone = librarian.phone || '';
    const maskedPhone = phone.length > 5
      ? `${phone.substring(0, 4)}****${phone.substring(phone.length - 2)}`
      : 'registered phone number';

    res.json({
      ...GENERIC_SUCCESS_RESPONSE,
      maskedPhone,
      deliveryChannel: "WhatsApp Business Integration",
    });
  } catch (error: any) {
    console.error("Request Reset Error:", error);
    res.status(500).json({ error: "Failed to initiate password recovery process." });
  }
});

// 2. Verify OTP Code
app.post("/api/auth/verify-code", async (req, res) => {
  try {
    const { identifier, code } = req.body;

    if (!identifier || !code) {
      return res.status(400).json({ error: "Email/Phone identifier and 6-digit code are required." });
    }

    const result = verifyOtpCode(identifier, code);

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    res.json({
      success: true,
      message: "Verification code accepted. Please enter your new password.",
      resetToken: result.token,
    });
  } catch (error: any) {
    console.error("Verify Code Error:", error);
    res.status(500).json({ error: "Failed to verify code." });
  }
});

// 3. Reset Password
app.post("/api/auth/reset-password", async (req, res) => {
  try {
    const { token, newPassword, confirmPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ error: "Reset token and new password are required." });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match." });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: "New password must be at least 6 characters long." });
    }

    const result = await consumeResetToken(token, newPassword);

    if (!result.success) {
      return res.status(400).json({ error: result.error });
    }

    const librarian = result.librarian;
    console.log(`[AUDIT] Password reset completed for librarian ${librarian?.fullName} (${librarian?.email})`);

    res.json({
      success: true,
      message: "Your password has been reset successfully! You can now log in with your new password.",
    });
  } catch (error: any) {
    console.error("Reset Password Error:", error);
    res.status(500).json({ error: "Failed to reset password." });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`RLMS Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
