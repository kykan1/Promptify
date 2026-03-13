import { NextRequest, NextResponse } from "next/server";
import { updatePromptRating } from "@/lib/supabase/queries";

type RateRequestBody = {
  promptId: string;
  rating: "up" | "down";
};

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RateRequestBody;

    if (!body.promptId || typeof body.promptId !== "string") {
      return NextResponse.json(
        { error: "promptId is required and must be a string" },
        { status: 400 }
      );
    }

    if (!body.rating || (body.rating !== "up" && body.rating !== "down")) {
      return NextResponse.json(
        { error: "rating must be 'up' or 'down'" },
        { status: 400 }
      );
    }

    const ratingValue = body.rating === "up" ? 1.0 : 0.0;

    await updatePromptRating(body.promptId, ratingValue);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error in /api/rate:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to update rating",
      },
      { status: 500 }
    );
  }
}
