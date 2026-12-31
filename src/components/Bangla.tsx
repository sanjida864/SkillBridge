"use client";
import { useEffect } from "react";
const words = new Map(`Home=হোম;Feed=ফিড;Opportunities=সুযোগ;Dashboard=ড্যাশবোর্ড;Logout=লগআউট;Company Login=কোম্পানি লগইন;Log in=লগইন;Create account=অ্যাকাউন্ট খুলুন;Find Your Skill Gap. Get Opportunity Ready.=আপনার দক্ষতার ঘাটতি জানুন। সুযোগের জন্য তৈরি হোন।;Start Skill Check=স্কিল যাচাই শুরু করুন;Explore Opportunities=সুযোগ দেখুন;How It Works=কীভাবে কাজ করে;Profile / CV=প্রোফাইল / CV;Upload CV=CV আপলোড;Confirm your skills=আপনার স্কিল নিশ্চিত করুন;Save skills=স্কিল সেভ করুন;Add evidence=প্রমাণ যোগ করুন;Filter=ফিল্টার;All types=সব ধরন;All skills=সব স্কিল;Remote only=শুধু রিমোট;Check Match=ম্যাচ দেখুন;Apply Now=আবেদন করুন;Closed=বন্ধ;Practice Interview=ইন্টারভিউ অনুশীলন;Learn in this order=এই ক্রমে শিখুন;Apply=আবেদন;Publish=প্রকাশ করুন;Post Opportunity=সুযোগ পোস্ট করুন;Shortlist=বাছাই করুন;Reject=বাতিল;Applications=আবেদন;Applied=আবেদন করা হয়েছে;Shortlisted=বাছাইকৃত;Rejected=বাতিল;My applications=আমার আবেদন;Application status=আবেদনের অবস্থা;Progress=অগ্রগতি;Save progress=অগ্রগতি সেভ;Submit answers=উত্তর জমা দিন;Run tests=টেস্ট চালান;Opportunity Feed=সুযোগ ফিড;Post=পোস্ট;Comment=মন্তব্য;Report=রিপোর্ট;Save=সেভ;Send=পাঠান;Request=অনুরোধ;Accept=গ্রহণ;Decline=প্রত্যাখ্যান;Block=ব্লক;Retry=আবার চেষ্টা;Loading…=লোড হচ্ছে…;No results. Clear the filters and try again.=কিছু পাওয়া যায়নি। ফিল্টার মুছে আবার দেখুন।;No posts yet.=এখনো কোনো পোস্ট নেই।;No mentor requests yet.=এখনো কোনো মেন্টর অনুরোধ নেই।;Next question=পরের প্রশ্ন;Get feedback=মতামত নিন`.split(";").map((x) => x.split("=") as [string, string]));
export default function Bangla() {
  useEffect(() => {
    const run = () => {
      const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) { const v = words.get(n.nodeValue!.trim()); if (v) n.nodeValue = v; }
    };
    run();
    const watch = new MutationObserver(run);
    watch.observe(document.body, { childList: true, subtree: true });
    return () => watch.disconnect();
  }, []);
  return null;
}
