import { NextResponse } from "next/server";
import { creatorConfig } from "@/config/creator.config";

interface InquiryPayload {
  brandName: string;
  workEmail: string;
  selectedPackage: string;
  launchWindow: string;
  campaignBrief: string;
}

export async function POST(request: Request) {
  try {
    // Read the form data sent from the browser
    const body = (await request.json()) as Partial<InquiryPayload>;

    // Reject the request if brand name or email is empty
    if (!body.brandName?.trim() || !body.workEmail?.trim()) {
      return NextResponse.json(
        { success: false, error: "Brand name and work email are required." },
        { status: 400 }
      );
    }

    const web3FormsKey = process.env.WEB3FORMS_KEY;

    // If a Web3Forms key is configured, email the inquiry to the creator
    if (web3FormsKey) {
      const formRes = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: web3FormsKey,
          subject: `New Sponsorship Inquiry: ${body.brandName} → ${creatorConfig.profile.name}`,
          from_name: body.brandName,
          email: body.workEmail,
          package_estimate: body.selectedPackage || "Custom Inquiry",
          target_launch_window: body.launchWindow || "Flexible",
          message: body.campaignBrief || "No additional brief provided.",
        }),
      });

      const formData = await formRes.json();
      if (!formData.success) {
        throw new Error(formData.message || "Web3Forms submission failed");
      }

      return NextResponse.json({ success: true, delivery: "web3forms" });
    }

    // Fallback: log the inquiry in your VS Code terminal when testing locally
    console.log("[Sponsorship Inquiry Received]", {
      creator: creatorConfig.profile.name,
      timestamp: new Date().toISOString(),
      ...body,
    });

    return NextResponse.json({ success: true, delivery: "console_fallback" });
  } catch (error) {
    console.error("[inquiry] Submission error:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Unable to process inquiry right now. Please try direct email or WhatsApp.",
      },
      { status: 500 }
    );
  }
}