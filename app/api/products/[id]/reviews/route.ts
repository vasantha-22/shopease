import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/auth";

type Review = {
  _id: string;
  rating: number;
  comment: string;
  reviewerName: string;
  createdAt: string;
  updatedAt: string;
  isOwner?: boolean;
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

    const authenticatedUser = await getAuthenticatedUser();
    const client = await clientPromise;
    const db = client.db("ecommerce");

    const reviews = await db
      .collection("reviews")
      .find({ productId: new ObjectId(id) })
      .sort({ createdAt: -1 })
      .toArray();

    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? reviews.reduce((total, review) => total + review.rating, 0) / totalReviews
        : 0;

    const safeReviews: Review[] = reviews.map((review) => ({
      _id: review._id.toString(),
      rating: review.rating,
      comment: review.comment,
      reviewerName: review.reviewerName,
      createdAt: review.createdAt.toISOString(),
      updatedAt: review.updatedAt.toISOString(),
      isOwner:
        authenticatedUser !== null && review.userId.toString() === authenticatedUser.id,
    }));

    return NextResponse.json({
      success: true,
      reviews: safeReviews,
      averageRating: Number(averageRating.toFixed(1)),
      totalReviews,
    });
  } catch (error) {
    console.error("Reviews fetch error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to load reviews" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const authenticatedUser = await getAuthenticatedUser();
    if (!authenticatedUser) {
      return NextResponse.json(
        { success: false, message: "Please log in to submit a review" },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid product ID" },
        { status: 400 }
      );
    }

    const body: { rating?: unknown; comment?: unknown } = await request.json();
    const rating = typeof body.rating === "number" ? body.rating : 0;
    const comment = typeof body.comment === "string" ? body.comment.trim() : "";

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, message: "Rating must be between 1 and 5" },
        { status: 400 }
      );
    }

    if (!comment || comment.length < 10) {
      return NextResponse.json(
        { success: false, message: "Review must be at least 10 characters" },
        { status: 400 }
      );
    }

    if (comment.length > 1000) {
      return NextResponse.json(
        { success: false, message: "Review must not exceed 1000 characters" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("ecommerce");
    const productId = new ObjectId(id);
    const userId = new ObjectId(authenticatedUser.id);

    const existingReview = await db.collection("reviews").findOne({
      productId,
      userId,
    });

    const now = new Date();
    const reviewData = {
      productId,
      userId,
      rating,
      comment,
      reviewerName: authenticatedUser.name,
      createdAt: existingReview?.createdAt || now,
      updatedAt: now,
    };

    if (existingReview) {
      await db.collection("reviews").updateOne(
        { _id: existingReview._id },
        {
          $set: {
            rating: reviewData.rating,
            comment: reviewData.comment,
            updatedAt: reviewData.updatedAt,
          },
        }
      );
    } else {
      await db.collection("reviews").insertOne(reviewData);
    }

    return NextResponse.json({
      success: true,
      message: existingReview ? "Review updated" : "Review submitted",
    });
  } catch (error) {
    console.error("Review submission error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to submit review" },
      { status: 500 }
    );
  }
}
