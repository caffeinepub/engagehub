import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Challenge {
    id: bigint;
    completedBy: Array<Principal>;
    title: string;
    xpReward: bigint;
    description: string;
}
export interface Reply {
    authorId: Principal;
    body: string;
    createdAt: Time;
    threadId: bigint;
}
export type Time = bigint;
export interface Article {
    id: bigint;
    title: string;
    body: string;
    createdAt: Time;
    tags: Array<string>;
    category: Category;
}
export interface Feedback {
    userId: Principal;
    createdAt: Time;
    message: string;
}
export interface Quiz {
    id: bigint;
    title: string;
    category: Category;
    questions: Array<Question>;
}
export interface Question {
    question: string;
    correctIndex: bigint;
    options: Array<string>;
}
export interface Poll {
    id: bigint;
    question: string;
    votes: Array<bigint>;
    createdAt: Time;
    options: Array<string>;
}
export interface UserProfile {
    id: Principal;
    xp: bigint;
    streak: bigint;
    username: string;
    joinDate: Time;
    badges: Array<Badge>;
    level: bigint;
    quizzesCompleted: bigint;
    pollsParticipated: bigint;
    lastActive: Time;
}
export interface ForumThread {
    id: bigint;
    upvotes: bigint;
    title: string;
    authorId: Principal;
    body: string;
    createdAt: Time;
    replyCount: bigint;
}
export enum Badge {
    firstQuiz = "firstQuiz",
    top10 = "top10",
    streakStarter = "streakStarter",
    quizMaster = "quizMaster",
    pollVoter = "pollVoter",
    forumPoster = "forumPoster"
}
export enum Category {
    finance = "finance",
    tech = "tech",
    lifestyle = "lifestyle",
    health = "health"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addArticle(title: string, category: Category, body: string, tags: Array<string>): Promise<void>;
    addChallenge(title: string, description: string, xpReward: bigint): Promise<void>;
    addPoll(question: string, options: Array<string>): Promise<void>;
    addQuiz(title: string, category: Category, questions: Array<Question>): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    completeChallenge(challengeId: bigint): Promise<void>;
    createReply(threadId: bigint, body: string): Promise<void>;
    createThread(title: string, body: string): Promise<void>;
    createUser(username: string): Promise<void>;
    getAllArticles(): Promise<Array<Article>>;
    getAllChallenges(): Promise<Array<Challenge>>;
    getAllFeedback(): Promise<Array<Feedback>>;
    getAllPolls(): Promise<Array<Poll>>;
    getAllQuizzes(): Promise<Array<Quiz>>;
    getAllThreads(): Promise<Array<ForumThread>>;
    getArticlesByCategory(category: Category): Promise<Array<Article>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getChallenge(challengeId: bigint): Promise<Challenge>;
    getLeaderboard(): Promise<Array<UserProfile>>;
    getPoll(pollId: bigint): Promise<Poll>;
    getQuiz(quizId: bigint): Promise<Quiz>;
    getRepliesForThread(threadId: bigint): Promise<Array<Reply>>;
    getThread(threadId: bigint): Promise<ForumThread>;
    getUserProfile(userId: Principal): Promise<UserProfile>;
    getUserProfiles(): Promise<Array<UserProfile>>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitFeedback(message: string): Promise<void>;
    submitQuizResult(quizId: bigint, score: bigint): Promise<void>;
    updateStreak(): Promise<void>;
    upvoteThread(threadId: bigint): Promise<void>;
    votePoll(pollId: bigint, optionIndex: bigint): Promise<void>;
}
