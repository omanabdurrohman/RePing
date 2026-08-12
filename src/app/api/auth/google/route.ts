import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { credential } = body;

    if (!credential || typeof credential !== "string") {
      return NextResponse.json(
        { success: false, message: "ID Token Google tidak ditemukan." },
        { status: 400 }
      );
    }

    const expectedClientId =
      process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID;

    // Verify token using Google OAuth2 TokenInfo API
    const googleVerifyUrl = `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(
      credential
    )}`;

    const googleRes = await fetch(googleVerifyUrl, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!googleRes.ok) {
      return NextResponse.json(
        {
          success: false,
          message: "Token Google tidak valid atau telah kadaluwarsa.",
        },
        { status: 401 }
      );
    }

    const payload = await googleRes.json();

    // 1. Verify Issuer (iss)
    const validIssuers = ["accounts.google.com", "https://accounts.google.com"];
    if (!payload.iss || !validIssuers.includes(payload.iss)) {
      return NextResponse.json(
        { success: false, message: "Issuer token Google tidak valid." },
        { status: 401 }
      );
    }

    // 2. Verify Audience (aud) if Client ID is configured
    if (
      expectedClientId &&
      expectedClientId !== "YOUR_GOOGLE_CLIENT_ID" &&
      payload.aud !== expectedClientId
    ) {
      return NextResponse.json(
        { success: false, message: "Audience / Client ID Google tidak sesuai." },
        { status: 401 }
      );
    }

    // 3. Verify Expiration (exp)
    const nowInSeconds = Math.floor(Date.now() / 1000);
    if (payload.exp && parseInt(payload.exp, 10) < nowInSeconds) {
      return NextResponse.json(
        { success: false, message: "Token Google telah kadaluwarsa." },
        { status: 401 }
      );
    }

    // 4. Verify email & sub
    if (!payload.sub || !payload.email) {
      return NextResponse.json(
        { success: false, message: "Informasi pengguna Google tidak lengkap." },
        { status: 401 }
      );
    }

    const isEmailVerified =
      payload.email_verified === true || payload.email_verified === "true";

    if (!isEmailVerified) {
      return NextResponse.json(
        { success: false, message: "Email Google belum terverifikasi." },
        { status: 401 }
      );
    }

    // Successfully verified server-side
    return NextResponse.json({
      success: true,
      googleUser: {
        sub: payload.sub,
        email: payload.email,
        name: payload.name || payload.email.split("@")[0],
        picture: payload.picture || "",
        email_verified: isEmailVerified,
      },
    });
  } catch (error) {
    console.error("Google Auth API Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Gagal memverifikasi akun Google. Silakan coba lagi.",
      },
      { status: 500 }
    );
  }
}
