import Map "mo:core/Map";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Text "mo:core/Text";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Types
  public type Category = {
    #tech;
    #finance;
    #health;
    #lifestyle;
  };

  public type Article = {
    id : Nat;
    title : Text;
    category : Category;
    body : Text;
    tags : [Text];
    createdAt : Time.Time;
  };

  public type Question = {
    question : Text;
    options : [Text];
    correctIndex : Nat;
  };

  public type Quiz = {
    id : Nat;
    title : Text;
    category : Category;
    questions : [Question];
  };

  public type QuizResult = {
    quizId : Nat;
    score : Nat;
    completedAt : Time.Time;
  };

  public type Poll = {
    id : Nat;
    question : Text;
    options : [Text];
    votes : [Nat]; // Vote counts per option
    createdAt : Time.Time;
  };

  public type Challenge = {
    id : Nat;
    title : Text;
    description : Text;
    xpReward : Nat;
    completedBy : [Principal];
  };

  public type Badge = {
    #firstQuiz;
    #quizMaster;
    #pollVoter;
    #streakStarter;
    #forumPoster;
    #top10;
  };

  module Badge {
    public func compare(badge1 : Badge, badge2 : Badge) : Order.Order {
      switch (badge1, badge2) {
        case (#firstQuiz, #firstQuiz) { #equal };
        case (#firstQuiz, _) { #less };
        case (_, #firstQuiz) { #greater };
        case (#quizMaster, #quizMaster) { #equal };
        case (#quizMaster, _) { #less };
        case (_, #quizMaster) { #greater };
        case (#pollVoter, #pollVoter) { #equal };
        case (#pollVoter, _) { #less };
        case (_, #pollVoter) { #greater };
        case (#streakStarter, #streakStarter) { #equal };
        case (#streakStarter, _) { #less };
        case (_, #streakStarter) { #greater };
        case (#forumPoster, #forumPoster) { #equal };
        case (#forumPoster, _) { #less };
        case (_, #forumPoster) { #greater };
        case (#top10, #top10) { #equal };
      };
    };
  };

  public type UserProfile = {
    id : Principal;
    username : Text;
    xp : Nat;
    level : Nat;
    badges : [Badge];
    streak : Nat;
    lastActive : Time.Time;
    joinDate : Time.Time;
    quizzesCompleted : Nat;
    pollsParticipated : Nat;
  };

  module UserProfile {
    public func compare(profile1 : UserProfile, profile2 : UserProfile) : Order.Order {
      Nat.compare(profile1.xp, profile2.xp);
    };
  };

  public type ForumThread = {
    id : Nat;
    title : Text;
    body : Text;
    authorId : Principal;
    upvotes : Nat;
    createdAt : Time.Time;
    replyCount : Nat;
  };

  public type Reply = {
    threadId : Nat;
    authorId : Principal;
    body : Text;
    createdAt : Time.Time;
  };

  public type Feedback = {
    userId : Principal;
    message : Text;
    createdAt : Time.Time;
  };

  // State
  let userProfiles = Map.empty<Principal, UserProfile>();
  let articles = Map.empty<Nat, Article>();
  let quizzes = Map.empty<Nat, Quiz>();
  let quizResults = Map.empty<Principal, List.List<QuizResult>>();
  let polls = Map.empty<Nat, Poll>();
  let pollVotes = Map.empty<Principal, List.List<Nat>>(); // Track which polls user voted in
  let challenges = Map.empty<Nat, Challenge>();
  let forumThreads = Map.empty<Nat, ForumThread>();
  let replies = Map.empty<Nat, Reply>();
  let feedbacks = Map.empty<Nat, Feedback>();
  var nextArticleId = 1;
  var nextQuizId = 1;
  var nextPollId = 1;
  var nextChallengeId = 1;
  var nextThreadId = 1;
  var nextReplyId = 1;
  var nextFeedbackId = 1;

  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Utility Functions
  func calculateLevel(xp : Nat) : Nat {
    xp / 100;
  };

  func addXp(userId : Principal, xp : Nat) : () {
    switch (userProfiles.get(userId)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?profile) {
        let newXp = profile.xp + xp;
        let newLevel = calculateLevel(newXp);
        let updatedProfile = {
          profile with
          xp = newXp;
          level = newLevel;
        };
        userProfiles.add(userId, updatedProfile);
      };
    };
  };

  func awardBadge(userId : Principal, badge : Badge) : () {
    switch (userProfiles.get(userId)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?profile) {
        if (profile.badges.find(func(b) { b == badge }) != null) { return };
        let newBadges = Array.singleton(badge).concat(profile.badges);
        let updatedProfile = { profile with badges = newBadges.sort() };
        userProfiles.add(userId, updatedProfile);
      };
    };
  };

  func hasVotedInPoll(userId : Principal, pollId : Nat) : Bool {
    switch (pollVotes.get(userId)) {
      case (null) { false };
      case (?votedPolls) {
        votedPolls.find(func(id) { id == pollId }) != null;
      };
    };
  };

  func recordPollVote(userId : Principal, pollId : Nat) : () {
    let votedPolls = switch (pollVotes.get(userId)) {
      case (null) { List.empty<Nat>() };
      case (?existingList) { existingList };
    };
    votedPolls.add(pollId);
    pollVotes.add(userId, votedPolls);
  };

  // User Profiles
  public shared ({ caller }) func createUser(username : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create profiles");
    };
    if (userProfiles.containsKey(caller)) {
      Runtime.trap("User already exists");
    };
    let profile : UserProfile = {
      id = caller;
      username;
      xp = 0;
      level = 1;
      badges = [];
      streak = 0;
      lastActive = Time.now();
      joinDate = Time.now();
      quizzesCompleted = 0;
      pollsParticipated = 0;
    };
    userProfiles.add(caller, profile);
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(userId : Principal) : async UserProfile {
    if (caller != userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    switch (userProfiles.get(userId)) {
      case (null) { Runtime.trap("User not found") };
      case (?profile) { profile };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    if (profile.id != caller) {
      Runtime.trap("Unauthorized: Can only save your own profile");
    };
    userProfiles.add(caller, profile);
  };

  // Content
  public shared ({ caller }) func addArticle(title : Text, category : Category, body : Text, tags : [Text]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add articles");
    };
    let article : Article = {
      id = nextArticleId;
      title;
      category;
      body;
      tags;
      createdAt = Time.now();
    };
    articles.add(nextArticleId, article);
    nextArticleId += 1;
  };

  public query func getArticlesByCategory(category : Category) : async [Article] {
    articles.values().toArray().filter(
      func(article) { article.category == category }
    );
  };

  public query func getAllArticles() : async [Article] {
    articles.values().toArray();
  };

  // Quizzes
  public shared ({ caller }) func addQuiz(title : Text, category : Category, questions : [Question]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add quizzes");
    };
    let quiz : Quiz = {
      id = nextQuizId;
      title;
      category;
      questions;
    };
    quizzes.add(nextQuizId, quiz);
    nextQuizId += 1;
  };

  public query func getQuiz(quizId : Nat) : async Quiz {
    switch (quizzes.get(quizId)) {
      case (null) { Runtime.trap("Quiz not found") };
      case (?quiz) { quiz };
    };
  };

  public query func getAllQuizzes() : async [Quiz] {
    quizzes.values().toArray();
  };

  public shared ({ caller }) func submitQuizResult(quizId : Nat, score : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit quiz results");
    };
    switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?profile) {
        let result : QuizResult = {
          quizId;
          score;
          completedAt = Time.now();
        };

        let resultsList = switch (quizResults.get(caller)) {
          case (null) { List.empty<QuizResult>() };
          case (?existingList) { existingList };
        };
        resultsList.add(result);
        quizResults.add(caller, resultsList);

        // Award XP based on score
        let xp = if (score >= 80) { 30 } else if (score >= 50) { 20 } else { 10 };
        addXp(caller, xp);

        // Update completed quizzes count
        let updatedProfile = {
          profile with
          quizzesCompleted = profile.quizzesCompleted + 1;
        };
        userProfiles.add(caller, updatedProfile);

        // Award badges
        if (profile.quizzesCompleted == 0) {
          awardBadge(caller, #firstQuiz);
        };
        if (updatedProfile.quizzesCompleted >= 10) {
          awardBadge(caller, #quizMaster);
        };
      };
    };
  };

  // Polls
  public shared ({ caller }) func addPoll(question : Text, options : [Text]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add polls");
    };
    let votes = Array.tabulate(options.size(), func(_) { 0 });
    let poll : Poll = {
      id = nextPollId;
      question;
      options;
      votes = votes;
      createdAt = Time.now();
    };
    polls.add(nextPollId, poll);
    nextPollId += 1;
  };

  public query func getPoll(pollId : Nat) : async Poll {
    switch (polls.get(pollId)) {
      case (null) { Runtime.trap("Poll not found") };
      case (?poll) { poll };
    };
  };

  public query func getAllPolls() : async [Poll] {
    polls.values().toArray();
  };

  func modifyVotesArray(array : [Nat], index : Nat) : [Nat] {
    Array.tabulate<Nat>(
      array.size(),
      func(i) {
        if (i == index) {
          array[i] + 1;
        } else {
          array[i];
        };
      },
    );
  };

  public shared ({ caller }) func votePoll(pollId : Nat, optionIndex : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can vote in polls");
    };
    switch (polls.get(pollId)) {
      case (null) { Runtime.trap("Poll not found") };
      case (?poll) {
        if (optionIndex >= poll.options.size()) {
          Runtime.trap("Invalid option");
        };
        // Check if user already voted
        if (hasVotedInPoll(caller, pollId)) {
          Runtime.trap("User already voted in this poll");
        };

        let updatedVotes = modifyVotesArray(poll.votes, optionIndex);

        let updatedPoll = {
          poll with
          votes = updatedVotes;
        };
        polls.add(pollId, updatedPoll);
        recordPollVote(caller, pollId);
        addXp(caller, 5);

        // Update polls participated count in user profile
        switch (userProfiles.get(caller)) {
          case (null) { Runtime.trap("User profile not found") };
          case (?profile) {
            let updatedProfile = {
              profile with
              pollsParticipated = profile.pollsParticipated + 1;
            };
            userProfiles.add(caller, updatedProfile);

            // Award badge for first poll vote
            if (profile.pollsParticipated == 0) {
              awardBadge(caller, #pollVoter);
            };
          };
        };
      };
    };
  };

  // Daily Challenges
  public shared ({ caller }) func addChallenge(title : Text, description : Text, xpReward : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add challenges");
    };
    let challenge : Challenge = {
      id = nextChallengeId;
      title;
      description;
      xpReward;
      completedBy = [];
    };
    challenges.add(nextChallengeId, challenge);
    nextChallengeId += 1;
  };

  public query func getChallenge(challengeId : Nat) : async Challenge {
    switch (challenges.get(challengeId)) {
      case (null) { Runtime.trap("Challenge not found") };
      case (?challenge) { challenge };
    };
  };

  public query func getAllChallenges() : async [Challenge] {
    challenges.values().toArray();
  };

  public shared ({ caller }) func completeChallenge(challengeId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can complete challenges");
    };
    switch (challenges.get(challengeId)) {
      case (null) { Runtime.trap("Challenge not found") };
      case (?challenge) {
        // Check if user already completed this challenge
        if (challenge.completedBy.find(func(p) { p == caller }) != null) {
          Runtime.trap("Challenge already completed");
        };
        let updatedCompletedBy = Array.singleton(caller).concat(challenge.completedBy);
        let updatedChallenge = {
          challenge with
          completedBy = updatedCompletedBy;
        };
        challenges.add(challengeId, updatedChallenge);
        addXp(caller, challenge.xpReward);
      };
    };
  };

  // Forum
  public shared ({ caller }) func createThread(title : Text, body : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create threads");
    };
    let thread : ForumThread = {
      id = nextThreadId;
      title;
      body;
      authorId = caller;
      upvotes = 0;
      createdAt = Time.now();
      replyCount = 0;
    };
    forumThreads.add(nextThreadId, thread);
    nextThreadId += 1;
    addXp(caller, 10);

    // Award badge for first forum post
    switch (userProfiles.get(caller)) {
      case (null) {};
      case (?profile) {
        if (profile.badges.find(func(b) { b == #forumPoster }) == null) {
          awardBadge(caller, #forumPoster);
        };
      };
    };
  };

  public query func getThread(threadId : Nat) : async ForumThread {
    switch (forumThreads.get(threadId)) {
      case (null) { Runtime.trap("Thread not found") };
      case (?thread) { thread };
    };
  };

  public query func getAllThreads() : async [ForumThread] {
    forumThreads.values().toArray();
  };

  public shared ({ caller }) func createReply(threadId : Nat, body : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create replies");
    };
    switch (forumThreads.get(threadId)) {
      case (null) { Runtime.trap("Thread not found") };
      case (?thread) {
        let reply : Reply = {
          threadId;
          authorId = caller;
          body;
          createdAt = Time.now();
        };
        replies.add(nextReplyId, reply);
        nextReplyId += 1;

        // Update thread reply count
        let updatedThread = {
          thread with
          replyCount = thread.replyCount + 1;
        };
        forumThreads.add(threadId, updatedThread);
        addXp(caller, 5);
      };
    };
  };

  public query func getRepliesForThread(threadId : Nat) : async [Reply] {
    replies.values().toArray().filter(
      func(reply) { reply.threadId == threadId }
    );
  };

  public shared ({ caller }) func upvoteThread(threadId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can upvote threads");
    };
    switch (forumThreads.get(threadId)) {
      case (null) { Runtime.trap("Thread not found") };
      case (?thread) {
        let updatedThread = {
          thread with
          upvotes = thread.upvotes + 1;
        };
        forumThreads.add(threadId, updatedThread);
      };
    };
  };

  // Leaderboard
  public query func getLeaderboard() : async [UserProfile] {
    let profiles = userProfiles.values().toArray();
    let sortedProfiles = profiles.sort();
    let reversedProfiles = sortedProfiles.reverse();
    let limit = if (reversedProfiles.size() < 10) { reversedProfiles.size() } else { 10 };
    reversedProfiles.sliceToArray(0, limit);
  };

  // Streaks
  public shared ({ caller }) func updateStreak() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update streaks");
    };
    switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?profile) {
        let now = Time.now();
        let lastActive = profile.lastActive;
        let updatedStreak = if (now - lastActive < 24 * 60 * 60 * 1_000_000_000) {
          profile.streak + 1;
        } else {
          1;
        };
        let updatedProfile = {
          profile with
          streak = updatedStreak;
          lastActive = now;
        };
        userProfiles.add(caller, updatedProfile);
        addXp(caller, 2);

        // Award badge for 7-day streak
        if (updatedStreak >= 7 and profile.streak < 7) {
          awardBadge(caller, #streakStarter);
        };
      };
    };
  };

  // Feedback
  public shared ({ caller }) func submitFeedback(message : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit feedback");
    };
    let feedback : Feedback = {
      userId = caller;
      message;
      createdAt = Time.now();
    };
    feedbacks.add(nextFeedbackId, feedback);
    nextFeedbackId += 1;
  };

  public query ({ caller }) func getAllFeedback() : async [Feedback] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all feedback");
    };
    feedbacks.values().toArray();
  };

  // Admin functions
  public query ({ caller }) func getUserProfiles() : async [UserProfile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all user profiles");
    };
    userProfiles.values().toArray();
  };
};
