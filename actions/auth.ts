
"use server";

import { cookies } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import bcrypt from "bcryptjs";
import {
  createHash,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from "crypto";

import connectDB from "@/lib/mongodb";
import User from "@/models/user";
import { sendPasswordResetCode } from "@/lib/email";

import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  verifyResetCodeSchema,
  resetPasswordSchema,
} from "@/lib/validations/auth";

import {
  SESSION_COOKIE,
  sessionCookieOptions,
  createSessionToken,
  verifySessionToken,
} from "@/lib/auth";

// ----------------------------------------
// COMMON RESPONSE TYPE
// ----------------------------------------

type ActionResponse = {
  success: boolean;
  message: string;
  errors?: Record<string, string[] | undefined>;
};

const RESET_COOKIE = "campusvault-password-reset";

const RESET_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: 10 * 60,
};

// ----------------------------------------
// HELPERS
// ----------------------------------------

function hashValue(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function safeCompareHash(value: string, storedHash: string) {
  const valueHash = Buffer.from(hashValue(value), "hex");
  const stored = Buffer.from(storedHash, "hex");

  return (
    valueHash.length === stored.length &&
    timingSafeEqual(valueHash, stored)
  );
}

// ----------------------------------------
// REGISTER ACTION
// ----------------------------------------

export async function registerAction(
  _prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    const validated = registerSchema.safeParse({
      name: formData.get("name"),
      universityId: formData.get("universityId"),
      email: formData.get("email"),
      password: formData.get("password"),
      departmentName: formData.get("departmentName"),
      batch: formData.get("batch") || undefined,
    });

    if (!validated.success) {
      return {
        success: false,
        message: "Please correct the errors.",
        errors: validated.error.flatten().fieldErrors,
      };
    }

    const data = validated.data;

    await connectDB();

    const universityId = data.universityId.trim().toUpperCase();
    const email = data.email.trim().toLowerCase();
    const departmentName = data.departmentName.trim().toUpperCase();

    const existingUser = await User.findOne({
      $or: [{ universityId }, { email }],
    });

    if (existingUser) {
      return {
        success: false,
        message:
          "An account with this University ID or email already exists.",
      };
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    await User.create({
      name: data.name.trim(),
      universityId,
      email,
      passwordHash,
      role: "student",
      departmentName,
      batch: data.batch?.trim() || null,
      accountStatus: "active",
    });

    return {
      success: true,
      message: "Registration successful. You can now log in.",
    };
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      error.code === 11000
    ) {
      return {
        success: false,
        message:
          "An account with this University ID or email already exists.",
      };
    }

    console.error("Registration action error:", error);

    return {
      success: false,
      message: "Something went wrong during registration.",
    };
  }
}

// ----------------------------------------
// LOGIN ACTION
// ----------------------------------------

export async function loginAction(
  _prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    const validated = loginSchema.safeParse({
      universityId: formData.get("universityId"),
      password: formData.get("password"),
    });

    if (!validated.success) {
      return {
        success: false,
        message: "Please check your login information.",
        errors: validated.error.flatten().fieldErrors,
      };
    }

    const data = validated.data;

    await connectDB();

    const user = await User.findOne({
      universityId: data.universityId.toUpperCase(),
    }).select("+passwordHash");

    if (!user) {
      return {
        success: false,
        message: "Invalid University ID or password.",
      };
    }

    const passwordMatches = await bcrypt.compare(
      data.password,
      user.passwordHash
    );

    if (!passwordMatches) {
      return {
        success: false,
        message: "Invalid University ID or password.",
      };
    }

    if (user.accountStatus !== "active") {
      return {
        success: false,
        message: "Your account is not active.",
      };
    }

    const token = await createSessionToken(
      user._id.toString(),
      user.role
    );

    const cookieStore = await cookies();

    cookieStore.set(
      SESSION_COOKIE,
      token,
      sessionCookieOptions
    );

    return {
      success: true,
      message: "Login successful.",
    };
  } catch (error) {
    console.error("Login action error:", error);

    return {
      success: false,
      message: "Something went wrong during login.",
    };
  }
}

// ----------------------------------------
// FORGOT PASSWORD - SEND OTP
// ----------------------------------------


