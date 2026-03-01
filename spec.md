# EngageHub

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Full-stack engagement platform with gamification, community, quizzes, and content
- User authentication and profile system with XP points, level, and badges
- Dashboard showing user stats, streaks, and recommended content
- Interactive quizzes with scoring and result tracking
- Polls with real-time vote tallies
- Budget/savings calculator tool (planner)
- Article/tutorial content feed with categories and personalized recommendations
- Gamification system: XP points, levels, badges (earned by completing quizzes, polls, streaks)
- Daily challenges that award XP on completion
- Community forum: create threads, reply to posts, upvote threads
- Leaderboard showing top users by XP
- Feedback submission form for platform improvement
- Revenue model: "Pro" membership upsell banner/modal (locked premium content teaser)

### Modify
None.

### Remove
None.

## Implementation Plan

### Backend (Motoko)
- User profiles: username, xp, level, badges[], streaks, joinDate
- Content items: id, type (article/video/tutorial), title, category, body, tags, createdAt
- Quizzes: id, title, questions (with options and correct answer), category
- Quiz results: userId, quizId, score, completedAt
- Polls: id, question, options, votes per option
- Forum threads: id, userId, title, body, replies[], upvotes, createdAt
- Forum replies: id, threadId, userId, body, createdAt
- Daily challenges: id, title, description, xpReward, completedBy[]
- Badges: predefined list awarded based on XP milestones and activity
- Leaderboard query returning top 10 users by XP
- Feedback submissions: userId, message, createdAt
- XP award function called on quiz completion, poll vote, challenge completion, forum post

### Frontend
- App shell: sidebar/bottom nav (Home, Learn, Quiz, Community, Leaderboard, Profile)
- Home dashboard: XP progress bar, daily challenge card, streak counter, content feed
- Learn page: article cards with category filter tabs, read article modal
- Quiz page: quiz list, interactive quiz player with progress, result screen
- Polls section: active polls with live bar charts
- Calculator/Planner tool: budget calculator with income/expense inputs
- Community page: forum thread list, create thread, thread detail with replies
- Leaderboard page: top 10 users ranked by XP with avatars
- Profile page: user stats, badges grid, completed quizzes history
- Feedback modal: simple form to submit feedback
- Pro upgrade banner/CTA on premium content for revenue
