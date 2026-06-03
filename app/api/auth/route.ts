import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        { error: "用户名和密码不能为空" },
        { status: 400 }
      );
    }

    if (username === "admin" && password === "admin123") {
      return NextResponse.json({
        success: true,
        token: "mock-jwt-token-12345",
        user: { id: 1, username: "admin", name: "Administrator" },
      });
    }

    return NextResponse.json(
      { error: "用户名或密码错误" },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { error: "服务器内部错误" },
      { status: 500 }
    );
  }
}