export async function forgotPasswordAction(
  _prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  const genericMessage =
    "If an active account exists with that email, a verification code will be sent.";

  try {
    // 1. Validate email
    const validated = forgotPasswordSchema.safeParse({
      email: formData.get("email"),
    });

    if (!validated.success) {
      return {
        success: false,
        message: "Please enter a valid email address.",
        errors: validated.error.flatten().fieldErrors,
      };
    }

    await connectDB();

    // 2. Find active user
    const user = await User.findOne({
      email: validated.data.email,
      accountStatus: "active",
    }).select("+passwordResetSentAt");

    // Do not reveal whether an account exists
    if (!user) {
      console.log("Forgot password: No active account found.");
      return {
        success: true,
        message: genericMessage,
      };
    }

    // 3. Check 60-second resend cooldown
    if (
      user.passwordResetSentAt &&
      Date.now() -
        new Date(user.passwordResetSentAt).getTime() <
        60 * 1000
    ) {
      console.log("Forgot password: Resend cooldown active.");

      return {
        success: true,
        message: genericMessage,
      };
    }

    // 4. Generate a new 6-digit OTP
    const code = randomInt(100000, 1000000).toString();

    user.passwordResetCodeHash = hashValue(code);
    user.passwordResetExpires = new Date(
      Date.now() + 5 * 60 * 1000
    );
    user.passwordResetAttempts = 0;
    user.passwordResetSentAt = new Date();

    // Clear previous reset authorization
    user.passwordResetVerifiedTokenHash = null;
    user.passwordResetVerifiedExpires = null;

    // 5. Save OTP to MongoDB
    await user.save();

    // 6. Verify that OTP was actually saved
    const savedUser = await User.findById(user._id).select(
      "+passwordResetCodeHash +passwordResetExpires +passwordResetAttempts"
    );

    console.log("========== OTP SAVE DEBUG ==========");
    console.log("Email:", user.email);
    console.log("User ID:", user._id);
    console.log(
      "Hash saved:",
      !!savedUser?.passwordResetCodeHash
    );
    console.log("Expiry saved:", savedUser?.passwordResetExpires);
    console.log("Attempts:", savedUser?.passwordResetAttempts);
    console.log("====================================");

    // Stop if MongoDB did not persist the OTP
    if (
      !savedUser ||
      !savedUser.passwordResetCodeHash ||
      !savedUser.passwordResetExpires
    ) {
      throw new Error("OTP was not saved correctly.");
    }

    // 7. Send OTP email
    try {
      await sendPasswordResetCode(user.email, code);

      console.log(
        "OTP EMAIL SENT SUCCESSFULLY:",
        user.email
      );
    } catch (emailError) {
      console.error("OTP EMAIL DELIVERY FAILED:", emailError);

      // Remove OTP if email delivery fails
      user.passwordResetCodeHash = null;
      user.passwordResetExpires = null;
      user.passwordResetAttempts = 0;
      user.passwordResetSentAt = null;

      await user.save();

      throw emailError;
    }

    // 8. Return generic success response
    return {
      success: true,
      message: genericMessage,
    };
  } catch (error) {
    console.error("Forgot password action error:", error);

    return {
      success: false,
      message:
        "Unable to send the verification code. Please try again later.",
    };
  }
}


// ----------------------------------------
// VERIFY PASSWORD RESET OTP
// ----------------------------------------

export async function verifyResetCodeAction(
  _prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    const validated = verifyResetCodeSchema.safeParse({
      email: formData.get("email"),
      code: formData.get("code"),
    });

    if (!validated.success) {
      return {
        success: false,
        message: "Please enter a valid verification code.",
        errors: validated.error.flatten().fieldErrors,
      };
    }

    const { email, code } = validated.data;

    await connectDB();

   const user = await User.findOne({
  email,
  accountStatus: "active",
}).select(
  "+passwordResetCodeHash +passwordResetExpires +passwordResetAttempts"
);

// TEMPORARY DEBUG LOGS
console.log("========== OTP DEBUG ==========");
console.log("Verification email:", email);
console.log("User found:", !!user);
console.log("OTP hash exists:", !!user?.passwordResetCodeHash);
console.log("OTP expiry:", user?.passwordResetExpires);
console.log("OTP attempts:", user?.passwordResetAttempts);
console.log("Current time:", new Date());
console.log("================================");

if (
  !user ||
  !user.passwordResetCodeHash ||
  !user.passwordResetExpires ||
  new Date(user.passwordResetExpires).getTime() <= Date.now()
) {
  return {
    success: false,
    message: "The verification code is invalid or expired.",
  };
}

    if (
      !user ||
      !user.passwordResetCodeHash ||
      !user.passwordResetExpires ||
      new Date(user.passwordResetExpires).getTime() <= Date.now()
    ) {
      return {
        success: false,
        message: "The verification code is invalid or expired.",
      };
    }

    if (user.passwordResetAttempts >= 5) {
      user.passwordResetCodeHash = null;
      user.passwordResetExpires = null;
      user.passwordResetAttempts = 0;
      await user.save();

      return {
        success: false,
        message: "Too many attempts. Please request a new code.",
      };
    }

    const isValid = safeCompareHash(
      code,
      user.passwordResetCodeHash
    );

    if (!isValid) {
      user.passwordResetAttempts += 1;
      await user.save();

      return {
        success: false,
        message: "The verification code is incorrect.",
      };
    }

    // Generate a separate, short-lived reset authorization token.
    const resetToken = randomBytes(32).toString("hex");

    user.passwordResetVerifiedTokenHash = hashValue(resetToken);
    user.passwordResetVerifiedExpires = new Date(
      Date.now() + 10 * 60 * 1000
    );

    // OTP is no longer usable.
    user.passwordResetCodeHash = null;
    user.passwordResetExpires = null;
    user.passwordResetAttempts = 0;

    await user.save();

    const cookieStore = await cookies();

    cookieStore.set(
      RESET_COOKIE,
      resetToken,
      RESET_COOKIE_OPTIONS
    );

    return {
      success: true,
      message: "Verification successful. You can now reset your password.",
    };
    

  } catch (error) {
    console.error("Verify reset code action error:", error);

    return {
      success: false,
      message: "Something went wrong while verifying your code.",
    };
  }
}

