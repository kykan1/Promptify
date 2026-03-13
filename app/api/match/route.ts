import { NextRequest, NextResponse } from "next/server";
import { lookupCachedPrompt } from "@/lib/cache/lookup";
import type { Domain } from "@/types";

type MatchRequestBody = {
  userIntent: string;
  domain?: Domain;
};

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as MatchRequestBody;

    if (!body.userIntent || typeof body.userIntent !== "string") {
      return NextResponse.json(
        { error: "userIntent is required and must be a string" },
        { status: 400 }
      );
    }

    const match = await lookupCachedPrompt(body.userIntent, body.domain);

    if (!match) {
      return NextResponse.json({ match: null });
    }

    return NextResponse.json({
      match: {
        id: match.id,
        userIntent: match.userIntent,
        domain: match.domain,
        masterPrompt: match.masterPrompt,
        usageCount: match.usageCount,
        rating: match.rating,
        successScore: match.successScore,
        createdAt: match.createdAt,
      },
    });
  } catch (error) {
    console.error("Error in /api/match:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to match cached prompt",
      },
      { status: 500 }
    );
  }
}
