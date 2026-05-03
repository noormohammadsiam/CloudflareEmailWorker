import { EmailMessage } from "cloudflare:email";

export default {
  async email(message, env, ctx) {
    // ১. লুপ প্রিভেনশন
    const autoSubmitted = message.headers.get("Auto-Submitted");
    if (autoSubmitted && autoSubmitted !== "no") return;

    // মেইল ফরওয়ার্ড করা
    const forwardAddress = "example-email@gmail.com"; 
    await message.forward(forwardAddress);

    // ২. প্রয়োজনীয় ডাটা সংগ্রহ
    const subject = message.headers.get("subject") || "No Subject";
    const originalMsgId = message.headers.get("Message-ID");
    const noreplyAddress = "no-reply@example.com"; // Using for custom reply email address
    
    // একটি ইউনিক Message-ID তৈরি করা (এটি অত্যন্ত গুরুত্বপূর্ণ)
    const newMsgId = `<${crypto.randomUUID()}@example.com>`;

    // ৩. ইমেইল কন্টেন্ট তৈরি (RFC 822 ফরম্যাট)
    // নিশ্চিত করুন যে Headers এবং Body-র মাঝে ঠিক একটি খালি লাইন আছে
    const emailContent = [
      `Date: ${new Date().toUTCString()}`,
      `From: N M SiAM Labs <${noreplyAddress}>`, // Using ${message.to} for replying with sender id
      `To: ${message.from}`,
      `Subject: Re: ${subject}`,
      `Message-ID: ${newMsgId}`,
      `In-Reply-To: ${originalMsgId || ""}`,
      `References: ${originalMsgId || ""}`,
      `Auto-Submitted: auto-replied`,
      `Content-Type: text/html; charset=utf-8`,
      ``, // এই খালি লাইনটি Headers এবং Body আলাদা করে
      `<div style="font-family: sans-serif; line-height: 1.6;">`,
      `<p>সুপ্রিয়,</p>`,
      `<p>আপনার ইমেইলটি আমাদের কাছে পৌঁছেছে। আমাদের টিমের একজন সদস্য খুব শীঘ্রই আপনার সাথে যোগাযোগ করবেন।</p>`,
      `<br>`,
      `<p>শুভেচ্ছাান্তে,<br><b>N M SiAM Labs Team</b></p>`,
      `</div>`
    ].join("\r\n");

    // ৪. রিপ্লাই পাঠানো
    try {
      const replyMessage = new EmailMessage(
        noreplyAddress, // Using ${message.to} for replying with sender id
        message.from,
        emailContent
      );
      await message.reply(replyMessage);
      console.log("Reply sent successfully to: " + message.from);
    } catch (e) {
      console.error("Failed to reply " + e.message);
    }
  }
};