// ----------------------------------------
// RESET PASSWORD
// ----------------------------------------

export async function resetPasswordAction(
  _prevState: ActionResponse | null,
  formData: FormData
): Promise<ActionResponse> {
  try {
    const validated = resetPasswordSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    });

    if (!validated.success) {
      return {
        success: false,
        message: "Please correct the errors.",
        errors: validated.error.flatten().fieldErrors,
      };
    }

    const cookieStore = await cookies();
    const resetToken = cookieStore.get(RESET_COOKIE)?.value;

    if (!resetToken) {
      return {
        success: false,
        message: "Your password reset session has expired. Please start again.",
      };
    }

    await connectDB();

    const user = await User.findOne({
      email: validated.data.email,
      accountStatus: "active",
    }).select(
      "+passwordResetVerifiedTokenHash +passwordResetVerifiedExpires"
    );

    if (
      !user ||
      !user.passwordResetVerifiedTokenHash ||
      !user.passwordResetVerifiedExpires ||
      new Date(user.passwordResetVerifiedExpires).getTime() <= Date.now() ||
      !safeCompareHash(
        resetToken,
        user.passwordResetVerifiedTokenHash
      )
    ) {
      cookieStore.set(RESET_COOKIE, "", {
        ...RESET_COOKIE_OPTIONS,
        maxAge: 0,
      });

      return {
        success: false,
        message: "Your password reset session has expired. Please start again.",
      };
    }

    const passwordHash = await bcrypt.hash(
      validated.data.password,
      12
    );

    user.passwordHash = passwordHash;

    // Invalidate reset authorization and all OTP data.
    user.passwordResetCodeHash = null;
    user.passwordResetExpires = null;
    user.passwordResetAttempts = 0;
    user.passwordResetSentAt = null;
    user.passwordResetVerifiedTokenHash = null;
    user.passwordResetVerifiedExpires = null;

    await user.save();

    cookieStore.set(RESET_COOKIE, "", {
      ...RESET_COOKIE_OPTIONS,
      maxAge: 0,
    });

    return {
      success: true,
      message: "Your password has been reset successfully. Please log in.",
    };
  } catch (error) {
    console.error("Reset password action error:", error);

    return {
      success: false,
      message: "Something went wrong while resetting your password.",
    };
  }
}

// ----------------------------------------
// LOGOUT ACTION
// ----------------------------------------

export async function logoutAction(): Promise<ActionResponse> {
  try {
    const cookieStore = await cookies();

    cookieStore.set(SESSION_COOKIE, "", {
      ...sessionCookieOptions,
      maxAge: 0,
    });

    return {
      success: true,
      message: "Logged out successfully.",
    };
  } catch (error) {
    console.error("Logout action error:", error);

    return {
      success: false,
      message: "Something went wrong during logout.",
    };
  }
}

// ----------------------------------------
// CURRENT USER ACTION
// ----------------------------------------

export async function getCurrentUserAction() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;

    if (!token) {
      return {
        success: false,
        user: null,
      };
    }

    const session = await verifySessionToken(token);

    if (!session?.userId) {
      return {
        success: false,
        user: null,
      };
    }

    await connectDB();

    const user = await User.findById(session.userId)
      .select(
        "name universityId email role departmentId batch accountStatus createdAt"
      )
      .lean();

    if (!user || user.accountStatus !== "active") {
      return {
        success: false,
        user: null,
      };
    }

    return {
      success: true,
      user: {
        id: user._id.toString(),
        name: user.name,
        universityId: user.universityId,
        email: user.email,
        role: user.role,
        departmentId: user.departmentName?.toString() ?? null,
        batch: user.batch ?? null,
        accountStatus: user.accountStatus,
        createdAt: user.createdAt.toISOString(),
      },
    };
  } catch (error) {
    unstable_rethrow(error);
    console.error("Get current user action error:", error);

    return {
      success: false,
      user: null,
    };
  }
}
