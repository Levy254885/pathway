-- Run after the generated migration. Adds user foreign keys for tables that store plain uuid user references.
ALTER TABLE "Resource" ADD FOREIGN KEY ("authorId") REFERENCES "User"(id);
ALTER TABLE "ResourceBookmark" ADD FOREIGN KEY ("userId") REFERENCES "User"(id) ON DELETE CASCADE;
ALTER TABLE "Opportunity" ADD FOREIGN KEY ("authorId") REFERENCES "User"(id);
ALTER TABLE "OpportunityBookmark" ADD FOREIGN KEY ("userId") REFERENCES "User"(id) ON DELETE CASCADE;
ALTER TABLE "ChallengeSubmission" ADD FOREIGN KEY ("userId") REFERENCES "User"(id);
ALTER TABLE "ChallengeRewardRecord" ADD FOREIGN KEY ("userId") REFERENCES "User"(id);
ALTER TABLE "LessonProgress" ADD FOREIGN KEY ("userId") REFERENCES "User"(id) ON DELETE CASCADE;
ALTER TABLE "Certificate" ADD FOREIGN KEY ("userId") REFERENCES "User"(id);
ALTER TABLE "DiscussionPost" ADD FOREIGN KEY ("authorId") REFERENCES "User"(id);
ALTER TABLE "EventRegistration" ADD FOREIGN KEY ("userId") REFERENCES "User"(id);
ALTER TABLE "NotificationPref" ADD FOREIGN KEY ("userId") REFERENCES "User"(id) ON DELETE CASCADE;
ALTER TABLE "Challenge" ADD CONSTRAINT challenge_dates CHECK ("endsAt" > "startsAt");
ALTER TABLE "Challenge" ADD CONSTRAINT challenge_budget CHECK ("budgetMinor" >= 0 AND "rewardMinor" >= 0);
ALTER TABLE "Event" ADD CONSTRAINT event_capacity CHECK (capacity > 0);
